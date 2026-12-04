# `lawofux` Stack Extensions (`--extend`)

Composable stack adapters pair [`lawofux`](../SKILL.md) UX principles and evidence discipline with framework-specific primitives, tokens, and verification steps.

## Invocation

Pass `--extend <name>` with any `/lawofux` audit, redesign, or implementation request:

```text
/lawofux --extend shadcn            # Single bundled adapter
/lawofux --extend bootstrap         # Single bundled adapter
/lawofux --extend imgui             # Native immediate-mode adapter
/lawofux --extend shadcn,tailwind   # Multiple composed adapters
/lawofux --extend mui               # External installed skill or unbundled stack
```

- **Single stack:** loads `extensions/<name>.md` when bundled.
- **Multiple / composed:** comma-separated list (`shadcn,tailwind`); apply all matching adapters while preserving the precedence rules below.
- **External installed skill or unbundled stack:** accepts any framework or custom design-system skill installed in the agent's skills directory (for example, `mui`, `daisyui`, `chakra`, `swiftui`, `flutter`, or an internal design-system skill).

## Auto-Detection

When `--extend` is omitted, inspect the target workspace for stack signals before choosing an adapter. Report detected files as **Observation** and untested runtime behavior as **Unverified**.

| Adapter | Repo Detection Signals | Platform & Runtime Probe |
| --- | --- | --- |
| [`shadcn`](shadcn.md) | `components.json`, `@radix-ui/*` or `@base-ui/*`, `components/ui/*`, Tailwind semantic tokens (`bg-card`, `text-muted-foreground`) | Web DOM — [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) |
| [`bootstrap`](bootstrap.md) | `bootstrap` in `package.json`, `bootstrap.min.css` / CDN `<link>`, `data-bs-toggle`, `data-bs-theme`, `.form-control` / `.btn` | Web DOM — [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) |
| [`imgui`](imgui.md) | `#include "imgui.h"`, `ImGui::Begin`, `ImGuiIO`, `ImGuiStyle`, `ImGui.NET` / `imgui-rs` / `cimgui` | Native immediate-mode — visual frame probe + native DPI/keyboard checks (no DOM probe) |
| Unbundled stack | `package.json`, `Cargo.toml`, `pubspec.yaml`, `*.xcodeproj`, theme/token files, or an installed matching skill | Match platform boundary (DOM probe for web; native/visual checks for non-web) |

In a monorepo with multiple stacks, scope auto-detection to the specific app or package under review rather than the repository root.

## Composition & Precedence Handshake

Every composed run splits ownership so UX rigor and idiomatic framework code reinforce each other:

| Layer | Owns |
| --- | --- |
| [`lawofux`](../SKILL.md) core | Task flow mapping, 30 Laws of UX + HCI/arXiv evidence, 4-tier evidence tagging (`Observation / Measurement / Hypothesis / Unverified`), dark-pattern rejection, severity prioritization (`S0–S4`), and observable acceptance criteria. |
| Extended adapter / external UI skill | Idiomatic component primitives, class and style tokens, layout APIs, state wiring, and framework code-generation conventions. |

**Precedence rule:**
1. **Accessibility, data integrity, and user control (`lawofux` invariants) never yield to visual framework defaults.** If a default muted token fails `4.5:1` contrast, an icon button falls below target-size minimums, or a toast hides blocking errors, override the framework default.
2. **Idiomatic framework primitives and existing design tokens always beat ad-hoc raw HTML/CSS rewrites.** Implement fixes with the project's component library and semantic tokens instead of injecting one-off inline styles or custom widgets that bypass built-in accessibility hooks.

| Conflict Example | Winning Rule |
| --- | --- |
| Default `--muted-foreground` or `.text-muted` fails `4.5:1` contrast | `lawofux` wins — adjust the semantic token; keep verification as **Measurement**. |
| Raw `<div role="dialog">` vs. stack `AlertDialog` / `.modal` | Adapter wins — use the idiomatic primitive so focus trap and Escape handling stay intact. |
| Web DOM WCAG probe requested on a Dear ImGui app | Platform boundary wins — mark `dom_ux_probe.js` inapplicable; run native + frame checks. |

**Unknown / external `--extend <name>` fallback:**
1. If `extensions/<name>.md` does not exist, check whether an external skill matching `<name>` is installed in the agent's skills directory and compose with it under the ownership split above.
2. If no matching external skill is installed, inspect the project's component wrappers, theme/token definitions, and dependency manifests directly.
3. State explicitly in **Scope & evidence** which framework rules were **Observed** from repo files or an installed skill versus **Assumed**, and keep untested runtime checks tagged **Unverified**.

## Authoring New Adapters

Copy [`_template.md`](_template.md) to `extensions/<stack>.md` and keep the adapter lean (target 60–80 lines). Every bundled adapter must include these **4 mandatory H2 sections**, validated by [`scripts/validate_skill.mjs`](../scripts/validate_skill.mjs):

1. `## Detection` — concrete files, imports, attributes, or tokens that identify the stack.
2. `## Component & Token Rules` — mappings from `lawofux` invariants to idiomatic primitives and semantic tokens.
3. `## Framework Pitfalls` — recurring framework defaults that create UX, contrast, targeting, or recovery defects.
4. `## Verification` — stack-appropriate runtime checks (matching the platform boundary) that upgrade **Unverified** items to **Measurement**.

Run `node scripts/validate_skill.mjs` after adding or editing an adapter to verify headings, relative links, and workspace hygiene.
