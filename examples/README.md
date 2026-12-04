# `lawofux` Examples

Worked audit reports and copy-paste-ready UI components demonstrating the [`lawofux`](../SKILL.md) principles, [`--extend`](../extensions/README.md) stack adapters, peer-reviewed HCI research, and verification boundaries across Vanilla Web, Bootstrap 5, React/shadcn, MUI, Dear ImGui, SwiftUI, and Flutter. All examples are synthetic and dependency-light so you can open, copy, or adapt them immediately.

## Worked Audits

Full `lawofux` audit outputs showing evidence tags (*Observation / Measurement / Hypothesis / Unverified*), mechanism chains, trade-offs, minimal diffs, and verification plans.

| Audit | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [checkout-audit.md](checkout-audit.md) | HTML + Vanilla JS | Fitts's Law (FFitts, Bi 2013), Peak-End Rule, Working Memory, Mental Model, Parkinson's Law; Mathur 2019; Pellkvist 2026; WCAG 2.2 | Render patched modal at `320×568` & `1280×800`; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js); confirm HTTP 422 preserves fields. |
| [ai-assistant-audit.md](ai-assistant-audit.md) | React / JSX | Flow vs. confirmation, Tesler's Law, Cognitive Load, Peak-End Rule; Amershi 2019; Buçinca 2021; Vasconcelos 2023; Li 2023; Wang 2026; Shi 2026 | Run optimal + seeded-defect batches (Li 2023); verify zero writes before checkpoint approval and accurate `Stop` halt counts. |

## Copy-Paste UI Components

Production-oriented reference implementations with zero extra build tooling.

| Component | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [accessible-form-recovery.html](components/accessible-form-recovery.html) | Vanilla HTML + CSS + JS | Working Memory, Cognitive Load, Peak-End Rule, Postel's Law, Fitts's Law; WCAG 2.2 (SC 1.4.3, 2.5.8, 3.3.1, 4.1.2) | Open directly in any browser; click **Fill rejection test** → **Save contact** to test preserved inputs & focus transfer; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |
| [bootstrap-billing-form.html](components/bootstrap-billing-form.html) | Bootstrap 5 HTML + offline fallback CSS | Working Memory, Peak-End Rule, Fitts's Law / FFitts (`≥ 44×44 px`), transparent billing & unchecked add-on (Mathur 2019), explicit `.form-label` & persistent `.alert-danger` | Open offline directly in any browser; click **Simulate 422 rejection** to verify preserved fields & focus transfer; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px` and desktop. |
| [shadcn-ai-checkpoint.tsx](components/shadcn-ai-checkpoint.tsx) | React + TypeScript + Tailwind / shadcn tokens | Autonomy scoping (Wang 2026), cognitive forcing (Buçinca 2021), provenance (Vasconcelos 2023), live stop & status (Amershi 2019), neutral follow-ups (Shi 2026) | Standalone React-only drop-in (maps 1:1 to `@/components/ui/*`). Confirm exceptions start unchecked & expanded, `Esc`/Stop aborts queue, and Undo voids executed items. |
| [mui-data-filter-bar.tsx](components/mui-data-filter-bar.tsx) | React + TypeScript + MUI (`@mui/material`) | Hick's Law / Choice Overload (bounded facets + active `Chip`s + Clear all), Fitts's Law (`≥ 44×44 px` `IconButton`), persistent `<Alert>` Retry preserving query/filters, `tabular-nums` live summary | Mount in a MUI app; test keyboard traversal, error retry preserving search text and facets, and [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) across light/dark MUI themes at `320px`. |
| [imgui-inspector-panel.cpp](components/imgui-inspector-panel.cpp) | C++20 + Dear ImGui (`imgui.h`) | Fitts's Law (DPI-scaled targets & `SeparatorText` destructive separation), Tesler's Law (defaults + pre-edit Undo snapshot), Doherty Threshold (honest async stage + scoped `##` Cancel IDs) | **Native UI boundary:** verify `ImGuiConfigFlags_NavEnableKeyboard`, 1×–2.5× DPI scaling (`GetFontSize()`/`GetFrameHeight()`), theme contrast, and inline two-step Delete—not web ARIA. |
| [swiftui-mobile-action-sheet.swift](components/swiftui-mobile-action-sheet.swift) | SwiftUI (iOS / iPadOS) | FFitts Law (Bi 2013) & Apple HIG `≥ 44×44 pt`, Hoober reach guidance (ergonomic, not dogma), transparent billing & zero confirmshaming (Mathur 2019), Dynamic Type (`@ScaledMetric`) | Test in Simulator with VoiceOver enabled and Dynamic Type set to Accessibility XXL; verify `≥ 44×44 pt` hit areas, scrollable summary, and unobstructed bottom CTA. |
| [flutter-checkout-confirm.dart](components/flutter-checkout-confirm.dart) | Flutter Material 3 (Dart) | FFitts Law & Material 3 `≥ 48×48 dp` targets, `TextScaler`-safe `Wrap`/scroll reflow, `Semantics(liveRegion: true)` persistent error banner, transparent one-time total & neutral `Cancel` | Verify with Flutter `AccessibilityGuideline` widget tests (`androidTapTargetGuideline`, `iOSTapTargetGuideline`, `textContrastGuideline`) and `TextScaler.linear(2.0)`; confirm `taken@example.com` keeps input & focuses email. |

