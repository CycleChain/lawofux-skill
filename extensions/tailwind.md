# `tailwind` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to bare Tailwind CSS v3/v4 (framework-agnostic utility CSS with no component primitive library). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Manifest & config:** `tailwindcss` (or `@tailwindcss/vite`, `@tailwindcss/postcss`) in `package.json`; `tailwind.config.js` / `.ts` / `.cjs` / `.mjs` (v3).
- **CSS entrypoints (v3/v4):** `@import "tailwindcss";`, `@theme { ... }`, `@tailwind base/components/utilities;`.
- **Markup signals:** utility classes in HTML/JSX/templates (`flex`, `grid`, `gap-*`, `min-h-*`, `focus-visible:*`, `motion-reduce:*`, `dark:*`).

## Component & Token Rules

| UX Invariant | Idiomatic Tailwind Utility / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Touch & pointer hit targets | `min-h-11 min-w-11` (`44×44 px`) or `≥ 24×24 px` + `gap-2` | Prevents touch misclicks (Fitts's Law / FFitts, WCAG 2.2 SC 2.5.8). |
| Visible keyboard focus | `focus-visible:outline-2 focus-visible:outline-offset-2` or `focus-visible:ring-2` | Never use bare `outline-none` without an explicit high-contrast replacement. |
| Semantic theme tokens | `@theme` / CSS variable utilities (`bg-surface`, `text-muted`, `border-edge`) | Beats arbitrary hex (`bg-[#...]`) for light/dark parity and contrast tuning. |
| Reduced motion | `motion-reduce:transition-none motion-reduce:animate-none` | Stops non-essential motion cleanly when OS reduced motion is active. |
| Zoom & `320px` reflow | `rem`-based spacing (`p-4`, `gap-3`), `max-w-full`, `text-base` floor | Prevents horizontal overflow and clipping at `200%` text zoom and `320px` width. |
| Native semantics (no JS library) | `<dialog>`, `<details>`/`<summary>`, `<label for>`, `role="alert"` | Keeps focus, Escape dismissal, and screen-reader roles intact without clickable `<div>` widgets; see [`tailwind-command-palette.html`](../examples/components/tailwind-command-palette.html). |

Minimal accessible native control + touch target pattern:

```html
<div role="alert" class="rounded-md border border-danger bg-danger-soft p-3 text-base text-danger-ink">
  Fix Work email below. Your other inputs were kept.
</div>
<label for="email" class="block text-base font-medium text-ink">Work email</label>
<input id="email" type="email" aria-invalid="true" aria-describedby="email-err"
  class="mt-1 block w-full min-h-11 rounded-md border border-danger px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" />
<p id="email-err" class="mt-1 text-sm text-danger-ink">Enter a valid corporate email address.</p>
<button type="button" aria-label="Close panel"
  class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
  <span aria-hidden="true">×</span>
</button>
```

## Framework Pitfalls

- **Preflight stripping defaults:** Tailwind Preflight removes default list markers, heading sizes, button borders, and margins—rebuild visual hierarchy explicitly instead of misusing heading levels or losing list/button semantics.
- **Bare `outline-none` keyboard traps:** applying `outline-none` or `focus:outline-none` without a paired `focus-visible:outline-2` or `focus-visible:ring-2` hides keyboard position (S3–S4 accessibility barrier).
- **Tailwind v4 `oklch()` dark-mode contrast drops:** custom `@theme` `oklch()` semantic tokens and opacity modifiers (`text-ink/60`) frequently fall below `4.5:1` WCAG AA contrast in dark mode; keep contrast **Unverified** until [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) measures rendered colors.
- **Fixed pixel sizing (`w-[...px]` / `h-[...px]`):** rigid arbitrary pixel dimensions clip localized copy (German/Turkish text expansion) and trigger horizontal scroll at `320px` or `200%` zoom; prefer `min-h-*`, `max-w-full`, and wrapping flex/grid layouts.
- **`hover:`-only critical actions:** hiding destructive or edit controls behind `opacity-0 group-hover:opacity-100` breaks touch devices and keyboard users; keep critical actions visible or reveal on `focus-within:opacity-100` and coarse-pointer fallbacks.

## Verification

- **Live DOM probe:** run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at desktop and `320px` viewports in both light and dark modes to measure rendered contrast (including v4 `oklch()` tokens), hit targets, labels, and horizontal overflow as **Measurement**.
- **Keyboard & native overlay audit:** traverse controls, `<dialog>`, and `<details>` with `Tab`, `Shift+Tab`, `Enter`/`Space`, and `Escape`; confirm visible `focus-visible` rings, focus containment, and focus return on dialog close.
- **Reduced motion check:** emulate `prefers-reduced-motion: reduce` and verify transitions and keyframe animations halt cleanly.
- **Zoom & copy resilience:** test `200%` browser text zoom and `320px` width with long localized strings to confirm zero text clipping or page-level horizontal scroll.
