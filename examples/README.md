# `lawofux` Examples

Worked audit reports and 19 copy-paste-ready UI components demonstrating the [`lawofux`](../SKILL.md) principles, [`--extend`](../extensions/README.md) stack adapters, peer-reviewed HCI research, and verification boundaries across Vanilla Web, Bootstrap 5, Tailwind CSS, HTMX, React (shadcn, MUI, Ant Design, Chakra UI, Mantine), Vue/Nuxt UI, Svelte 5, Angular, SwiftUI, Jetpack Compose, Flutter, React Native, Dear ImGui, Rust egui, and Qt/QML. All examples are synthetic and dependency-light so you can open, copy, or adapt them immediately.

## Worked Audits

Full `lawofux` audit outputs showing evidence tags (*Observation / Measurement / Hypothesis / Unverified*), mechanism chains, trade-offs, minimal diffs, and verification plans.

| Audit | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [checkout-audit.md](checkout-audit.md) | HTML + Vanilla JS | Fitts's Law (FFitts, Bi 2013), Peak-End Rule, Working Memory, Mental Model, Parkinson's Law; Mathur 2019; Pellkvist 2026; WCAG 2.2 | Render patched modal at `320×568` & `1280×800`; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js); confirm HTTP 422 preserves fields. |
| [ai-assistant-audit.md](ai-assistant-audit.md) | React / JSX | Flow vs. confirmation, Tesler's Law, Cognitive Load, Peak-End Rule; Amershi 2019; Buçinca 2021; Vasconcelos 2023; Li 2023; Wang 2026; Shi 2026 | Run optimal + seeded-defect batches (Li 2023); verify zero writes before checkpoint approval and accurate `Stop` halt counts. |

## Copy-Paste UI Components

19 standalone, production-oriented reference implementations grouped by platform and stack.

### Web — Vanilla, CSS & Hypermedia (4)

| Component | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [accessible-form-recovery.html](components/accessible-form-recovery.html) | Vanilla HTML + CSS + JS | Working Memory, Cognitive Load, Peak-End Rule, Postel's Law, Fitts's Law; WCAG 2.2 (SC 1.4.3, 2.5.8, 3.3.1, 4.1.2) | Open directly offline in any browser; click **Fill rejection test** → **Save contact** to verify preserved inputs & focus transfer; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |
| [bootstrap-billing-form.html](components/bootstrap-billing-form.html) | Bootstrap 5 HTML + offline fallback CSS | Working Memory, Peak-End Rule, Fitts's Law / FFitts (`≥ 44×44 px`), transparent billing & unchecked add-on (Mathur 2019), explicit `.form-label` & persistent `.alert-danger` | Open offline directly in any browser; click **Simulate 422 rejection** to verify preserved fields & focus transfer; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px` and desktop. |
| [tailwind-command-palette.html](components/tailwind-command-palette.html) | HTML + Tailwind CSS v4 + offline fallback CSS | Native `<dialog>` Escape & focus return, Hick's Law / Chunking (`Navigation` / `Actions` / `Danger`), Fitts's Law (`min-h-11` `≥ 44×44 px`), spatially separated danger confirm with `Cancel` default focus; WCAG 2.2 AA | Open offline; press `⌘K`/`Ctrl+K`, navigate with `↑`/`↓`/`Enter`, trigger `Reset sandbox workspace` to confirm `Cancel` receives focus, and run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |
| [htmx-inline-error-swap.html](components/htmx-inline-error-swap.html) | HTML + CSS + HTMX (`hx-post`, `hx-swap="outerHTML"`) + offline fallback | Doherty Threshold (`hx-indicator` + `hx-disabled-elt`), Working Memory & Peak-End (HTTP 422 inline partial preserves valid fields & focuses first invalid control), Fitts's Law (`≥ 44×44 px`); WCAG 2.2 AA | Open offline (progressive script mirrors HTMX 422 swap) or pair with `htmx.org@2`; click **Simulate 422 swap** to verify preserved values & focus transfer; run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |

