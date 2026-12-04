# `mui` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to Material UI (MUI v6/v7 for React). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Packages:** `@mui/material`, `@mui/icons-material`, `@mui/x-data-grid`, `@emotion/react` / `@emotion/styled` in `package.json`.
- **Code signals:** `ThemeProvider`, `createTheme`, `CssBaseline`, `sx` prop, `Dialog`, `TextField`, `IconButton`, `Alert`, `Snackbar`, and `Mui*` CSS class prefixes.
- **Theme files:** `createTheme({ palette, colorSchemes, typography, components })` modules and CSS theme variables (`cssVariables: true`).

## Component & Token Rules

| UX Invariant | Idiomatic MUI Primitive / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Irreversible vs. reversible overlay | `Dialog` (`DialogTitle` + ignore `'backdropClick'` in `onClose`) vs. `Drawer` / standard `Dialog` | Prevents accidental backdrop dismissal during destructive confirms (Flow vs. safety). |
| Accessible form errors & recovery | `TextField` (`label`, `error`, `helperText`) + controlled state | Wires `aria-invalid` and `aria-describedby` automatically; keep valid values on HTTP 422 (Working Memory, Peak-End). |
| Touch & icon hit targets | `IconButton` with `aria-label` + `sx={{ minWidth: 44, minHeight: 44 }}` | Prevents touch mis-taps on compact triggers (Fitts's Law / FFitts, WCAG 2.2 SC 2.5.8). |
| Persistent blocking errors | `<Alert severity="error" role="alert">` inline or above form | Never rely on auto-hiding `Snackbar` alone for payment, auth, or form failures (Selective Attention). |
| Semantic theme tokens | `theme.palette.*` (`text.primary`, `text.secondary`, `error.main`, `divider`) | Preserves light/dark parity across `ThemeProvider` palettes without hardcoded hex. |
| Numeric tables & filter reference | `DataGrid` / `Table` with `sx={{ fontVariantNumeric: 'tabular-nums' }}` | Keeps columns scannable; see [`mui-data-filter-bar.tsx`](../examples/components/mui-data-filter-bar.tsx). |

Minimal accessible error, controlled field, and touch icon pattern:

```tsx
<Alert severity="error" role="alert" sx={{ mb: 2 }}>Fix Work email below. Other inputs were kept.</Alert>
<TextField
  fullWidth
  label="Work email"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={Boolean(fieldError)}
  helperText={fieldError ?? 'Used for invoices and security alerts.'}
/>
<IconButton aria-label="Clear filter" onClick={onClear} sx={{ minWidth: 44, minHeight: 44 }}>
  <CloseIcon fontSize="small" aria-hidden="true" />
</IconButton>
```

## Framework Pitfalls

- **`size="small"` target shrinkage:** `size="small"` on `IconButton`, `Button`, or `Chip` drops below the `44×44 px` touch floor and crowds the `24×24 px` WCAG 2.2 AA boundary when tightly spaced; enforce `minWidth/minHeight: 44` on touch triggers or add `gap: 1` (`8px`+).
- **Custom palette contrast drops:** default `text.secondary` and `action.disabled` tokens frequently fall under `4.5:1` AA contrast in custom `createTheme` light/dark palettes; keep contrast **Unverified** until measured by [`dom_ux_probe.js`](../scripts/dom_ux_probe.js).
- **`Snackbar` hiding blocking errors:** `Snackbar` with `autoHideDuration` dismisses payment, auth, and validation errors before users or screen readers recover; use persistent `<Alert severity="error" role="alert">` and `TextField` `helperText` instead.
- **`Tooltip`-only disabled guidance:** `Tooltip` alone fails on touch devices and screen readers (and does not receive pointer events on disabled MUI buttons without a wrapper); surface disabled reasons inline via `helperText` or persistent status copy.
- **Backdrop-dismiss & `Modal` label regressions:** legacy `disableBackdropClick` is removed—guard `onClose={(_, reason) => { if (reason !== 'backdropClick') onClose(); }}` on destructive confirms, and always provide `DialogTitle` or `aria-labelledby` on custom `Modal` overlays.

## Verification

- **Live DOM probe:** run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at desktop and `320px` viewports across both light and dark `ThemeProvider` palettes to upgrade `text.secondary` contrast, hit targets, accessible labels, and horizontal overflow to **Measurement**.
- **Keyboard & overlay audit:** test `Tab`, `Shift+Tab`, `Enter`, and `Escape` on `Dialog`, `Drawer`, `Menu`, and `Select`; verify focus stays trapped while open and returns to the invoking trigger on close.
- **Server-error preservation check:** trigger an HTTP 422 / validation rejection and verify controlled `TextField` state persists, `helperText` stays wired, `<Alert role="alert">` remains visible, and focus moves to the first invalid control.
- **Motion & reflow check:** verify `prefers-reduced-motion: reduce`, `200%` text zoom, and narrow-viewport `DataGrid`/`Table` scroll containment without page-level overflow.
