# `shadcn` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to shadcn/ui (React + Tailwind CSS + Radix UI / Base UI). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Config:** `components.json` (`style`, `tailwind.css`, `aliases.ui`).
- **Dependencies:** `@radix-ui/*` or `@base-ui/*` primitives, `class-variance-authority`, `tailwind-merge`, `lucide-react`, `sonner` (optional).
- **Source structure:** `components/ui/*` (`button`, `dialog`, `alert-dialog`, `form`, `card`, `sheet`, `tooltip`, `sonner`).
- **Semantic tokens:** Tailwind classes backed by CSS custom properties—`bg-card`, `text-card-foreground`, `text-muted-foreground`, `bg-destructive`, `text-destructive-foreground`, `border-border`, `ring-ring`.

## Component & Token Rules

| UX Invariant | Idiomatic shadcn Primitive / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Irreversible vs. reversible overlay | `AlertDialog` vs. `Dialog` / `Sheet` | `AlertDialog` requires explicit Cancel/Confirm and blocks outside-click dismissal (Flow vs. safety, Jakob's Law). |
| Accessible form errors & recovery | `<Form>`, `<FormField>`, `<FormLabel>`, `<FormDescription>`, `<FormMessage>` | Wires `id`, `aria-describedby`, and `aria-invalid` automatically; keep controlled state on server rejection (Working Memory, Peak-End). |
| Touch & icon hit targets | `min-h-11` / `size-11` (`44×44 px`) or verified `≥ 24×24 px` + spacing | Replaces cramped `size-7` / `h-8` icon triggers (Fitts's Law / FFitts, WCAG 2.2 SC 2.5.8). Always add `aria-label` or `sr-only`. |
| Visible keyboard focus | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` | Preserve focus rings on custom variants; never strip outlines for aesthetics. |
| Theme consistency | Semantic tokens (`bg-card`, `text-foreground`, `bg-destructive`, `border-border`) | Beats hardcoded hex values across light/dark themes and custom CSS variable palettes. |
| Agentic / AI checkpoints | 4-state scoping, checkpoint, executing, done card | Follow [`shadcn-ai-checkpoint.tsx`](../examples/components/shadcn-ai-checkpoint.tsx): exceptions unchecked & expanded, `Escape`/Stop abort, Undo. |

Minimal accessible field + touch icon pattern:

```tsx
<FormField control={form.control} name="email" render={({ field }) => (
  <FormItem>
    <FormLabel>Work email</FormLabel>
    <FormControl><Input type="email" autoComplete="email" className="min-h-11" {...field} /></FormControl>
    <FormDescription>Used for invoices and security alerts.</FormDescription>
    <FormMessage />
  </FormItem>
)} />
<Button type="button" variant="ghost" className="size-11" aria-label="Remove filter">
  <X className="size-4" aria-hidden="true" />
</Button>
```

## Framework Pitfalls

- **Low-contrast `--muted-foreground`:** customized light/dark CSS variables for `--muted-foreground` on `bg-card` or `bg-muted` frequently fall below `4.5:1` WCAG AA contrast. Keep contrast **Unverified** until measured with [`dom_ux_probe.js`](../scripts/dom_ux_probe.js).
- **`Tooltip`-only critical guidance:** placing permission limits, disabled reasons, or validation rules exclusively inside `Tooltip` fails on touch devices and violates Paradox of the Active User. Render critical constraints inline via `<FormDescription>` or persistent status copy.
- **Blocking errors inside `Sonner` / `Toast`:** auto-dismissing toasts lose payment, auth, and form errors before users or screen readers can recover (Selective Attention). Render blocking failures inline via `<FormMessage>` or a persistent `role="alert"` banner; reserve toasts for non-blocking confirmations or undo offers.
- **Nested `Card` clutter:** placing `Card` inside `Card` multiplies visual boundaries (Law of Common Region clutter) and compresses narrow viewports; separate groups with spacing, headings, or `Separator` first.
- **Missing `<DialogTitle>`:** shipping `Dialog`, `AlertDialog`, or `Sheet` without `<DialogTitle>` breaks screen-reader orientation; include a visible title (use `sr-only` only when an adjacent heading already names the dialog).

## Verification

- **Live DOM probe:** run [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) at desktop and `320px` viewports in both light and dark modes to upgrade hit-target sizes, `--muted-foreground` contrast, accessible labels, and horizontal overflow from **Unverified** to **Measurement**.
- **Keyboard & overlay audit:** test `Tab`, `Shift+Tab`, `Enter`, and `Escape` on `Dialog`, `AlertDialog`, `Sheet`, and `DropdownMenu`; verify focus traps while open and returns to the invoking trigger on close.
- **Server-error state check:** trigger an HTTP 422 / validation rejection and confirm controlled React / `react-hook-form` values persist, `<FormMessage>` binds via `aria-describedby`, and focus moves to the first invalid control.
- **Motion & copy resilience:** check `prefers-reduced-motion: reduce` and long localized labels against clipping or overflow.