### Web — React UI Libraries (5)

| Component | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [shadcn-ai-checkpoint.tsx](components/shadcn-ai-checkpoint.tsx) | React + TypeScript + Tailwind / shadcn tokens | Autonomy scoping (Wang 2026), cognitive forcing (Buçinca 2021), provenance (Vasconcelos 2023), live stop & status (Amershi 2019), neutral follow-ups (Shi 2026) | Standalone React-only drop-in (`AgentCheckpointCard`, maps 1:1 to `@/components/ui/*`). Confirm exceptions start unchecked & expanded, `Esc`/Stop aborts queue, and Undo voids executed items. |
| [mui-data-filter-bar.tsx](components/mui-data-filter-bar.tsx) | React + TypeScript + MUI (`@mui/material`) | Hick's Law / Choice Overload (bounded facets + active `Chip`s + Clear all), Fitts's Law (`≥ 44×44 px` `IconButton`), persistent `<Alert>` Retry preserving query/filters, `tabular-nums` live summary | Mount `DataFilterBar` in a MUI app; test keyboard traversal, error retry preserving search text and facets, and [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) across light/dark MUI themes at `320px`. |
| [antd-bulk-actions-table.tsx](components/antd-bulk-actions-table.tsx) | React + TypeScript + Ant Design v5 (`antd`) | Fitts's Law (`≥ 44×44 px` `large` triggers & labeled refresh icon), Safe Destructive Confirm (`App.useApp().modal` + `autoFocusButton: 'cancel'`), Working Memory & Peak-End (row selection preserved + persistent `<Alert>` Retry), `scroll={{ x: 'max-content' }}` & `tabular-nums` | Mount `BulkActionsTable` inside AntD v5; reject `onBulkArchive` to verify `selectedKeys` persist and Retry works, confirm inline status replaces `Tooltip`-only hints, and run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |
| [chakra-accessible-drawer.tsx](components/chakra-accessible-drawer.tsx) | React + TypeScript + Chakra UI v3 (`@chakra-ui/react`) | Working Memory (dirty-state close guard + HTTP 422 input preservation), Fitts's Law (`≥ 44×44 px` `CloseButton` & actions), Peak-End (persistent `Alert.Root` + focus to first invalid field, `Keep editing` default focus), semantic tokens | Mount `WorkspaceSettingsDrawer`; edit fields and press `Esc`/backdrop to confirm discard guard focuses `Keep editing`, trigger HTTP 422 to confirm input retention, and verify `fg.muted` contrast via [`dom_ux_probe.js`](../scripts/dom_ux_probe.js). |
| [mantine-wizard-stepper.tsx](components/mantine-wizard-stepper.tsx) | React + TypeScript + Mantine v7 (`@mantine/core`) | Goal-Gradient Effect (honest `Step N of 3` counter), Working Memory (persistent prior-step summary + lossless `Back`), Fitts's Law (`size="md"` + `minHeight: 44`), transparent pricing & unchecked add-on (Mathur 2019), persistent `<Alert>` | Mount `CheckoutWizardStepper`; step forward/back to confirm zero input loss, verify unchecked add-on updates `Total due today`, reject `onSubmit` to confirm persistent `<Alert>`, and probe at `320px`. |

### Web — Vue, Svelte & Angular (3)

