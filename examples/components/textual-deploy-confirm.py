"""lawofux Example — Keyboard-First Production Deploy Confirmation (Python 3 + Textual TUI)

Platform Boundary: Textual renders to a terminal cell grid (not web DOM). Verify keyboard traversal,
terminal theme/screen-reader contrast (no color-only status), and layout resize down to 80x24 —
never web dom_ux_probe.js.
Docs: https://textual.textualize.io/guide/screens/

Before: blind y/N prompt hiding service blast radius, destructive Deploy focused first,
hidden Esc shortcut, and auto-dismissing toast hiding failed deploy errors.
Principles: Agentic/Deploy Safety (exact diff summary before commit), Error Prevention (Cancel focused
by default + error-variant Deploy), Visibility of System Status (Footer hints + persistent status log).
"""

from dataclasses import dataclass
from textual.app import App, ComposeResult
from textual.containers import Horizontal, Vertical
from textual.screen import ModalScreen
from textual.widgets import Button, Footer, Static


@dataclass(frozen=True)
class DeployPlan:
    environment: str
    release_tag: str
    services: tuple[str, ...]
    zero_downtime: bool
    downtime_note: str


class DeployConfirmScreen(ModalScreen[bool]):
    """Modal confirmation gate showing concrete blast radius before production rollout."""

    BINDINGS = [("escape", "cancel", "Cancel")]

    DEFAULT_CSS = """
    DeployConfirmScreen { align: center middle; background: $background 70%; }
    #confirm-card {
        width: 90%; max-width: 72; height: auto; max-height: 20; overflow-y: auto;
        border: heavy $error; background: $surface; padding: 1 2;
    }
    #confirm-title { text-style: bold; margin-bottom: 1; }
    #diff-summary { margin-bottom: 1; }
    #confirm-actions { height: auto; align: left middle; margin-top: 1; }
    #confirm-actions Button { min-width: 14; margin-right: 3; }
    """

    def __init__(self, plan: DeployPlan) -> None:
        super().__init__()
        self.plan = plan

    def compose(self) -> ComposeResult:
        downtime = "Yes" if self.plan.zero_downtime else f"No — {self.plan.downtime_note}"
        service_list = ", ".join(self.plan.services)
        with Vertical(id="confirm-card"):
            yield Static(f"Confirm production deploy ({self.plan.release_tag})?", id="confirm-title")
            yield Static(
                f"Target:        {self.plan.environment}\n"
                f"Services:      {len(self.plan.services)} services ({service_list})\n"
                f"Zero downtime? {downtime}",
                id="diff-summary",
                markup=False,
            )
            with Horizontal(id="confirm-actions"):
                yield Button("Cancel", id="cancel", variant="default")
                yield Button("Deploy", id="deploy", variant="error")
        yield Footer()

    def on_mount(self) -> None:
        # Non-destructive safe default: focus Cancel so accidental Enter never triggers rollout.
        self.query_one("#cancel", Button).focus()

    def action_cancel(self) -> None:
        self.dismiss(False)

    def on_button_pressed(self, event: Button.Pressed) -> None:
        self.dismiss(event.button.id == "deploy")


class DeployGateApp(App[None]):
    """Terminal release console with honest persistent status and 80x24-safe layout."""

    BINDINGS = [("d", "open_confirm", "Deploy"), ("q", "quit", "Quit")]

    DEFAULT_CSS = """
    #console { padding: 1 2; height: 1fr; overflow-y: auto; }
    #header { text-style: bold; margin-bottom: 1; }
    #status { border: solid $primary; padding: 1; margin: 1 0; height: auto; }
    #open-deploy { min-width: 22; }
    """

    def __init__(self, simulate_failure: bool = False) -> None:
        super().__init__()
        self.simulate_failure = simulate_failure
        self.plan = DeployPlan(
            environment="production-us-east",
            release_tag="v2.14.0",
            services=("api-gateway", "billing-worker", "auth-proxy"),
            zero_downtime=False,
            downtime_note="brief restart",
        )

    def compose(self) -> ComposeResult:
        with Vertical(id="console"):
            yield Static(f"Release Console — {self.plan.environment} ({self.plan.release_tag})", id="header")
            yield Static(
                "READY: Press D or activate Review & Deploy to inspect blast radius.",
                id="status",
                markup=False,
            )
            yield Button("Review & Deploy...", id="open-deploy", variant="warning")
        yield Footer()

    def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "open-deploy":
            self.action_open_confirm()

    def action_open_confirm(self) -> None:
        self.push_screen(DeployConfirmScreen(self.plan), self._on_deploy_decision)

    def _on_deploy_decision(self, confirmed: bool | None) -> None:
        status = self.query_one("#status", Static)
        if not confirmed:
            status.update("CANCELLED: Deploy aborted. No services were restarted.")
            return
        if self.simulate_failure:
            # Persistent honest status: never hide rollout failures in a transient flash/toast.
            status.update(
                "FAILED: Rollout halted at billing-worker healthcheck (exit 1). "
                "Previous release remains active — inspect logs before retrying."
            )
            return
        status.update(
            f"DEPLOYED: {self.plan.release_tag} applied across {len(self.plan.services)} services "
            f"({', '.join(self.plan.services)})."
        )


if __name__ == "__main__":
    DeployGateApp().run()
