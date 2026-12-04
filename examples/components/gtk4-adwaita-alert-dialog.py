"""lawofux Example — Safe Destructive Alert Dialog (Python 3 + GTK4 + Libadwaita)

Platform Boundary: GTK4/Libadwaita is a native Linux desktop toolkit (Wayland/X11, not web DOM).
Audit visual hierarchy via ui_vision_probe.py and verify AT-SPI2 / keyboard navigation with
GTK Inspector (GTK_DEBUG=interactive) and Orca — never web dom_ux_probe.js.
Docs: https://gnome.pages.gitlab.gnome.org/libadwaita/doc/main/class.AlertDialog.html

Before: instant delete row with no confirmation, destructive button set as default response,
missing mnemonics/accessible descriptions, and silent dismissal with no status feedback.
Principles: GNOME HIG spacing & Danger Zone separation, Fitts's Law (>=44px button floor),
Error Prevention (cancel default/close response + typed slug gate), Working Memory (persistent status).
"""

import sys
import gi

gi.require_version("Gtk", "4.0")
gi.require_version("Adw", "1")
from gi.repository import Adw, Gio, Gtk


class ProjectDangerWindow(Adw.ApplicationWindow):
    def __init__(self, app: Adw.Application, project_slug: str = "prod-billing-eu") -> None:
        super().__init__(application=app, title="Project Settings")
        self.project_slug = project_slug
        self.set_default_size(520, 380)

        toolbar = Adw.ToolbarView()
        toolbar.add_top_bar(Adw.HeaderBar())
        self.status_banner = Adw.Banner(title="", revealed=False)
        toolbar.add_top_bar(self.status_banner)

        content = Gtk.Box(
            orientation=Gtk.Orientation.VERTICAL, spacing=24,
            margin_top=24, margin_bottom=24, margin_start=18, margin_end=18,
        )

        overview_group = Adw.PreferencesGroup(title="Project")
        overview_group.add(Adw.ActionRow(title="Active Environment", subtitle=self.project_slug))
        content.append(overview_group)

        # GNOME HIG: isolate irreversible actions in a separate group away from routine settings.
        danger_group = Adw.PreferencesGroup(
            title="Danger Zone",
            description="Permanent actions cannot be undone after confirmation.",
        )
        delete_row = Adw.ActionRow(
            title="Delete Project Data",
            subtitle=f"Permanently removes {self.project_slug} and all 14,280 stored backups.",
        )
        self.delete_btn = Gtk.Button(label="_Delete...", use_underline=True, valign=Gtk.Align.CENTER)
        self.delete_btn.set_size_request(-1, 44)  # Fitts's Law minimum touch/pointer height.
        self.delete_btn.add_css_class("destructive-action")
        self.delete_btn.update_property(
            [Gtk.AccessibleProperty.DESCRIPTION],
            [f"Opens irreversible confirmation dialog for {self.project_slug}"],
        )
        self.delete_btn.connect("clicked", self._on_open_delete_dialog)
        delete_row.add_suffix(self.delete_btn)
        delete_row.set_activatable_widget(self.delete_btn)
        danger_group.add(delete_row)
        content.append(danger_group)

        toolbar.set_content(Adw.Clamp(maximum_size=600, child=content))
        self.set_content(toolbar)

    def _on_open_delete_dialog(self, _button: Gtk.Button) -> None:
        dialog = Adw.AlertDialog.new(
            f"Delete “{self.project_slug}”?",
            "This permanently removes 14,280 backups and revokes API keys. This action cannot be undone.",
        )
        dialog.add_response("cancel", "_Cancel")
        dialog.add_response("delete", "_Delete Permanently")
        dialog.set_response_appearance("delete", Adw.ResponseAppearance.DESTRUCTIVE)
        # Non-destructive safe default: Enter and Escape both resolve to "cancel".
        dialog.set_default_response("cancel")
        dialog.set_close_response("cancel")
        dialog.set_response_enabled("delete", False)

        # Extra child gates irreversible deletion on exact slug entry without clearing mismatched input.
        extra_box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        prompt = Gtk.Label(label=f"Type “{self.project_slug}” to enable deletion:", xalign=0.0, wrap=True)
        entry = Gtk.Entry(placeholder_text=self.project_slug)
        entry.set_size_request(-1, 44)
        entry.update_property([Gtk.AccessibleProperty.LABEL], [f"Confirm project slug {self.project_slug}"])
        hint = Gtk.Label(label="", xalign=0.0, wrap=True, visible=False)
        hint.add_css_class("error")

        def on_entry_changed(editable: Gtk.Entry) -> None:
            typed = editable.get_text().strip()
            matched = typed == self.project_slug
            dialog.set_response_enabled("delete", matched)
            show_mismatch = bool(typed) and not matched
            hint.set_visible(show_mismatch)
            if show_mismatch:
                hint.set_text(f"Input does not match “{self.project_slug}”. Edit your entry to continue.")

        entry.connect("changed", on_entry_changed)
        for widget in (prompt, entry, hint):
            extra_box.append(widget)
        dialog.set_extra_child(extra_box)

        dialog.connect("response", self._on_delete_response)
        dialog.present(self)

    def _on_delete_response(self, _dialog: Adw.AlertDialog, response: str) -> None:
        if response == "delete":
            self.delete_btn.set_sensitive(False)
            self.status_banner.set_title(f"Deleted “{self.project_slug}”. All associated backups were removed.")
            self.status_banner.set_revealed(True)
        else:
            self.status_banner.set_title(f"Deletion cancelled. “{self.project_slug}” was not changed.")
            self.status_banner.set_revealed(True)
            self.delete_btn.grab_focus()


class ProjectDangerApp(Adw.Application):
    def __init__(self) -> None:
        super().__init__(application_id="dev.lawofux.GtkAlertExample", flags=Gio.ApplicationFlags.DEFAULT_FLAGS)

    def do_activate(self) -> None:
        window = self.props.active_window or ProjectDangerWindow(self)
        window.present()


if __name__ == "__main__":
    raise SystemExit(ProjectDangerApp().run(sys.argv))