## How to Verify Your Own Adaptation

1. **Web (`*.html`, `*.tsx`):**
   - Open [`accessible-form-recovery.html`](components/accessible-form-recovery.html) or [`bootstrap-billing-form.html`](components/bootstrap-billing-form.html) directly in a browser, or mount [`AgentCheckpointCard`](components/shadcn-ai-checkpoint.tsx) / [`DataFilterBar`](components/mui-data-filter-bar.tsx) in your app.
   - Test at `320px` and desktop widths with keyboard-only navigation (`Tab`, `Shift+Tab`, `Escape`) and `prefers-reduced-motion: reduce`.
   - Execute [`../scripts/dom_ux_probe.js`](../scripts/dom_ux_probe.js) in DevTools or Playwright to upgrade hit-target size, text contrast, missing labels, and horizontal overflow from **Unverified** to **Measurement**.

2. **Native (`*.cpp`, `*.swift`, `*.dart`):**
   - Do not run web DOM heuristics on Dear ImGui, SwiftUI, or Flutter native views.
   - Verify keyboard/gamepad focus, VoiceOver/TalkBack traversal, DPI / Dynamic Type / `TextScaler` scaling, foreground-background contrast under user themes (light/dark/high-contrast), and destructive-action separation on real target viewports.
   - For Flutter widgets, run `AccessibilityGuideline` checks (`androidTapTargetGuideline`, `iOSTapTargetGuideline`, `textContrastGuideline`, `labeledTapTargetGuideline`); for captured desktop/mobile screenshots, run [`../scripts/ui_vision_probe.py`](../scripts/ui_vision_probe.py) with `--dpr 2` or `--dpr 3` to match Retina/HiDPI physical pixels.

3. **AI & Agentic Flows:**
   - Validate both clean batches and seeded-defect batches (Li et al., TOCHI 2023) to verify users catch flagged exceptions rather than rubber-stamping fluent summaries.
   - Track perceived workload vs. error catch rate (Buçinca et al., CSCW 2021) when calibrating cognitive-forcing checkpoints.

## Evidence & Attribution Notes

- All snippets, records, and UI copy here are **synthetic**; never cite them as empirical study data.
- Before claiming an implementation passes in production, turn **Unverified** runtime checks (hit targets, contrast, focus order, narrow-viewport overflow, screen-reader announcements) into **Measurement** on the rendered target.

## Related Skill References

- Core workflow & 30-principle decision map: [`../SKILL.md`](../SKILL.md)
- Stack extension adapters (`--extend`): [`../extensions/README.md`](../extensions/README.md)
- Live browser DOM probe script: [`../scripts/dom_ux_probe.js`](../scripts/dom_ux_probe.js)
- Captured-frame visual probe script: [`../scripts/ui_vision_probe.py`](../scripts/ui_vision_probe.py)
