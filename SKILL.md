---
name: lawofux
description: >-
  Apply all 30 Laws of UX principles, peer-reviewed HCI/arXiv research,
  dark-pattern audits, AI/agentic UI guardrails, cognitive/mobile accessibility,
  UX research protocols, live DOM probing (scripts/dom_ux_probe.js), OpenCV
  screenshot decomposition (scripts/ui_vision_probe.py), and composable UI stack
  extensions (/lawofux --extend shadcn|tailwind|bootstrap|mui|antd|swiftui|flutter|imgui|<skill>) to UI/UX design,
  audits, redesigns, forms, navigation, dashboards, checkout, and assistant
  workflows. Responds in the user's language (e.g., English or Turkish) with
  evidence tags, trade-off resolution, prioritization, and observable acceptance
  criteria. Do not use for purely backend work without a user-facing interaction
  or for a standalone accessibility compliance claim.
---

# Design and Audit with Laws of UX

Make the user's task clearer, more accessible, and more trustworthy. Use Laws of UX principles to surface usability risks and design hypotheses—never as a substitute for real user behavior. **Match the user's response language** (e.g., reply in Turkish for Turkish prompts, English for English prompts), while keeping Laws of UX principle names in English for direct source cross-referencing. All 9 reference modules under `references/` are authored in English for global contributors and token efficiency; read and apply them in whatever language the user speaks.

## 1. Sources and Reference Routing

