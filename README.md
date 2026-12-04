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

`lawofux` is an open-source Agent Skill with a crisp English core (`SKILL.md`, `scripts/`, `examples/`, `evals/`) that automatically matches the user's response language (e.g., English or Turkish) while keeping Laws of UX principle names in English for direct source cross-referencing. It guides AI agents through task-based UX audits, design decisions, trade-off resolution, accessibility checks, live DOM measurements, and observable acceptance criteria without turning heuristics into dogma.

---

## What It Covers

- **All 30 Laws of UX principles & 8 companion articles:** indexed with primary research, evidence boundaries, and common misinterpretations.
- **Peer-reviewed HCI & 2024–2026 arXiv grounding:** FFitts Law for touch targets, visual search vs. Hick-Hyman in menus, reverse aesthetic-usability effects, primary Gestalt foundations, computational rationality, and interactive Peak-End studies.
- **Deceptive design (Dark Patterns) audit protocol:** commercial, WCAG/EAA accessibility-linked, and conversational LLM dark-pattern checks (Mathur et al. CSCW 2019, Gray et al. CHI 2024, Pellkvist et al. 2026, Shi et al. CHI 2026).
- **Human–AI & Agentic UI guidelines:** overreliance & verification cost-benefit (Amershi et al. CHI 2019, Buçinca et al. CSCW 2021, Vasconcelos et al. CSCW 2023), 12 human–agent interaction failure modes across autonomy checkpoints (Wang et al. 2026), conversational AI fatigue, and schema-bounded generative UI.
- **Inclusive, cognitive & mobile ergonomics:** W3C COGA guidance, WCAG 2.2 mobile/cognitive boundaries, touch target guidelines, thumb-zone evidence limits, and RTL / text-expansion resilience ([`references/inclusive-and-mobile-ux.md`](references/inclusive-and-mobile-ux.md)).
- **UX research & experimentation protocols:** unbiased usability task scripts, formative test methods, standardized UX metrics (SEQ, UMUX-Lite, SUS, NASA-TLX), and A/B test guardrails ([`references/research-and-experiments.md`](references/research-and-experiments.md)).
- **Zero-dependency live DOM UX probe:** turns hit-target size, text contrast, missing accessible labels, and `320px` horizontal overflow from *Unverified* into *Measurement* ([`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js)).
- **OpenCV UI screenshot decomposer:** decomposes static screenshots and native frames (e.g., Dear ImGui, mobile captures) into outer chrome, bordered containers, nesting depth, inner padding, content blocks, salience hotspots, and cropped visual slices ([`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py)).
- **Composable UI-stack extensions (`/lawofux --extend <stack>`):** adapts audits and implementations to `shadcn`, `bootstrap`, `imgui`, or any external installed UI skill while keeping `lawofux` accessibility and data-integrity invariants intact ([`extensions/README.md`](extensions/README.md)).
- **Evidence tagging, worked examples & automated validation:** separates *Observation*, *Measurement*, *Hypothesis*, and *Unverified* claims; ships worked before/after examples ([`examples/`](examples/checkout-audit.md)), eval cases ([`evals/cases.json`](evals/cases.json)), and CI validation ([`scripts/validate_skill.mjs`](scripts/validate_skill.mjs)).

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
│   └── index.html                            # Interactive GitHub Pages Before/After showcase & live DOM probe
├── examples/
│   ├── README.md                             # Index of worked audits & cross-language copy-paste components
│   ├── checkout-audit.md                     # End-to-end synthetic checkout audit, patch & acceptance criteria
│   ├── ai-assistant-audit.md                 # End-to-end synthetic AI agent workspace audit & checkpoint redesign
│   └── components/
│       ├── accessible-form-recovery.html     # Standalone HTML/CSS/JS error-preserving accessible form
│       ├── shadcn-ai-checkpoint.tsx          # React/Tailwind shadcn-style 4-state AI agent checkpoint
│       ├── imgui-inspector-panel.cpp         # C++20 Dear ImGui DPI-scaled inspector with Undo & Danger Zone
│       └── swiftui-mobile-action-sheet.swift # SwiftUI 44pt FFitts/HIG thumb-zone action sheet
├── evals/
│   └── cases.json                            # Trigger, non-trigger, extension & epistemic red-line eval cases (13)
├── extensions/
│   ├── README.md                             # /lawofux --extend <stack> contract, auto-detection & precedence rules
│   ├── _template.md                          # Minimal 4-section adapter template for new UI frameworks
│   ├── shadcn.md                             # shadcn/ui (Radix/Base UI + Tailwind) tokens, components & pitfalls
│   ├── bootstrap.md                          # Bootstrap 5.3+ forms, modals, dark theme & contrast pitfalls
│   └── imgui.md                              # Dear ImGui C++ native DPI, keyboard nav, Danger Zone & vision probe
├── scripts/
│   ├── dom_ux_probe.js                       # Zero-dependency dual-mode UMD/Node DOM UX measurement probe
│   ├── dom_ux_probe.test.mjs                 # Node 20/22 built-in unit & VM tests (16/16 passing)
│   ├── ui_vision_probe.py                    # OpenCV + NumPy screenshot chrome/border/content/salience decomposer
│   ├── test_ui_vision_probe.py               # Deterministic unittest suite for OpenCV visual decomposition
│   └── validate_skill.mjs                    # Frontmatter, links, anchors, icon, hygiene, eval & extension validator
├── .github/workflows/
│   ├── validate.yml                          # CI matrix (Node 20 & 22) running probe tests & skill validator
│   └── pages.yml                             # Deploys docs/index.html + scripts/dom_ux_probe.js to GitHub Pages
└── references/
    ├── cognition-and-action.md               # 10 principles (Aesthetic-Usability → Hick's Law) + 2 articles
    ├── perception-and-mental-models.md       # 10 principles (Jakob's Law → Paradox of the Active User) + 3 articles
    ├── behavior-and-complexity.md            # 10 principles (Pareto Principle → Zeigarnik Effect) + 2 articles
    ├── interface-playbook.md                 # Product patterns (incl. AI/agentic UI), states, WCAG 2.2, INP & handoff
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
- `/lawofux --extend shadcn Redesign this destructive billing modal and inline form errors using our shadcn/ui components.`
- `/lawofux --extend bootstrap Audit this Bootstrap 5 signup form for floating-label truncation, contrast, and toast errors.`
- `/lawofux Review this AI assistant workflow for overreliance, provenance, stop/undo controls, and checkpoint design.`
- `/lawofux Bu kayıt formunu görev akışı, bilişsel yük ve erişilebilirlik açısından incele; öncelikli düzeltmeleri öner.`

