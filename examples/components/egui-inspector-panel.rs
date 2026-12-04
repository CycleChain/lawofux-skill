// lawofux Example — Native Asset Inspector Panel (Rust + egui)
// Platform Boundary: egui is a native immediate-mode Rust GUI (not web DOM). Audit via
// ui_vision_probe.py and verify AccessKit semantics + keyboard nav—never web dom_ux_probe.js.
// Before: fixed pixels shrink on HiDPI, ui.weak() Danger Zone fails contrast, fake %, no Undo.
// Principles: Fitts (text-scaled targets + Danger Zone gap), Tesler (Undo), Doherty (honest steps).

use egui::{Color32, RichText, Ui, Vec2};

#[derive(Clone, Debug, PartialEq)]
pub struct AssetConfig {
    pub asset_name: String,
    pub lod_bias: f32,
    pub compression_preset: usize, // 0 = Lossless, 1 = BC7 Balanced, 2 = BC7 Fast
}

impl Default for AssetConfig {
    fn default() -> Self { Self { asset_name: "hero_armor_albedo.uasset".into(), lod_bias: 0.0, compression_preset: 1 } }
}

#[derive(Default)]
pub struct InspectorState {
    pub current: AssetConfig,
    pub pending_edit: Option<AssetConfig>,
    pub undo_snapshot: Option<AssetConfig>,
    pub job_running: bool,
    pub cancel_requested: bool,
    pub job_step: u32,
    pub job_total_steps: u32,
    pub job_stage: String,
    pub confirm_delete_open: bool,
    pub save_requested: bool,
    pub delete_confirmed: bool,
    pub status_message: String,
}

fn commit_undo(state: &mut InspectorState, before: AssetConfig) {
    if before != state.current { state.undo_snapshot = Some(before); }
}
fn restore_undo(state: &mut InspectorState) {
    if let Some(prev) = state.undo_snapshot.take() {
        state.undo_snapshot = Some(std::mem::replace(&mut state.current, prev));
        state.status_message = "Restored previous inspector values.".into();
    }
}