| Component | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [vue-nuxtui-settings-form.vue](components/vue-nuxtui-settings-form.vue) | Vue 3 (`<script setup>`) + TypeScript + Nuxt UI v3 | Working Memory & Peak-End (reactive state preserved on HTTP 422 + `nextTick` focus to first invalid field + persistent `UAlert`), Fitts's Law (`min-h-11` `≥ 44×44 px`), Flow vs. Safety (isolated Danger Zone + explicit `UModal` key revocation) | Mount in Vue 3 / Nuxt UI v3; click **Simulate 422** to confirm inputs stay intact and focus moves to `field-billingEmail`, verify `UModal` blocks accidental key revocation, and run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) in light/dark themes. |
| [svelte-checkout-recovery.svelte](components/svelte-checkout-recovery.svelte) | Svelte 5 Runes (`$state`, `$derived`) + TypeScript | Transparent upfront pricing & unchecked warranty (Mathur 2019), Postel's Law (phone & promo normalization), Flow + Undo promo removal, Working Memory & Peak-End (HTTP 422 preservation + `tick()` focus), Fitts's Law (`≥ 44×44 px`) | Mount in Svelte 5; remove `SAVE10` and verify one-click `Undo`, click **Simulate 422** to confirm phone/promo/warranty persist and focus transfers to `co-email`, and run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |
| [angular-reactive-recovery-form.component.ts](components/angular-reactive-recovery-form.component.ts) | Angular 19+ Standalone (`NonNullableFormBuilder`, Signals) | Working Memory & Peak-End (zero `form.reset()` on HTTP 422, server error wiring + `focusFirstInvalid()`), transparent `tabular-nums` billing preview & neutral `Cancel`, Fitts's Law (`≥ 44×44 px`); WCAG 2.2 SC 2.5.8 / 3.3.1 / 4.1.2 | Mount `BillingRecoveryFormComponent`; click **Simulate 422** to verify `organization` and `seats` stay intact while focus moves to `billing-email`, verify keyboard traversal, and run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at `320px`. |

### Mobile — Native & Cross-Platform (4)

| Component | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [swiftui-mobile-action-sheet.swift](components/swiftui-mobile-action-sheet.swift) | SwiftUI (iOS / iPadOS) | FFitts Law (Bi 2013) & Apple HIG `≥ 44×44 pt`, Hoober reach guidance (ergonomic, not dogma), transparent billing & zero confirmshaming (Mathur 2019), Dynamic Type (`@ScaledMetric`) | Test `SubscriptionActionSheet` in Simulator with VoiceOver and Dynamic Type at Accessibility XXL; verify `≥ 44×44 pt` hit areas, scrollable summary, and unobstructed bottom CTA. |
| [compose-payment-sheet.kt](components/compose-payment-sheet.kt) | Android Jetpack Compose + Material 3 | FFitts Law / Material 3 (`≥ 48 dp` `minimumInteractiveComponentSize()`), WCAG 2.2 SC 3.3.8 (biometric + passkey + paste-friendly password fallback), transparent upfront total & unchecked add-on (Mathur 2019), `rememberSaveable` + `LiveRegionMode.Polite` alert | Test `PaymentConfirmSheet` with TalkBack, rotation, and Android `200%` `fontScale`; confirm `verticalScroll` + `FlowRow` prevent clipping, password paste works, and rejections preserve typed input. |
| [flutter-checkout-confirm.dart](components/flutter-checkout-confirm.dart) | Flutter Material 3 (Dart) | FFitts Law & Material 3 `≥ 48×48 dp` targets, `TextScaler`-safe `Wrap`/scroll reflow, `Semantics(liveRegion: true)` persistent error banner, transparent one-time total & neutral `Cancel` | Verify `CheckoutConfirmCard` with Flutter `AccessibilityGuideline` tests (`androidTapTargetGuideline`, `iOSTapTargetGuideline`, `textContrastGuideline`) and `TextScaler.linear(2.0)`; confirm `taken@example.com` keeps input & focuses email. |
| [react-native-accessible-cart.tsx](components/react-native-accessible-cart.tsx) | React Native + TypeScript | FFitts Law (`≥ 48 pt` + `hitSlop={8}`), Flow + Undo removal banner (`AccessibilityInfo.announceForAccessibility`), `isReduceMotionEnabled()`, transparent upfront subtotal/shipping & unchecked gift wrap, preserved `promoInput`, `allowFontScaling` | Test `AccessibleCart` on iOS VoiceOver & Android TalkBack at `200%` font scaling and Reduce Motion enabled; verify item removal triggers Undo without modal spam and invalid promo keeps typed text & focuses `TextInput`. |

### Desktop & Immediate-Mode Native (3)