Primary source: Jon Yablonski, [Laws of UX](https://lawsofux.com/) (reviewed **November 15, 2026**; 30 English directory principles, 8 articles, Info and Book overview pages). Do not assume the full book or every outbound link was read.

This skill's workflow, audit prompts, product patterns, and acceptance criteria are original syntheses. Separate brief source descriptions from your recommendations. Never reproduce source prose, illustrations, or posters (`CC BY-NC-ND 4.0`). Preserve attribution and verification boundaries in [sources-and-evidence.md](references/sources-and-evidence.md).

Load only the modules needed for the task—do not pull every reference on every request:

| Need | Open |
| --- | --- |
| Choices, cognitive load, targeting, speed, focus, progress | [Cognition and action: 10 principles + 2 articles](references/cognition-and-action.md) |
| Grouping, habits, learning, memory, onboarding | [Perception and mental models: 10 principles + 3 articles](references/perception-and-mental-models.md) |
| Attention, completion, complexity, resilience | [Behavior and complexity: 10 principles + 2 articles](references/behavior-and-complexity.md) |
| Forms, search, checkout, dashboards, content, launchers, AI UI; WCAG 2.2 & INP | [Interface playbook](references/interface-playbook.md) |
| Cross-framework UI component best practices (W3C APG, GOV.UK, Apple HIG, headless, desktop, game, TUI) | [Component best practices](references/component-best-practices.md) |
| Modern HCI limits (FFitts, visual search), dark patterns, AI/agent UX, LLM blind spots | [HCI research, dark patterns & AI/agent UX](references/hci-research-and-ai-ux.md) |
| Cognitive/neurodivergent accessibility, mobile thumb zones, safe areas, RTL/i18n | [Inclusive and mobile UX](references/inclusive-and-mobile-ux.md) |
| Usability testing, research protocols, A/B experiments, validity & sample limits | [Research and experiments](references/research-and-experiments.md) |
| Primary citation verification or disputed claims only (load on demand for token efficiency) | [Sources and evidence](references/sources-and-evidence.md) |
| Live webpage or browser DOM inspection (hit targets + SC 2.5.8 inline exceptions, CSS Color 4 `oklch`/`oklab`/`display-p3` contrast, Open Shadow DOM, labels, 320px overflow, `findings[]`) | Run [dom_ux_probe.js](scripts/dom_ux_probe.js) to upgrade *Unverified* checks into *Measurement* |
| Static screenshot / captured frame decomposition (PNG `pHYs` Retina auto-DPR, chrome, borders, padding, `lowContrastBlocks`, `--compare`, `findings[]`, crops) | Run [ui_vision_probe.py](scripts/ui_vision_probe.py) (`cv2` + `numpy`) for pixel-level layout geometry |
| Composing with a UI framework or external skill (`/lawofux --extend shadcn\|tailwind\|bootstrap\|mui\|antd\|swiftui\|flutter\|imgui\|<skill>`) | [Extensions & composition contract](extensions/README.md) ([shadcn](extensions/shadcn.md), [tailwind](extensions/tailwind.md), [bootstrap](extensions/bootstrap.md), [mui](extensions/mui.md), [antd](extensions/antd.md), [swiftui](extensions/swiftui.md), [flutter](extensions/flutter.md), [imgui](extensions/imgui.md)) |
| Worked audits & 28 cross-framework UI components (HTML/CSS, Bootstrap, Tailwind, DaisyUI, HTMX, Shoelace, React [shadcn/MUI/Base UI/React Aria/AntD/Chakra/Mantine], Vue/PrimeVue, Svelte, Solid/Kobalte, Angular, SwiftUI, Compose, Flutter, React Native, Dear ImGui, Rust egui, Qt/QML, GTK4/Libadwaita, Godot 4, Textual TUI) | [Examples catalog](examples/README.md) |

Worked output references: [checkout audit example](examples/checkout-audit.md) and [AI assistant audit example](examples/ai-assistant-audit.md).

## 2. Set Evidence Boundaries First

1. **Classify the input:** live product, source code, prototype, screenshot, or concept only.
2. **Define the task:** who, in what context, doing what job, to reach what outcome? Separate novice vs. expert users when relevant.
3. **Extract constraints:** device/input mode, language, accessibility needs, data density, existing design system, and technical/business constraints.
4. **Inspect real evidence:** use screens/flows, error logs, support tickets, user research, or analytics only when actually supplied. Never fabricate missing data.
5. **Handle missing context:** state reasonable assumptions without blocking useful work. Ask focused questions only when missing facts would fundamentally change the design.

Keyboard tab order, true hit-target area, screen-reader behavior, network latency, and conversion rates cannot be verified from a screenshot. Mark them **Unverified**; never treat visual pixel estimates as implementation values or claim untested code works live. When auditing a live page or browser DOM, execute [`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js) (supports CSS Color 4 `oklch`/`oklab`/`display-p3`, Open Shadow DOM, WCAG 2.2 SC 2.5.8 inline exceptions, and unified `findings[]`) to turn hit-target size, text contrast, missing accessible labels, and 320px horizontal overflow from **Unverified** into **Measurement**. When auditing a static screenshot or native app frame (e.g., Dear ImGui, mobile capture), run [`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py) (`--dpr` with PNG `pHYs` Retina auto-DPR, `--compare`, `--out-dir`, `--crop`) to mechanically decompose outer chrome, bordered containers, nesting depth, padding, content blocks, pixel-estimated local contrast (`lowContrastBlocks`), salience hotspots, small-widget pixel candidates, and unified `findings[]`—keeping uncalibrated DPR, CSS hit-area expansion, ARIA semantics, and keyboard order marked **Unverified**. Multimodal LLM/VLM audits are strong on single-screen layout issues but carry blind spots on cross-screen flow consistency, component conventions, user control, and click-triggered runtime behavior; verify live flows interactively when possible, otherwise state scope limits explicitly (see [LLM audit blind spots](references/hci-research-and-ai-ux.md#blind-spots-of-llm-assisted-ux-auditing)).

Tag every major finding with one evidence label (localize labels to the user's language, e.g., Turkish: `Gözlem / Ölçüm / Hipotez / Doğrulanamadı`):

- **Observation:** visible UI, read code, logged error, or direct user quote.
- **Measurement:** test or probe result with explicit method, condition, and viewport/sample.
- **Hypothesis:** principle-derived expected effect not yet empirically tested.
- **Unverified:** behavior not observable from current inputs or missing data.

## 3. Inspect Through the Task

### 3.1 Map the flow
Write out `entry → understand/locate → decide → act → feedback → outcome/recovery`. Identify what users must see, recall, choose, and do at each step; cut unnecessary work while keeping required context visible. Cover the happy path and relevant exceptions: first use, empty state, long text, loading, partial success, validation error, network failure, permission limits, cancel, back, and resume. Omit states irrelevant to the product.

### 3.2 Select relevant principles
For a focused task, pick the **3–5** most explanatory principles (a working focus cap, not a UX law). For a deep audit, assess all 30 principles and tag each **relevant / supporting / not applicable / insufficient data**. Never invent artificial issues just to cite a principle.

### 3.3 Explain the mechanism
Ground every recommendation in this chain:
**Observation → user impact → mechanism/principle → proposed change → trade-off → verification.**
Never emit bare verdicts like "violates Hick's Law." Explain which comparison or step breaks and how the proposed change alters user effort.

### 3.4 Design or implement (and `--extend` composition)
When the user asks to build or fix UI, deliver concrete design or code matching their stack and design system—not just an audit memo. When the user invokes `/lawofux --extend <stack>` (e.g., `shadcn`, `tailwind`, `bootstrap`, `mui`, `antd`, `swiftui`, `flutter`, `imgui`, comma-separated stacks, or an external installed UI skill) or when repo signals detect a stack, follow the handshake in [extensions/README.md](extensions/README.md): `lawofux` owns task flow, UX evidence, dark-pattern rejection, prioritization, and acceptance criteria; the adapter or external skill owns idiomatic component primitives and tokens. Accessibility, data integrity, and user control (`lawofux` invariants) never yield to visual defaults, while framework idioms and existing tokens beat generic raw HTML/CSS rewrites. When asked for review only, report findings without modifying code. Specify copy, states, layout relationships, interactions, and acceptance criteria. Prefer the smallest coherent root-cause fix over an unsolicited visual overhaul.

### 3.5 Verify
Re-evaluate the change on the target task. Proportionate to risk, verify keyboard/touch input, error recovery, narrow viewports (e.g., 320px), long copy, and slow connections. Never trade away task success, user control, or accessibility for aesthetics or raw click-through gains. Report executed checks separately from recommended tests.

## 4. Thirty-Principle Decision Map

Quick-routing index only. Read the detailed reference card before citing a principle where nuance or boundary conditions apply.

| Principle | Design question | First intervention / boundary |
| --- | --- | --- |
| Aesthetic-Usability Effect | Am I confusing visual appeal with task success? | Improve visual order; measure completion and errors separately. |
| Choice Overload | Why is comparing options hard? | Provide relevant filters, clear diffs, and trade-offs; do not blindly cut options. |
| Chunking | Which pieces belong to one meaningful step? | Group with clear headings; do not treat pagination as an automatic fix. |
| Cognitive Bias | What evidence could refute our assumption? | Seek counter-examples and varied contexts; never diagnose bias onto users. |
| Cognitive Load | What is the user forced to recall or decode? | Show needed facts at the decision point; do not hide essential complexity. |
| Doherty Threshold | Are action receipt and completion unmistakable? | Give fast, accurate feedback; do not treat 400 ms as a universal SLA or INP cap. |
| Fitts's Law | Is reaching and hitting the right target hard? | Expand real hit targets and spacing; do not trust visual icon bounds. |
| Flow | Where is focused work interrupted? | Preserve context and progress; never strip critical safety confirmations for flow. |
| Goal-Gradient Effect | Is remaining work clear and honest? | Show real progress and concrete remaining steps; never fake progress. |
| Hick's Law | Where do decision ambiguity and scanning stall? | Label, group, and stage options; do not equate search with recall-based menus. |
| Jakob's Law | Which existing user habits help here? | Keep established conventions; deviate only for evidence-backed user gain. |
| Law of Common Region | Does this container signal a real relationship? | Enclose related items; do not box unrelated data into one card. |
| Law of Proximity | Does whitespace encode the right pairing? | Preserve label/field and row/action pairing on narrow screens too. |
| Law of Prägnanz | Is the form clear, or must users decode shapes? | Use explicit structure and labels; never chase minimalism as an end. |
| Law of Similarity | Do identical-looking controls behave identically? | Align appearance with meaning; never rely on color alone. |
| Law of Uniform Connectedness | Does a line/link represent a true relationship? | Show link direction and meaning; expose the relationship in text/semantics. |
| Mental Model | What does the user expect this action to do? | Design around user language and expectations, not internal system architecture. |
| Miller's Law | What is loaded into memory across screens? | Favor recognition and meaningful grouping; never enforce a 7±2 menu quota. |
| Occam's Razor | Can we meet the need with fewer assumptions? | Remove unnecessary mechanisms; preserve needed guidance and functionality. |
| Paradox of the Active User | Can someone progress without reading docs first? | Support learning-by-doing, inline help, and re-findable guidance. |
| Pareto Principle | Which tasks drive most value or failures? | Prioritize with real data; never treat 80/20 as a measured ratio. |
| Parkinson's Law | Where do needless steps or delays accumulate? | Cut workflow friction; never inject artificial countdown pressure. |
| Peak-End Rule | Are critical moments and endings trustworthy? | Strengthen error recovery and completion clarity; do not neglect middle steps. |
| Postel's Law | What harmless input variance can we normalize? | Accept flexible formats safely; never silently alter ambiguous intent. |
| Selective Attention | Where is task-critical info missed? | Place cues next to the relevant action; do not highlight everything at once. |
| Serial Position Effect | Does ordering fit the task or rely on recall? | Preserve task logic; keep critical items reachable beyond first/last slots. |
| Tesler's Law | Who carries irreducible complexity? | Shift safe automation to the system while preserving user control. |
| Von Restorff Effect | Which single distinction actually matters? | Highlight meaningful priority; over-highlighting destroys distinctiveness. |
| Working Memory | What context must the user juggle mentally? | Keep comparisons and drafts visible; never assume a fixed capacity number. |
| Zeigarnik Effect | Is resuming after interruption effortless? | Provide drafts and clear resume points; do not promise universal recall lift. |

## 5. Resolve Tensions

Protect task completion, accessibility, data integrity, and user control first; then balance speed, learnability, density, and visual character for the context. When principles conflict, present two viable options with selection rationale.

| Tension | Resolution path |
| --- | --- |
| Hick / Tesler | Confirm whether an option is necessary before cutting it; keep advanced controls reachable where needed. |
| Fitts / dense dashboard | Provide adequate hit targets and spacing without scattering essential comparisons across extra screens. |
| Jakob / novelty | Keep familiar behavior on critical tasks; make novel patterns discoverable, reversible, and test-validated. |
| Aesthetic / accessibility | Express brand alongside contrast, legibility, visible focus, and explicit labels. |
| Progressive disclosure / Working Memory | Keep summaries and prior choices visible at the next step; preserve input when navigating back. |
| Flow / critical confirmation | Use undo for low-risk actions; use clear, proportionate confirmation gates for irreversible effects. |
| Goal-Gradient / honesty | Tie progress indicators to real state; never show fake percentages for unknown durations. |
| Postel / data integrity | Accept flexible formatting; validate semantics, permissions, and business rules explicitly. |
| AI fluency / overreliance | Pair fluent AI output with low-cost verifiable provenance; add proportionate checkpoints on high-stakes actions. |
| Conversion pressure / user autonomy | Reject fake urgency, hidden fees, obstructed exit, and sycophantic AI steering; offer honest comparisons and symmetric opt-out. |

## 6. Prioritize

Keep severity, scope, evidence confidence, and implementation cost separate. Never multiply them into a fake single "UX score."

| Severity | User impact | Default order |
| --- | --- | --- |
| S4 — Blocker | Core task cannot complete, data is lost, or a user group is locked out of an essential task. | Fix first. |
| S3 — Serious | Frequent/clear errors, major delay, or hard recovery. | Next priority. |
| S2 — Moderate | Recurring but surmountable friction or ambiguity. | Schedule by impact and cost. |
| S1 — Minor | Consistency or visual polish issue not blocking the task. | Batch opportunistically. |
| S0 — Info | No verified defect; positive finding or research opportunity. | Do not pad defect counts. |

**Scope:** affected task, segment, and frequency ("unknown" if no data). **Confidence:** high/medium/low with rationale. **Cost:** project-relative small/medium/large (explicitly marked as estimate). Never present a serious but low-confidence claim as a confirmed defect—propose verification first. This scale is a working convention of this skill, not a Laws of UX standard. Never downgrade an accessibility barrier solely because the affected user segment is small.

## 7. Make Outputs Actionable

Scale length to the request and report in this order:

1. **Bottom line:** highest-impact user problem and recommended direction.
2. **Scope & evidence:** reviewed screens/code/tasks, environment, assumptions, and *Unverified* items.
3. **Priority findings:** concrete fixes using the finding schema below.
4. **Design or implementation:** requested wireframe, flow, copy, component states, or code patch.
5. **Verification:** checks already run, open uncertainties, and recommended tests/metrics.
6. **Sources:** public primary URLs and standards actually used. Keep internal `references/` paths as working docs—cite primary public sources in user-facing deliverables.

| Field | Content |
| --- | --- |
| ID & location | `F-01`, screen/component/flow step |
| Evidence | `Observation / Measurement / Hypothesis / Unverified` + file/screen/probe reference |
| User impact | Which task breaks or slows down and how |
| Principle | Top 1–3 explanatory principles + mechanism |
| Priority | Severity, scope, confidence, and cost listed separately |
| Change | Concrete layout, copy, state, or behavior fix |
| Trade-off | What shifts in exchange for the gain |
| Acceptance & test | Observable pass condition, verification method, and required environment |

Never leave acceptance criteria vague ("make it more intuitive"). Example: "When submission fails, all entered values persist; the error links to its field; a keyboard-only user can fix and resubmit." If no baseline target exists, do not invent target percentages or durations—specify the baseline measurement and goal-setting step.

## 8. Final Quality Checklist

- Is every recommendation tied to a real user task and visible/measured evidence?
- Are source principle summaries kept distinct from original design hypotheses?
- Are desktop/mobile, novice/expert, and inclusive/cognitive user differences accounted for?
- Were essential options, labels, and context preserved during simplification?
- Were keyboard, focus, touch target, contrast, and screen-reader checks covered—using `scripts/dom_ux_probe.js` on live DOM when available, or explicitly marked **Unverified**?
- Are loading, error, cancel, undo, and confirmation states specified where needed?
- Dark-pattern guard: are fake urgency/progress, hidden fees, obstructed exit, and sycophantic/manipulative AI steering absent (or flagged and fixed)?
- AI/agentic guard: are provenance, stop/takeover, undo/checkpoints, and overreliance verification costs addressed?
- Are quantitative claims backed by real measurements or primary sources?
- Are *Unverified* boundaries and scope limits stated honestly?
- After editing, did you re-verify the target task before closing?
