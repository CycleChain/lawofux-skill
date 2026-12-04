# lawofux Example — Keyboard & Gamepad Accessible Pause Menu (Godot 4 GDScript)
# Platform Boundary: Godot 4 renders a native scene tree (not web DOM). Audit layout/contrast via
# ui_vision_probe.py and verify real keyboard/gamepad traversal (ui_* actions) — never dom_ux_probe.js.
# Docs: https://docs.godotengine.org/en/stable/tutorials/ui/gui_navigation.html
#
# Before: no initial focus on scene load (gamepad dead), auto-guessed focus jumps over panels,
# hiding sub-panel drops focus to null, Delete Save beside Resume, gameplay keys mixed with ui_*.
# Principles: Explicit Focus Graph, Fitts's Law (>=220x48 controller target + Danger Zone gap),
# Error Prevention (ConfirmationDialog defaults focus to Cancel), Input Separation (dedicated ui_*).

extends Control
class_name AccessiblePauseMenu

const MIN_TARGET_SIZE := Vector2(220.0, 48.0)

@onready var main_panel: Control = $MainPanel
@onready var resume_button: Button = $MainPanel/PrimaryActions/ResumeButton
@onready var settings_button: Button = $MainPanel/PrimaryActions/SettingsButton
@onready var delete_save_button: Button = $MainPanel/DangerZone/DeleteSaveButton
@onready var settings_panel: Control = $SettingsPanel
@onready var volume_slider: HSlider = $SettingsPanel/VolumeSlider
@onready var settings_back_button: Button = $SettingsPanel/BackButton
@onready var delete_confirm_dialog: ConfirmationDialog = $DeleteConfirmDialog
@onready var status_label: Label = $StatusLabel

var _last_menu_focus: Control = null


func _ready() -> void:
	_configure_targets_and_focus_modes()
	_wire_explicit_focus_neighbors()
	_configure_delete_dialog()

	settings_panel.hide()
	main_panel.show()

	resume_button.pressed.connect(_on_resume_pressed)
	settings_button.pressed.connect(_on_open_settings)
	settings_back_button.pressed.connect(_on_close_settings)
	delete_save_button.pressed.connect(_on_request_delete_save)

	# Godot docs: focus must be granted via deferred call on scene load for keyboard/gamepad input.
	resume_button.grab_focus.call_deferred()


func _configure_targets_and_focus_modes() -> void:
	for control: Control in [
		resume_button,
		settings_button,
		delete_save_button,
		volume_slider,
		settings_back_button,
	]:
		control.focus_mode = Control.FOCUS_ALL
		control.custom_minimum_size = MIN_TARGET_SIZE


func _wire_explicit_focus_neighbors() -> void:
	# Explicit 4-directional neighbors prevent brittle automatic engine guessing across groups.
	var main_order: Array[Control] = [resume_button, settings_button, delete_save_button]
	for i in main_order.size():
		var current := main_order[i]
		var prev := main_order[(i - 1 + main_order.size()) % main_order.size()]
		var next := main_order[(i + 1) % main_order.size()]
		current.focus_neighbor_top = current.get_path_to(prev)
		current.focus_neighbor_bottom = current.get_path_to(next)
		current.focus_neighbor_left = current.get_path_to(current)
		current.focus_neighbor_right = current.get_path_to(current)

	# Keep left/right unbound on volume_slider so D-pad/Arrow Left/Right adjusts value cleanly.
	volume_slider.focus_neighbor_bottom = volume_slider.get_path_to(settings_back_button)
	volume_slider.focus_neighbor_top = volume_slider.get_path_to(settings_back_button)
	settings_back_button.focus_neighbor_top = settings_back_button.get_path_to(volume_slider)
	settings_back_button.focus_neighbor_bottom = settings_back_button.get_path_to(volume_slider)


func _configure_delete_dialog() -> void:
	delete_confirm_dialog.title = "Delete Save Slot 1?"
	delete_confirm_dialog.dialog_text = "Permanently deletes 18h 42m of campaign progress. This cannot be undone."
	delete_confirm_dialog.ok_button_text = "Delete Save"
	delete_confirm_dialog.cancel_button_text = "Keep Save"
	delete_confirm_dialog.confirmed.connect(_on_delete_confirmed)
	delete_confirm_dialog.canceled.connect(_on_delete_canceled)


func _unhandled_input(event: InputEvent) -> void:
	# Dedicated ui_* actions only — never bind gameplay actions (jump/attack) to menu navigation.
	# ConfirmationDialog handles ui_cancel natively via its canceled signal; handle Settings panel here.
	if event.is_action_pressed("ui_cancel") and settings_panel.visible:
		_on_close_settings()
		get_viewport().set_input_as_handled()


func _on_resume_pressed() -> void:
	status_label.text = "Resuming session."


func _on_open_settings() -> void:
	# Save focused node before hiding main_panel to prevent Godot's hidden-node focus-loss pitfall.
	var focused := get_viewport().gui_get_focus_owner()
	_last_menu_focus = focused if focused != null else settings_button
	main_panel.hide()
	settings_panel.show()
	volume_slider.grab_focus.call_deferred()


func _on_close_settings() -> void:
	settings_panel.hide()
	main_panel.show()
	var target := _last_menu_focus if is_instance_valid(_last_menu_focus) else settings_button
	target.grab_focus.call_deferred()


func _on_request_delete_save() -> void:
	_last_menu_focus = delete_save_button
	delete_confirm_dialog.popup_centered()
	# Non-destructive safe default: focus Cancel button so accidental Enter/A never wipes a save.
	delete_confirm_dialog.get_cancel_button().grab_focus.call_deferred()


func _on_delete_confirmed() -> void:
	delete_save_button.disabled = true
	status_label.text = "Save Slot 1 permanently deleted."
	resume_button.grab_focus.call_deferred()


func _on_delete_canceled() -> void:
	status_label.text = "Deletion cancelled. Save Slot 1 is untouched."
	delete_save_button.grab_focus.call_deferred()