pub fn render_inspector_panel(ui: &mut Ui, state: &mut InspectorState) {
    // Fitts's Law: scale target height from active Body text height and spacing().interact_size.
    let body_h = ui.text_style_height(&egui::TextStyle::Body);
    let btn_h = ui.spacing().interact_size.y.max(body_h * 2.0).max(32.0);
    let gap_y = body_h * 0.75;

    if state.confirm_delete_open && ui.input(|i| i.key_pressed(egui::Key::Escape)) {
        state.confirm_delete_open = false; state.status_message = "Deletion cancelled.".into();
    }
    if !state.job_running && ui.input(|i| i.modifiers.command && i.key_pressed(egui::Key::Z)) { restore_undo(state); }

    ui.push_id("asset_inspector_panel", |ui| {
        ui.heading("Asset Properties");
        ui.separator();

        // Capture pre-edit snapshot on focus/drag start so multi-frame edits undo cleanly.
        let before = state.current.clone();
        ui.add_enabled_ui(!state.job_running, |ui| {
            ui.horizontal(|ui| {
                ui.label("Asset Name:");
                let resp = ui.text_edit_singleline(&mut state.current.asset_name);
                if resp.gained_focus() { state.pending_edit = Some(before.clone()); }
                if resp.lost_focus() { if let Some(prev) = state.pending_edit.take() { commit_undo(state, prev); } }
            });
            let slider = ui.add(egui::Slider::new(&mut state.current.lod_bias, -2.0..=2.0).text("LOD Bias"));
            if slider.drag_started() || slider.gained_focus() { state.pending_edit = Some(before.clone()); }
            if slider.drag_stopped() || slider.lost_focus() { if let Some(prev) = state.pending_edit.take() { commit_undo(state, prev); } }

            const PRESETS: [&str; 3] = ["Uncompressed (Lossless)", "BC7 Balanced (Default)", "BC7 Fast"];
            egui::ComboBox::from_label("Compression")
                .selected_text(PRESETS[state.current.compression_preset.min(PRESETS.len() - 1)])
                .show_ui(ui, |ui| {
                    for (idx, label) in PRESETS.iter().enumerate() {
                        if ui.selectable_value(&mut state.current.compression_preset, idx, *label).changed() { commit_undo(state, before.clone()); }
                    }
                });

            ui.add_space(gap_y * 0.5);
            // Tesler's Law: one-click defaults + single-click Undo via Option<AssetConfig> snapshot.
            ui.horizontal_wrapped(|ui| {
                if ui.add(egui::Button::new("Apply Defaults").min_size(Vec2::new(0.0, btn_h))).clicked() {
                    commit_undo(state, before.clone());
                    state.current.lod_bias = 0.0; state.current.compression_preset = 1;
                    state.status_message = "Applied engine defaults (Undo available).".into();
                }
                let undo = egui::Button::new("Undo").min_size(Vec2::new(body_h * 4.5, btn_h));
                if ui.add_enabled(state.undo_snapshot.is_some(), undo).clicked() { restore_undo(state); }
                if ui.add(egui::Button::new("Save & Rebuild").min_size(Vec2::new(0.0, btn_h))).clicked() {
                    state.save_requested = true; state.confirm_delete_open = false;
                    state.status_message = "Queued non-blocking rebuild.".into();
                }
            });
        });

        // Doherty Threshold: honest step progress bar (zero fake percent) + safe Cancel.
        if state.job_running {
            ui.add_space(gap_y); ui.separator();
            let stage = if state.job_stage.is_empty() { "Working..." } else { &state.job_stage };
            ui.horizontal_wrapped(|ui| {
                if state.job_total_steps > 0 {
                    let ratio = (state.job_step as f32 / state.job_total_steps as f32).clamp(0.0, 1.0);
                    let label = format!("{stage} ({} / {})", state.job_step, state.job_total_steps);
                    ui.add(egui::ProgressBar::new(ratio).desired_height(btn_h * 0.75).text(label));
                } else { ui.spinner(); ui.label(stage); }
                let cancel = egui::Button::new(if state.cancel_requested { "Stopping..." } else { "Cancel" }).min_size(Vec2::new(body_h * 5.5, btn_h));
                if ui.add_enabled(!state.cancel_requested, cancel).clicked() {
                    state.cancel_requested = true; state.status_message = "Cancellation requested; waiting for safe checkpoint.".into();
                }
            });
        }

        if !state.status_message.is_empty() { ui.add_space(gap_y * 0.5); ui.label(&state.status_message); }

        // Spatially separated Danger Zone: high-contrast ui.strong() + scoped inline two-step confirm.
        ui.add_space(gap_y * 1.5); ui.separator(); ui.strong("Danger Zone");
        ui.push_id("danger_zone_confirm", |ui| {
            if !state.confirm_delete_open {
                let del = egui::Button::new("Delete Asset...").min_size(Vec2::new(0.0, btn_h));
                if ui.add_enabled(!state.job_running, del).clicked() { state.confirm_delete_open = true; }
            } else {
                ui.label(format!("Delete '{}' permanently? Open scene references will break.", state.current.asset_name));
                ui.horizontal_wrapped(|ui| {
                    let confirm = egui::Button::new(RichText::new("Confirm Delete").color(Color32::WHITE))
                        .fill(Color32::from_rgb(176, 32, 32)).min_size(Vec2::new(0.0, btn_h));
                    if ui.add(confirm).clicked() {
                        state.delete_confirmed = true; state.confirm_delete_open = false;
                        state.status_message = "Asset deletion confirmed.".into();
                    }
                    if ui.add(egui::Button::new("Cancel").min_size(Vec2::new(body_h * 5.0, btn_h))).clicked() {
                        state.confirm_delete_open = false; state.status_message = "Deletion cancelled.".into();
                    }
                });
            }
        });
    });
}