| Component | Stack | Principles & Research Applied | Key Verification Notes |
| --- | --- | --- | --- |
| [imgui-inspector-panel.cpp](components/imgui-inspector-panel.cpp) | C++20 + Dear ImGui (`imgui.h`) | Fitts's Law (DPI-scaled targets & `SeparatorText` destructive separation), Tesler's Law (defaults + pre-edit Undo snapshot), Doherty Threshold (honest async stage + scoped `##` Cancel IDs) | **Native UI boundary:** verify `ImGuiConfigFlags_NavEnableKeyboard`, 1×–2.5× DPI scaling (`GetFontSize()`/`GetFrameHeight()`), theme contrast, and inline two-step Delete—not web ARIA. |
| [egui-inspector-panel.rs](components/egui-inspector-panel.rs) | Rust + `egui` | Fitts's Law (text-scaled `btn_h` from `text_style_height` + spatially separated `Danger Zone`), Tesler's Law (pre-edit `Option<AssetConfig>` Undo + `Cmd/Ctrl+Z`), Doherty Threshold (honest step `ProgressBar` + safe `Cancel`), high-contrast `ui.strong()` & `Escape` dismiss | **Native UI boundary:** test `render_inspector_panel` across HiDPI scale factors, keyboard Tab/`Escape`/`Cmd+Z`, AccessKit screen-reader labels, and light/dark `egui::Visuals`; audit frames with [`ui_vision_probe.py`](../scripts/ui_vision_probe.py). |
| [qt-qml-destructive-confirm.qml](components/qt-qml-destructive-confirm.qml) | Qt 6 / QML (`QtQuick.Controls`) | Fitts's Law (`implicitHeight: 44`, Danger Zone separator), Tesler's Law (`applyChanges()` + `undoChanges()`), Doherty Threshold (`BusyIndicator` + honest step `ProgressBar` + `Cancel`), system `root.palette` (Dark Mode & High Contrast safe), `Accessible.*` & `Keys.onEscapePressed` | **Native UI boundary:** run in Qt 6 under OS Dark Mode and High Contrast themes; verify `Tab` order, `Escape` dismissal, screen-reader announcements via `Accessible.*`, and HiDPI frames with [`ui_vision_probe.py`](../scripts/ui_vision_probe.py). |

## How to Verify Your Own Adaptation

1. **Web (`*.html`, `*.tsx`, `*.vue`, `*.svelte`, `*.ts`, HTMX):**
   - Open [`accessible-form-recovery.html`](components/accessible-form-recovery.html), [`bootstrap-billing-form.html`](components/bootstrap-billing-form.html), [`tailwind-command-palette.html`](components/tailwind-command-palette.html), or [`htmx-inline-error-swap.html`](components/htmx-inline-error-swap.html) directly offline in a browser, or mount the React, Vue/Nuxt UI, Svelte 5, or Angular components in your app harness.
   - Test at `320px` and desktop widths with keyboard-only navigation (`Tab`, `Shift+Tab`, `Arrow` keys, `Escape`) and `prefers-reduced-motion: reduce`.
   - Execute [`../scripts/dom_ux_probe.js`](../scripts/dom_ux_probe.js) in DevTools or Playwright to upgrade hit-target size, text contrast, missing labels, and horizontal overflow from **Unverified** to **Measurement**.

2. **Native (`*.cpp`, `*.rs`, `*.qml`, `*.swift`, `*.kt`, `*.dart`, React Native):**
   - Do not run web DOM heuristics (`dom_ux_probe.js`) on Dear ImGui, Rust egui, Qt/QML, SwiftUI, Jetpack Compose, Flutter, or React Native views.
   - Verify keyboard/gamepad focus, native accessibility trees (VoiceOver, TalkBack, AccessKit, Qt Accessibility), DPI / Dynamic Type / Android `fontScale` / Flutter `TextScaler` scaling, foreground-background contrast under user themes (light/dark/OS High Contrast), and destructive-action separation on real target viewports.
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