### OpenCV Screenshot Decomposer (`scripts/ui_vision_probe.py`)

When auditing static screenshots or native desktop/mobile frames (where DOM probing is unavailable), run [`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py) (`opencv-python-headless` + `numpy`) to extract chrome bands, bordered container nesting, inner padding, content blocks, salience hotspots, an annotated overlay, and cropped regions:

```bash
python3 scripts/ui_vision_probe.py screenshot.png --dpr 2.0 --out-dir /tmp/ux-vision --crop
python3 -m unittest discover -s scripts -p "test_*.py" -v
```

### Live DOM UX Probe & Validation

When auditing a live page in **Playwright**, **ego-browser**, or **Chrome/Firefox DevTools**, load [`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js) at desktop and `320px` viewports and call `window.runDomUxProbe()` to upgrade hit-target size, text contrast, missing accessible labels, and horizontal overflow from *Unverified* into *Measurement*:

```js
// Works as classic <script>, DevTools paste, Playwright, ego-browser, or Node 20/22 import
await page.setViewportSize({ width: 320, height: 568 });
await page.addScriptTag({ path: 'scripts/dom_ux_probe.js' });
const measurements = await page.evaluate(() => window.runDomUxProbe());
// Optional scoped root: window.runDomUxProbe(document, window, document.querySelector('#checkout'))
```

Run the zero-dependency unit tests and repository validation suite locally (Node 20 & 22):

```bash
node --test scripts/dom_ux_probe.test.mjs
node scripts/validate_skill.mjs
```

## Worked Audits & Cross-Language Components

Browse all examples in [examples/README.md](examples/README.md) or try them live at https://cyclechain.github.io/lawofux-skill/:

- [E-Commerce Checkout Audit](examples/checkout-audit.md) — synthetic checkout snippet with hidden recurring fee, looping fake timer, `18×18 px` close icon, form reset on error, and confirmshaming → full `lawofux` audit, diff patch, and acceptance criteria.
- [AI Operations Assistant Audit](examples/ai-assistant-audit.md) — synthetic billing agent with auto-execution, unverifiable fluent output, no stop/undo, and sycophantic follow-ups → checkpoint state redesign and optimal/sub-optimal verification plan.
- [HTML/CSS Accessible Form Recovery](examples/components/accessible-form-recovery.html) — standalone HTML/CSS/JS form preserving valid inputs on server errors (`0` measured probe failures at 1280px and 320px).
- [React / shadcn AI Checkpoint](examples/components/shadcn-ai-checkpoint.tsx) — copy-paste 4-state Agentic UI (`scoping → checkpoint → executing → done`) with provenance badges, cognitive forcing, Stop, and Undo.
- [Dear ImGui C++20 Inspector](examples/components/imgui-inspector-panel.cpp) — native tool/engine inspector applying DPI-scaled Fitts targets, Undo snapshot, non-blocking honest status, and isolated Danger Zone.
- [SwiftUI Mobile Action Sheet](examples/components/swiftui-mobile-action-sheet.swift) — FFitts + Apple HIG `>= 44×44 pt` targets, bottom thumb-zone CTA, neutral cancel, and Dynamic Type / VoiceOver labels.

## Contributing & Language Policy

- **English core:** `SKILL.md`, `references/hci-research-and-ai-ux.md`, `agents/openai.yaml`, `scripts/`, `examples/`, `evals/`, `docs/`, and `README.md` are maintained in English so global contributors and coding agents can read, audit, and extend the skill directly.
- **Turkish reference modules:** The remaining 7 deep reference guides under `references/` are currently authored in Turkish (preserving English Laws of UX principle names) and can be applied in any response language.
- **How to contribute:** Pull requests adding verified primary HCI citations, DOM probe checks, worked examples, eval cases, or English translations of `references/*.md` are welcome.
- **Before opening a PR:** Verify every change locally with:

```bash
node --test scripts/dom_ux_probe.test.mjs && node scripts/validate_skill.mjs
```

## Attribution & Source Scope

This skill references Jon Yablonski's [Laws of UX](https://lawsofux.com/) (reviewed November 15, 2026) along with primary academic papers, [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev INP](https://web.dev/articles/inp), and [IAB RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html).

- This project is **not** an official Laws of UX product or a translation of the book.
- Original site text, illustrations, and posters on `lawsofux.com` are published under **CC BY-NC-ND 4.0** and are **not** reproduced here.
- All audit workflows, decision tables, interface playbooks, probe scripts, examples, and acceptance criteria in this repository are original syntheses by [CycleChain](https://cyclechain.io).

## License

MIT License — see [LICENSE](LICENSE) for details.
