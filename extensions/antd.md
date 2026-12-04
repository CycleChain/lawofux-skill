# `antd` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to Ant Design v5 (React Enterprise UI). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Packages:** `antd`, `@ant-design/icons`, `@ant-design/pro-components` in `package.json`.
- **Code & style signals:** `ConfigProvider`, `App` (`App.useApp()`), `theme.useToken()`, `theme.defaultAlgorithm` / `theme.darkAlgorithm`, and `ant-*` CSS class prefixes.
- **Theme files:** `<ConfigProvider theme={{ token, components, algorithm }}>` token overrides (`colorTextSecondary`, `colorError`, `colorBorder`).

## Component & Token Rules

| UX Invariant | Idiomatic Ant Design v5 Primitive / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Irreversible vs. reversible overlay | `Modal` / `Popconfirm` (explicit destructive copy + non-destructive default focus) vs. `Drawer` | Prevents accidental confirmation via `okButtonProps={{ danger: true }}` and neutral cancel default (Flow vs. safety). |
| Accessible form errors & recovery | `Form` + `Form.Item` (`label`, `validateStatus`, `help`, `extra`) | Keeps entered form values intact on HTTP 422 / rejection and links errors to controls (Working Memory, Peak-End). |
| Touch & icon hit targets | `Button` / `Input` `middle` (`32px`) or `large` (`40–44 px` touch) + `aria-label` | Ensures `≥ 24×24 px` AA (`44×44 px` touch) targets and readable icon buttons (Fitts's Law / FFitts, WCAG 2.2 SC 2.5.8). |
| Persistent blocking errors | `<Alert type="error" showIcon />` inline or at form top | Never rely on `message.error` or `notification.error` alone for blocking failures (Selective Attention). |
| Semantic theme tokens | `ConfigProvider` tokens via `theme.useToken()` (`colorTextSecondary`, `colorError`, `colorBorder`) | Maintains light/dark algorithm parity without hardcoded hex values. |
| Enterprise data tables | `Table` with `scroll={{ x: 'max-content' }}`, `tabular-nums`, sticky-header focus clearance | Prevents page overflow at narrow widths and avoids obscured keyboard focus under sticky headers; see [`antd-bulk-actions-table.tsx`](../examples/components/antd-bulk-actions-table.tsx). |

Minimal accessible error, form field, and touch icon pattern:

```tsx
<Alert type="error" showIcon message="Fix Work email below. Your other inputs were kept." />
<Form.Item
  label="Work email"
  name="email"
  validateStatus={emailError ? 'error' : undefined}
  help={emailError}
  extra="Used for billing notices and audit logs."
>
  <Input type="email" size="large" autoComplete="email" />
</Form.Item>
<Button size="large" icon={<CloseOutlined aria-hidden="true" />} aria-label="Remove filter" onClick={onRemove} />
```

## Framework Pitfalls

- **Cramped `size="small"` toolbars & tables:** `size="small"` (`24px` height) clusters in dense enterprise tables and action bars elevate adjacent-target misclicks; add `≥ 8px` spacing (`Space size="small"`+) or use `middle`/`large` targets on touch views.
- **Auto-dismissing `message.error` / `notification.error`:** default 3-second dismissal erases blocking form, billing, and permission failures before users or screen readers can recover; surface blocking errors via persistent `<Alert type="error" showIcon>` and `Form.Item` `help`.
- **Static `Modal.confirm` dropping context:** calling `Modal.confirm(...)` directly bypasses `ConfigProvider` theme, dark algorithm, and locale context; use `App.useApp().modal` (inside `<App>`) or a controlled `<Modal>` instead.
- **`Tooltip`-only disabled button reasons:** gating explanations hidden solely in `Tooltip` fail on touch devices and assistive tech; place prerequisites inline via `Form.Item` `extra` or persistent helper copy.
- **`Select` / `DatePicker` popup focus detachment:** misconfigured `getPopupContainer` can mount dropdown portals into clipped or inert ancestors, trapping keyboard and screen-reader focus; verify portal focus flow and Escape return.

## Verification

- **Live DOM probe:** run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at desktop and `320px` viewports across light (`defaultAlgorithm`) and dark (`darkAlgorithm`) `ConfigProvider` themes to measure token contrast, hit targets, accessible labels, and overflow.
- **Keyboard traversal audit:** navigate `Form`, `Modal`/`Popconfirm`, `Select`/`DatePicker`, and sticky-header `Table` with `Tab`, `Shift+Tab`, Arrows, `Enter`, and `Escape`; confirm sticky headers never obscure focused rows and focus restores on close.
- **HTTP 422 state-preservation test:** trigger a server rejection and confirm `Form` preserves all valid field values, surfaces `validateStatus="error"` + `help` + persistent `<Alert>`, and moves focus to the first invalid control.
- **Motion & copy resilience:** test `prefers-reduced-motion: reduce`, `200%` text zoom, and long localized labels against table and form clipping.
