# Laws of UX Agent Skill (`lawofux`)

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-5b5bd6?style=flat-square)](SKILL.md)
[![Laws Covered](https://img.shields.io/badge/Laws%20of%20UX-30%20principles-2ea44f?style=flat-square)](references/sources-and-evidence.md)

- [🇹🇷 Türkçe (Turkish)](README_TR.md)

> **Evidence-grounded UI/UX design, audit, and validation skill for AI coding agents — covering all 30 Laws of UX principles.**

`lawofux` is an open-source Agent Skill written in Turkish (with English principle names preserved for direct source cross-referencing, and output language automatically matched to the user's prompt). It guides AI agents through task-based UX audits, design decisions, trade-off resolution, accessibility checks, and observable acceptance criteria without turning UX heuristics into dogma.

---

## What It Covers

- **All 30 Laws of UX principles** and **8 companion articles**, indexed with primary research, evidence boundaries, and common misinterpretations.
- **Peer-reviewed HCI & 2024–2026 arXiv grounding:** covers FFitts Law for touch targets, visual search vs. Hick-Hyman in menus, reverse aesthetic-usability effects, primary Gestalt foundations, computational rationality, and interactive Peak-End studies.
- **Deceptive design (Dark Patterns) audit protocol:** checks commercial, WCAG/accessibility-linked, and conversational LLM dark patterns (Mathur et al. CSCW 2019, Gray et al. CHI 2024, Pellkvist et al. 2026, Shi et al. CHI 2026).
- **Human–AI & Agentic UI guidelines:** addresses overreliance & verification cost-benefit (Amershi et al. CHI 2019, Buçinca et al. CSCW 2021, Vasconcelos et al. CSCW 2023), 12 human-agent interaction failure modes across autonomy checkpoints (Wang et al. 2026), conversational AI fatigue, and schema-bounded generative UI.
- **Evidence tagging & LLM audit self-awareness:** separates *Observation*, *Measurement*, *Hypothesis*, and *Unverified* claims, and explicitly guards against known multimodal LLM UX audit blind spots (cross-screen flows, domain conventions, runtime dynamics).
- **Structured audit workflow & playbook:** task flow mapping → principle selection (3–5 focused or 30-principle deep audit) → mechanism-based recommendations → trade-off resolution → separate severity/scope/confidence/cost prioritization (`S0–S4`), plus WCAG 2.2, INP, and developer handoff criteria.
- **Progressive context loading:** `SKILL.md` loads reference modules on demand so agent context stays lean.

## Repository Structure

```text
.
├── SKILL.md                                  # Core skill instructions, decision map, workflow & quality checklist
├── agents/
│   └── openai.yaml                           # Metadata for Codex / ChatGPT / OpenAI Agents
├── assets/
│   └── icon.svg                              # Skill icon
└── references/
    ├── cognition-and-action.md               # 10 principles (Aesthetic-Usability → Hick's Law) + 2 articles
    ├── perception-and-mental-models.md       # 10 principles (Jakob's Law → Paradox of the Active User) + 3 articles
    ├── behavior-and-complexity.md            # 10 principles (Pareto Principle → Zeigarnik Effect) + 2 articles
    ├── interface-playbook.md                 # Product patterns (incl. AI/agentic UI), states, WCAG 2.2, INP & handoff
    ├── hci-research-and-ai-ux.md             # Modern HCI law limits, dark patterns protocol, Human-AI UX & LLM audit blind spots
    └── sources-and-evidence.md               # Source index, primary studies, arXiv/HCI registry, evidence tiers & update rules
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

Invoke the skill explicitly with `/lawofux` or `$lawofux`, or ask a UI/UX evaluation or design question so the agent activates it automatically.

Example prompts:

- `/lawofux Audit this checkout flow for task completion, error recovery, and accessibility.`
- `/lawofux Compare these two dashboard layouts and explain trade-offs with concrete acceptance criteria.`
- `/lawofux Bu kayıt formunu görev akışı, bilişsel yük ve erişilebilirlik açısından incele; öncelikli düzeltmeleri öner.`

> **Note:** Internal skill instructions and reference documents are authored in Turkish, while all principle names stay in English and the skill instructs the agent to match the user's response language.

## Attribution & Source Scope

This skill references Jon Yablonski's [Laws of UX](https://lawsofux.com/) (reviewed November 15, 2026) along with primary academic papers, [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev INP](https://web.dev/articles/inp), and [IAB RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html).

- This project is **not** an official Laws of UX product or a translation of the book.
- Original site text, illustrations, and posters on `lawsofux.com` are published under **CC BY-NC-ND 4.0** and are **not** reproduced here.
- All audit workflows, decision tables, interface playbooks, evidence classifications, and acceptance criteria in this repository are original syntheses by [CycleChain](https://cyclechain.io).

## License

MIT License — see [LICENSE](LICENSE) for details.
