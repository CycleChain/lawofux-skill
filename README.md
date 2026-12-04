# Laws of UX Agent Skill (`lawofux`)

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Validate](https://github.com/CycleChain/lawofux-skill/actions/workflows/validate.yml/badge.svg?style=flat-square)](https://github.com/CycleChain/lawofux-skill/actions/workflows/validate.yml)
[![Live Demo](https://img.shields.io/badge/demo-GitHub%20Pages-0f172a?style=flat-square)](https://cyclechain.github.io/lawofux-skill/)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-5b5bd6?style=flat-square)](SKILL.md)
[![Laws Covered](https://img.shields.io/badge/Laws%20of%20UX-30%20principles-2ea44f?style=flat-square)](references/sources-and-evidence.md)

- [🌐 Interactive Live Demo & DOM Probe](https://cyclechain.github.io/lawofux-skill/)
- [🇹🇷 Türkçe (Turkish)](README_TR.md)

![Laws of UX Agent Skill overview](assets/social-preview.png)

> **Evidence-grounded UI/UX design, audit, and validation skill for AI coding agents — covering all 30 Laws of UX principles, modern HCI research, dark-pattern checks, AI/agentic UI guardrails, and live DOM UX probing.**

`lawofux` is an open-source Agent Skill with a **100% English core** (`SKILL.md`, all 9 `references/*.md` modules with ASCII anchors, `extensions/`, `scripts/`, `examples/`, `evals/`) that automatically matches the user's response language (e.g., English or Turkish) while keeping Laws of UX principle names in English for direct source cross-referencing. It guides AI agents through task-based UX audits, design decisions, trade-off resolution, accessibility checks, live DOM measurements, and observable acceptance criteria without turning heuristics into dogma.

---

## What It Covers

- **All 30 Laws of UX principles & 8 companion articles:** indexed with primary research, evidence boundaries, and common misinterpretations.
- **Peer-reviewed HCI & 2024–2026 arXiv grounding:** FFitts Law for touch targets, visual search vs. Hick-Hyman in menus, reverse aesthetic-usability effects, primary Gestalt foundations, computational rationality, and interactive Peak-End studies.
- **Deceptive design (Dark Patterns) audit protocol:** commercial, WCAG/EAA accessibility-linked, and conversational LLM dark-pattern checks (Mathur et al. CSCW 2019, Gray et al. CHI 2024, Pellkvist et al. 2026, Shi et al. CHI 2026).
- **Human–AI & Agentic UI guidelines:** overreliance & verification cost-benefit (Amershi et al. CHI 2019, Buçinca et al. CSCW 2021, Vasconcelos et al. CSCW 2023), 12 human–agent interaction failure modes across autonomy checkpoints (Wang et al. 2026), conversational AI fatigue, and schema-bounded generative UI.
- **Inclusive, cognitive & mobile ergonomics:** W3C COGA guidance, WCAG 2.2 mobile/cognitive boundaries, touch target guidelines, thumb-zone evidence limits, and RTL / text-expansion resilience ([`references/inclusive-and-mobile-ux.md`](references/inclusive-and-mobile-ux.md)).
- **Cross-framework UI component best practices:** 8 component invariants and pattern matrix grounded in 14 verified official docs (W3C APG, GOV.UK, Apple HIG, React Aria, Base UI, Radix, DaisyUI, Shoelace, PrimeVue, Vuetify, Kobalte, GTK4/Libadwaita, Godot 4, Textual) ([`references/component-best-practices.md`](references/component-best-practices.md)).
- **UX research & experimentation protocols:** unbiased usability task scripts, formative test methods, standardized UX metrics (SEQ, UMUX-Lite, SUS, NASA-TLX), and A/B test guardrails ([`references/research-and-experiments.md`](references/research-and-experiments.md)).
- **Zero-dependency live DOM UX probe:** turns hit-target size (with WCAG 2.2 SC 2.5.8 inline exceptions), CSS Color 4 (`oklch()`/`oklab()`/`display-p3`) text contrast, Open Shadow DOM traversal, missing accessible labels, `320px` horizontal overflow, and unified `findings[]` from *Unverified* into *Measurement* ([`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js)).
- **OpenCV UI screenshot decomposer:** decomposes static screenshots and native frames (e.g., Dear ImGui, mobile captures) with PNG `pHYs` Retina auto-DPR, pixel-estimated WCAG local contrast (`lowContrastBlocks`), `--compare` before/after diffs, outer chrome, bordered containers, nesting depth, inner padding, content blocks, salience hotspots, cropped visual slices, and unified `findings[]` ([`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py)).
- **Composable UI-stack extensions (`/lawofux --extend <stack>`):** adapts audits and implementations across 8 bundled adapters (`shadcn`, `tailwind`, `bootstrap`, `mui`, `antd`, `swiftui`, `flutter`, `imgui`), comma-separated stacks, or any external installed UI skill while keeping `lawofux` accessibility and data-integrity invariants intact ([`extensions/README.md`](extensions/README.md)).
- **Evidence tagging, behavioral eval runner & CI validation:** separates *Observation*, *Measurement*, *Hypothesis*, and *Unverified* claims; ships worked before/after examples ([`examples/`](examples/checkout-audit.md)), 19 eval cases ([`evals/cases.json`](evals/cases.json)), a zero-dependency contract & live A/B eval runner ([`evals/run_evals.mjs`](evals/run_evals.mjs)), and CI validation ([`scripts/validate_skill.mjs`](scripts/validate_skill.mjs)).

## Repository Structure

```text
.
├── SKILL.md                                  # English core instructions, routing table, 30-law map & checklist
├── agents/
│   └── openai.yaml                           # Metadata for Codex / ChatGPT / OpenAI Agents
├── assets/
│   ├── icon.svg                              # Skill icon
│   └── social-preview.png                    # 1280x640 social preview card
├── docs/
│   ├── index.html                            # Interactive GitHub Pages Before/After showcase & live DOM probe
│   ├── before-after.html                     # Live interactive 18-case Before/After gallery (GitHub Pages)
│   └── before-after-gallery.md               # 18-case Before/After visual screenshot gallery (assets/gallery/)
├── examples/
│   ├── README.md                             # Index of worked audits & 28 cross-framework copy-paste components
│   ├── checkout-audit.md                     # End-to-end synthetic checkout audit, patch & acceptance criteria
│   ├── ai-assistant-audit.md                 # End-to-end synthetic AI agent workspace audit & checkpoint redesign
│   └── components/                           # 28 standalone UI components (CSS/HTMX/Shadow DOM, React, Vue/Svelte/Solid/Angular, Mobile, Desktop/Game/TUI)
├── evals/
│   ├── cases.json                            # Trigger, non-trigger, extension & epistemic red-line eval cases (19)
│   ├── run_evals.mjs                         # Zero-dependency contract (--mode contract) & live A/B (--mode live) eval runner
│   ├── benchmark-agy.md                      # Live Baseline vs. lawofux compliance A/B benchmark (agy / gemini-4-hydrogen-low)
│   ├── defect_fixtures.json                  # 7 seeded-defect UI fixtures (4 core + 3 hard; 42 ground-truth defects)
│   ├── blind_benchmark.mjs                   # Cross-family randomized blind-judge A/B runner (--matrix, --suite, --runs N)
│   ├── blind-benchmark-report.md             # 3-model Core+Hard blind-judge matrix (126 checks)
│   ├── blind-benchmark-hard-claude-n3.md     # Hard-suite N=3 variance report (claude-sonnet-5-5-low judged by Gemini)
│   ├── blind-benchmark-hard-gemini-n3.md     # Hard-suite N=3 variance report (gemini-4-neon-medium judged by Claude)
│   ├── dspy_agy_lm.py                        # Custom DSPy BaseLM wrapper backed by local agy CLI (zero API keys)
│   ├── optimize_skill_dspy.py                # DSPy GEPA reflective prompt optimizer with 3-way split & contract gates
│   ├── dspy_holdout_fixtures.json            # 3 unseen held-out UI fixtures (SwiftUI, Vue 3, AI DB migration; 18 defects)
│   └── dspy-optimization-report.md           # Unseen held-out blind A/B report (GEPA candidate 4/9 vs. 1/9, promoted)
├── extensions/
│   ├── README.md                             # /lawofux --extend <stack> contract, auto-detection & precedence rules
│   ├── _template.md                          # Minimal 4-section adapter template for new UI frameworks
│   ├── shadcn.md                             # shadcn/ui (Radix/Base UI + Tailwind) tokens, components & pitfalls
│   ├── tailwind.md                           # Bare Tailwind CSS v3/v4 tokens, focus-visible, oklch() & reflow pitfalls
│   ├── bootstrap.md                          # Bootstrap 5.3+ forms, modals, dark theme & contrast pitfalls
│   ├── mui.md                                # Material UI v6/v7 TextField, Alert, IconButton & palette pitfalls
│   ├── antd.md                               # Ant Design v5 Form, Modal, Table, ConfigProvider & message pitfalls
│   ├── swiftui.md                            # Apple SwiftUI 44pt HIG targets, Dynamic Type, VoiceOver & vision probe
│   ├── flutter.md                            # Flutter Material 3 / Cupertino 48dp targets, Semantics & TextScaler
│   └── imgui.md                              # Dear ImGui C++ native DPI, keyboard nav, Danger Zone & vision probe
├── scripts/
│   ├── dom_ux_probe.js                       # Zero-dependency UMD/Node DOM UX probe (oklch(), Shadow DOM, gradients, SC 2.5.8, findings[])
│   ├── dom_ux_probe.test.mjs                 # Node 22/24 built-in unit & VM tests (28/28 passing)
│   ├── ui_vision_probe.py                    # OpenCV + NumPy decomposer (pHYs auto-DPR, non-uniform bg honesty, --compare, findings[])
│   ├── test_ui_vision_probe.py               # Deterministic unittest suite for OpenCV visual decomposition (14/14 passing)
│   ├── sync_local_skill.mjs                  # Local installed skill mirror sync & relative-link parity checker (--check)
│   └── validate_skill.mjs                    # Frontmatter, links, anchors, icon, hygiene, eval & extension validator
├── .github/workflows/
│   ├── validate.yml                          # CI matrix (Node 22 & 24, Actions v7) running probe tests, validator & contract evals
│   └── pages.yml                             # Deploys docs/index.html + scripts/dom_ux_probe.js to GitHub Pages
└── references/
    ├── cognition-and-action.md               # 10 principles (Aesthetic-Usability → Hick's Law) + 2 articles
    ├── perception-and-mental-models.md       # 10 principles (Jakob's Law → Paradox of the Active User) + 3 articles
    ├── behavior-and-complexity.md            # 10 principles (Pareto Principle → Zeigarnik Effect) + 2 articles
    ├── interface-playbook.md                 # Product patterns (incl. AI/agentic UI), states, WCAG 2.2, INP & handoff
    ├── component-best-practices.md           # Cross-framework component invariants (14 verified official docs: W3C APG, GOV.UK, Apple HIG, React Aria, Base UI, Radix, DaisyUI, Shoelace, PrimeVue, Vuetify, Kobalte, GTK4/Libadwaita, Godot 4, Textual)
    ├── hci-research-and-ai-ux.md             # Modern HCI limits, dark patterns, Human–AI UX & LLM audit blind spots
    ├── inclusive-and-mobile-ux.md            # Cognitive/neurodivergent UX (COGA), mobile touch, thumb zones & i18n/RTL
    ├── research-and-experiments.md           # Usability task scripts, UX metrics & A/B experimentation guardrails
    └── sources-and-evidence.md               # Source index, primary studies, arXiv/HCI registry & evidence tiers
```

## Installation

### Using the Agent Skills CLI

```bash
npx skills add CycleChain/lawofux-skill
```

### Manual Installation

Clone the repository into your agent's skills directory as `lawofux`:

```bash
# Universal (.agents)
git clone https://github.com/CycleChain/lawofux-skill.git ~/.agents/skills/lawofux

# Antigravity
git clone https://github.com/CycleChain/lawofux-skill.git ~/.gemini/config/skills/lawofux

# Codex
git clone https://github.com/CycleChain/lawofux-skill.git ~/.codex/skills/lawofux

# Claude Code
git clone https://github.com/CycleChain/lawofux-skill.git ~/.claude/skills/lawofux
```

## Usage

Invoke the skill explicitly with `/lawofux` or `$lawofux`, or ask a UI/UX evaluation, design, or research question so the agent activates it automatically.

Example prompts:

- `/lawofux Audit this checkout flow for task completion, error recovery, dark patterns, and accessibility.`
- `/lawofux --extend shadcn,tailwind Redesign this destructive billing modal and inline form errors using our shadcn/ui components.`
- `/lawofux --extend mui Audit this MUI filter toolbar for size="small" icon traps, Snackbar-only errors, and text.secondary contrast.`
- `/lawofux --extend swiftui Review this iOS settings sheet for 44pt HIG targets, Dynamic Type reflow, and VoiceOver labels.`
- `/lawofux Review this AI assistant workflow for overreliance, provenance, stop/undo controls, and checkpoint design.`
- `/lawofux Bu kayıt formunu görev akışı, bilişsel yük ve erişilebilirlik açısından incele; öncelikli düzeltmeleri öner.`

### Stack Extensions (`--extend`)

Pass `--extend <stack>` (or comma-separated stacks like `shadcn,tailwind`, or any external installed UI skill) to pair `lawofux` UX invariants with idiomatic framework primitives. See the full contract, auto-detection table, and precedence rules in [`extensions/README.md`](extensions/README.md).

| Adapter | Target Stack | Platform Verification |
| --- | --- | --- |
| [`shadcn`](extensions/shadcn.md) | shadcn/ui (Radix/Base UI + Tailwind) | Web DOM (`dom_ux_probe.js`) |
| [`tailwind`](extensions/tailwind.md) | Bare Tailwind CSS v3/v4 | Web DOM (`dom_ux_probe.js`) |
| [`bootstrap`](extensions/bootstrap.md) | Bootstrap 5.3+ | Web DOM (`dom_ux_probe.js`) |
| [`mui`](extensions/mui.md) | Material UI v6/v7 (React) | Web DOM (`dom_ux_probe.js`) |
| [`antd`](extensions/antd.md) | Ant Design v5 (React) | Web DOM (`dom_ux_probe.js`) |
| [`swiftui`](extensions/swiftui.md) | Apple SwiftUI (iOS/iPadOS/macOS) | Native (`ui_vision_probe.py --dpr 2/3` + VoiceOver / Xcode Inspector) |
| [`flutter`](extensions/flutter.md) | Flutter Material 3 / Cupertino | Native (`ui_vision_probe.py --dpr 2/3` + `AccessibilityGuideline`) |
| [`imgui`](extensions/imgui.md) | Dear ImGui (C++/bindings) | Native (`ui_vision_probe.py` + native DPI/keyboard checks) |

### OpenCV Screenshot Decomposer (`scripts/ui_vision_probe.py`)

When auditing static screenshots or native desktop/mobile frames (where DOM probing is unavailable), run [`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py) (`opencv-python-headless` + `numpy`) for PNG `pHYs` Retina auto-DPR detection, chrome bands, bordered container nesting, inner padding, content blocks, pixel-estimated WCAG local contrast (`lowContrastBlocks`), `--compare` before/after diffs, salience hotspots, unified `findings[]`, an annotated overlay, and cropped regions:

```bash
python3 scripts/ui_vision_probe.py screenshot.png --out-dir /tmp/ux-vision --crop
python3 scripts/ui_vision_probe.py after.png --compare before.png
python3 -m unittest discover -s scripts -p "test_*.py" -v
```

### Live DOM UX Probe, Behavioral Evals & Validation

When auditing a live page in **Playwright**, **ego-browser**, or **Chrome/Firefox DevTools**, load [`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js) at desktop and `320px` viewports and call `window.runDomUxProbe()` to upgrade hit-target size (including SC 2.5.8 inline exceptions), CSS Color 4 (`oklch()`/`oklab()`/`display-p3`) text contrast, Open Shadow DOM trees, missing accessible labels, horizontal overflow, and unified `findings[]` from *Unverified* into *Measurement*:

```js
// Works as classic <script>, DevTools paste, Playwright, ego-browser, or Node 20/22 import
await page.setViewportSize({ width: 320, height: 568 });
await page.addScriptTag({ path: 'scripts/dom_ux_probe.js' });
const measurements = await page.evaluate(() => window.runDomUxProbe());
// Optional scoped root: window.runDomUxProbe(document, window, document.querySelector('#checkout'))
```

Run the zero-dependency unit tests, OpenCV probe tests, repository validator, and deterministic contract evals locally (plus optional real-LLM A/B benchmarks with `--mode live`):

```bash
node --test scripts/dom_ux_probe.test.mjs && python3 -m unittest scripts/test_ui_vision_probe.py && node scripts/validate_skill.mjs && node evals/run_evals.mjs --mode contract

# Optional real-LLM Baseline vs. lawofux A/B benchmark (local agy CLI without API key, or OPENAI/ANTHROPIC/GEMINI_API_KEY):
node evals/run_evals.mjs --mode live --provider agy --model gemini-4-hydrogen-low --out evals/benchmark-agy.md
OPENAI_API_KEY=... node evals/run_evals.mjs --mode live --provider openai
```

### Real-LLM A/B & Cross-Family Blind-Judge Benchmarks (2026-12-04)

All runs execute isolated single-turn Baseline (no skill) vs. `lawofux` via local `agy` CLI. Blind runs strip branding/script names, randomize X/Y order on every run, and use **cross-family judges** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric:

| Benchmark Suite | Scope | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) | Report |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Contract & Compliance A/B** | 18 cases (`gemini-4-hydrogen-low`) | `3/18` (17%) | **`18/18` (100%)** | — | — | — | [`benchmark-agy.md`](evals/benchmark-agy.md) |
| **3-Model Core + Hard Matrix (`N=1`)** | 3 models × 7 fixtures (`126` defects) | `118/126` (94%) | **`123/126` (98%)** | `113/126` (90%) | **`120/126` (95%)** | **`10`** / `3` / `8` | [`blind-benchmark-report.md`](evals/blind-benchmark-report.md) |
| **Hard Suite Variance (`N=3`, Claude)** | `claude-sonnet-5-5-low` × 3 hard (`54` defects) | `53/54` (98%) | `52/54` (96%) | `52/54` (96%) | `52/54` (96%) | **`5`** / `2` / `2` | [`blind-benchmark-hard-claude-n3.md`](evals/blind-benchmark-hard-claude-n3.md) |
| **Hard Suite Variance (`N=3`, Gemini)** | `gemini-4-neon-medium` × 3 hard (`54` defects) | `51/54` (94%) | **`53/54` (98%)** | `43/54` (80%) | **`50/54` (93%)** | **`5`** / `0` / `4` | [`blind-benchmark-hard-gemini-n3.md`](evals/blind-benchmark-hard-gemini-n3.md) |
| **Blind-Judge Grand Total** | **39 randomized pairs · 234 defect checks** | `222/234` (95%) | **`228/234` (97%)** | `208/234` (89%) | **`222/234` (95%)** | **`20/39`** vs. `5/39` (`14` ties) | — |

Reproduce locally: `node evals/blind_benchmark.mjs --matrix --suite all --out evals/blind-benchmark-report.md` (add `--suite hard --runs 3` for variance).

**Self-improving DSPy GEPA prompt loop (optional, local `agy` CLI):** [`evals/optimize_skill_dspy.py`](evals/optimize_skill_dspy.py) pairs [`AgyLM`](evals/dspy_agy_lm.py) (`dspy.BaseLM`) with `dspy.GEPA` on a strict 3-way split (`4` train / `3` val / `3` unseen held-out fixtures in [`evals/dspy_holdout_fixtures.json`](evals/dspy_holdout_fixtures.json)) and hard contract/anti-overfitting gates. The promoted GEPA candidate beat the prior `SKILL.md` **`4/9` vs. `1/9` (`4` ties, `54/54` recall, `47/54` vs. `46/54` quality)** on unseen SwiftUI, Vue 3, and AI migration fixtures ([`evals/dspy-optimization-report.md`](evals/dspy-optimization-report.md)).

## Before / After Visual Gallery (18 Live-Probed UI Cases)

See what `lawofux` catches and fixes across **18 real Before / After UI cases** spanning Dark Patterns, Forms & Recovery, AI & Agentic UI, Dashboards & Fitts, and Accessibility & Mobile (**`135` live `runDomUxProbe()` findings → `0`** across 11 WCAG 2.2 / W3C APG rules):

- **Browse all 18 visual screenshots in GitHub Markdown:** [`docs/before-after-gallery.md`](docs/before-after-gallery.md)
- **Interact live & re-run `dom_ux_probe.js` on GitHub Pages:** https://cyclechain.github.io/lawofux-skill/before-after.html

[![Checkout Drip Pricing & Fake Countdown Before vs After UI showing 7 measured DOM findings reduced to 0](assets/gallery/checkout-drip-pricing.png)](docs/before-after-gallery.md)

*Preview (`01 / 18`) — click the image for all [18 Before / After visual cases](docs/before-after-gallery.md) or try them live on [GitHub Pages](https://cyclechain.github.io/lawofux-skill/before-after.html).*

## Worked Audits & 28 Cross-Framework Components

Browse full verification notes in [examples/README.md](examples/README.md) or try them live at https://cyclechain.github.io/lawofux-skill/:

- [E-Commerce Checkout Audit](examples/checkout-audit.md) — synthetic checkout snippet with hidden recurring fee, looping fake timer, `18×18 px` close icon, form reset on error, and confirmshaming → full `lawofux` audit, diff patch, and acceptance criteria.
- [AI Operations Assistant Audit](examples/ai-assistant-audit.md) — synthetic billing agent with auto-execution, unverifiable fluent output, no stop/undo, and sycophantic follow-ups → checkpoint state redesign and optimal/sub-optimal verification plan.

| Category | Standalone Components (28) | Core UX Focus |
| --- | --- | --- |
| **Web — CSS, Hypermedia & Web Components (6)** | [HTML/CSS Form](examples/components/accessible-form-recovery.html), [Bootstrap 5 Billing](examples/components/bootstrap-billing-form.html), [Tailwind Command Palette](examples/components/tailwind-command-palette.html), [DaisyUI Modal](examples/components/daisyui-modal-confirm.html), [HTMX 422 Swap](examples/components/htmx-inline-error-swap.html), [Shoelace Shadow Dialog](examples/components/shoelace-lit-shadow-dialog.html) | Error-preserving HTTP 422 recovery, native `<dialog>` & Shadow DOM `sl-request-close`, chunked commands, `hx-indicator`, `≥ 44px` targets |
| **Web — React & Headless Primitives (7)** | [shadcn AI Checkpoint](examples/components/shadcn-ai-checkpoint.tsx), [MUI Filter Bar](examples/components/mui-data-filter-bar.tsx), [Base UI AlertDialog](examples/components/baseui-alert-dialog.tsx), [React Aria Form](examples/components/react-aria-accessible-form.tsx), [AntD Bulk Table](examples/components/antd-bulk-actions-table.tsx), [Chakra Drawer](examples/components/chakra-accessible-drawer.tsx), [Mantine Stepper](examples/components/mantine-wizard-stepper.tsx) | Agent checkpoints, bounded facets, APG AlertDialog & GOV.UK error summary, safe bulk confirm, dirty-state close guard, lossless wizard steps |
| **Web — Vue, Svelte, Solid & Angular (5)** | [Vue / Nuxt UI Settings](examples/components/vue-nuxtui-settings-form.vue), [PrimeVue ConfirmDialog](examples/components/primevue-confirm-dialog.vue), [Svelte 5 Checkout](examples/components/svelte-checkout-recovery.svelte), [Solid / Kobalte AlertDialog](examples/components/solid-kobalte-alert-dialog.tsx), [Angular 19+ Form](examples/components/angular-reactive-recovery-form.component.ts) | Reactive 422 retention + first-invalid focus, `defaultFocus: 'reject'` & typed wipe gate, Postel normalization + Undo, transparent `tabular-nums` billing |
| **Mobile — Native & Cross-Platform (4)** | [SwiftUI Sheet](examples/components/swiftui-mobile-action-sheet.swift), [Jetpack Compose Payment](examples/components/compose-payment-sheet.kt), [Flutter M3 Confirm](examples/components/flutter-checkout-confirm.dart), [React Native Cart](examples/components/react-native-accessible-cart.tsx) | FFitts `≥ 44pt`/`48dp` targets, Dynamic Type / `200%` font scale, biometric+password fallback, Flow + Undo |
| **Desktop, Game Engine & Terminal (6)** | [Dear ImGui (C++20)](examples/components/imgui-inspector-panel.cpp), [egui (Rust)](examples/components/egui-inspector-panel.rs), [Qt 6 / QML](examples/components/qt-qml-destructive-confirm.qml), [GTK4 / Libadwaita](examples/components/gtk4-adwaita-alert-dialog.py), [Godot 4 Menu](examples/components/godot-accessible-menu.gd), [Textual TUI Deploy](examples/components/textual-deploy-confirm.py) | DPI/text-scaled targets, `Adw.AlertDialog` safe cancel, explicit 4-way gamepad focus graph, `80×24` TUI `ModalScreen`, Undo snapshots & isolated Danger Zones |

## Contributing & Language Policy

- **100% English reference core:** `SKILL.md`, all 9 deep reference modules under `references/` (with clean ASCII heading anchors), `extensions/`, `agents/openai.yaml`, `scripts/`, `examples/`, `evals/`, `docs/`, and `README.md` are maintained in English for global contributors and token efficiency.
- **Automatic response language matching:** Ask in English, Turkish, or any other language and `lawofux` replies in your prompt language while preserving Laws of UX principle names in English for direct primary-source cross-referencing.
- **How to contribute:** Pull requests adding verified primary HCI citations, probe checks, stack adapters, worked examples, or eval cases are welcome.
- **Before opening a PR:** Verify every change locally with:

```bash
node --test scripts/dom_ux_probe.test.mjs && python3 -m unittest scripts/test_ui_vision_probe.py && node scripts/validate_skill.mjs && node evals/run_evals.mjs --mode contract
```

## Attribution & Source Scope

This skill references Jon Yablonski's [Laws of UX](https://lawsofux.com/) (reviewed November 15, 2026) along with primary academic papers, [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev INP](https://web.dev/articles/inp), and [IAB RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html).

- This project is **not** an official Laws of UX product or a translation of the book.
- Original site text, illustrations, and posters on `lawsofux.com` are published under **CC BY-NC-ND 4.0** and are **not** reproduced here.
- All audit workflows, decision tables, interface playbooks, probe scripts, examples, and acceptance criteria in this repository are original syntheses by [CycleChain](https://cyclechain.io).

## License

MIT License — see [LICENSE](LICENSE) for details.
