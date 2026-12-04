# `<stack>` Extension Adapter

Copy this template to `extensions/<stack>.md` to add a bundled `/lawofux --extend <stack>` adapter. Keep all four H2 headings exact—[`scripts/validate_skill.mjs`](../scripts/validate_skill.mjs) validates their presence. Follow the ownership and precedence rules in [`README.md`](README.md).

## Detection

- **Manifest / packages:** `<package-name>`, config files, or SDK imports.
- **Code / markup signals:** characteristic component imports, class prefixes, attributes, or macros.
- **Theme / token files:** location of semantic color, spacing, and typography tokens.

## Component & Token Rules

| UX Invariant | Idiomatic Primitive / Token | Mechanism / Guardrail |
| --- | --- | --- |
| Irreversible confirmation vs. reversible overlay | `<ConfirmPrimitive>` vs. `<DialogPrimitive>` | Flow vs. safety; prevents accidental dismissal. |
| Form validation & input recovery | `<FieldErrorPrimitive>` + accessible linkage | Working Memory & Peak-End; preserve valid input. |
| Touch / pointer hit targets & focus | `<SizeToken>` + visible focus ring | Fitts's Law & keyboard visibility. |
| Theme tokens & reference example | Semantic tokens (no hardcoded hex) | Light/dark parity; link `../examples/components/<file>` if applicable. |

## Framework Pitfalls

- **Contrast defaults:** muted/secondary tokens or outline variants known to drop under `4.5:1` AA contrast in light/dark themes.
- **Transient / hidden guidance:** tooltips, auto-dismissing toasts, or clipped floating labels that hide critical errors or permissions.
- **Density & targeting:** compact control presets or tight spacing utilities that elevate misclicks or overlap.
- **Platform boundary:** state explicitly whether [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) applies (web DOM) or is inapplicable (native UI).

## Verification

- **Automated probe:** exact probe script, viewports, and themes needed to turn **Unverified** items into **Measurement**.
- **Keyboard / assistive navigation:** Tab, Shift+Tab, Escape, focus trap, and focus-return checks (or native keyboard/screen-reader equivalent).
- **Resilience & recovery:** narrow viewport or DPI scaling, long localized copy, reduced motion, and server-error state preservation.
