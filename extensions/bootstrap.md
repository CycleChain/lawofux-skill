# `bootstrap` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to Bootstrap 5 (CSS/JS, Sass themes, and React/server-rendered templates). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Packages & assets:** `bootstrap` (or `react-bootstrap`, `bootstrap-icons`) in `package.json`; local or CDN `<link>`/`<script>` referencing `bootstrap.min.css` or `bootstrap.bundle.min.js`.
- **Attributes:** `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss`, `data-bs-theme="light"|"dark"`.
- **Utility & component classes:** `.container`, `.row`, `.col-*`, `.form-control`, `.form-select`, `.btn`, `.modal`, `.alert`, `.toast`, `.table-responsive`.

## Component & Token Rules

| UX Invariant | Idiomatic Bootstrap 5 Primitive / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Readable, i18n-safe labels | `<label class="form-label" for="...">` + `.form-text` (`aria-describedby`) | Beats `.form-floating` when labels are long or localized (Turkish/German expansion clips inside `.form-floating`). |
| Error wiring & input recovery | `.is-invalid` + `.invalid-feedback` (`aria-describedby`) + top `div.alert.alert-danger[role="alert"]` | Preserves valid inputs on server rejection (Working Memory, Peak-End); compare [`accessible-form-recovery.html`](../examples/components/accessible-form-recovery.html). |
| Accessible icon & close targets | `.visually-hidden` on icon-only `.btn`; padded/wrapped `.btn-close` | Ensures `≥ 24×24 px` WCAG 2.2 AA (`44×44 px` touch) hit area with spacing (Fitts's Law / FFitts). |
| Theme consistency | `data-bs-theme="dark"` + `--bs-body-color`, `--bs-secondary-color`, `--bs-border-color` | Honors Bootstrap CSS variables instead of hardcoded hex overrides. |
| Narrow-viewport reflow | Stacked `.row`/`.col-*` + `.table-responsive` for wide tables | Preserves label/field proximity (Law of Proximity) and prevents `320px` page overflow. |

Minimal accessible field + close-target pattern (full reference in [`bootstrap-billing-form.html`](../examples/components/bootstrap-billing-form.html)):

```html
<div class="alert alert-danger" role="alert">Fix Work email below. Your other inputs were kept.</div>
<div class="mb-3">
  <label class="form-label" for="email">Work email</label>
  <input id="email" type="email" class="form-control is-invalid" aria-invalid="true" aria-describedby="email-hint email-err">
  <div id="email-hint" class="form-text">Used for billing receipts.</div>
  <div id="email-err" class="invalid-feedback">This email is already assigned to another workspace.</div>
</div>
<!-- Ensure .btn-touch sets min-width/min-height: 2.75rem (44px) in your theme stylesheet -->
<button type="button" class="btn btn-touch d-inline-flex align-items-center justify-content-center" data-bs-dismiss="modal">
  <span class="btn-close" aria-hidden="true"></span><span class="visually-hidden">Close dialog</span>
</button>
```

## Framework Pitfalls

- **Muted & outline contrast gaps:** `.text-muted`, `.text-body-secondary`, and `.btn-outline-*` (especially `warning`, `info`, `secondary`) on colored backgrounds or custom Sass themes frequently fall below `4.5:1` AA contrast—always measure with [`dom_ux_probe.js`](../scripts/dom_ux_probe.js).
- **Auto-hiding `.toast` for critical errors:** default `.toast` autohide dismisses payment, auth, and validation errors before users or screen readers finish processing them (Selective Attention); use inline `.invalid-feedback` and persistent `.alert[role="alert"]` instead.
- **Cramped `.btn-sm` icon clusters:** `.btn-sm` icon buttons placed with `.gap-1` (`4px`) fail WCAG 2.2 SC 2.5.8 target spacing and elevate touch misclicks (Fitts's Law); enlarge padding or switch to `.gap-2` / `.gap-3`.
- **Stripped focus indicators:** custom CSS setting `outline: 0` or overriding `.focus-ring` / `.btn:focus-visible` box-shadows destroys keyboard visibility (S3–S4 accessibility barrier).
- **Stacked `.modal` dialogs:** opening a second `.modal` over an active modal disrupts Working Memory and risks broken focus restoration; prefer inline disclosure or sequential steps.

## Verification

- **Live DOM probe:** execute [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at desktop and `320px` viewports to verify `.row`/`.col` reflow, `.table-responsive` containment, hit targets, missing labels, and text contrast as **Measurement**.
- **Light & dark theme parity:** test both default light mode and `data-bs-theme="dark"` so `--bs-body-color`, `--bs-secondary-color`, `.alert-*`, and `.btn-outline-*` contrast ratios are measured, not assumed.
- **Modal & keyboard audit:** verify `.modal` focus trap, `Escape` dismissal, and focus return to the invoking trigger on close using keyboard-only navigation (`Tab`, `Shift+Tab`, `Enter`, `Escape`).
- **Form recovery check:** trigger validation and server rejection states to confirm valid inputs persist, `.invalid-feedback` links via `aria-describedby`, and focus moves to the first invalid control.
