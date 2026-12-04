# lawofux Multi-Model Blind-Judge Defect-Detection Benchmark

- **Date:** 2026-12-04
- **Protocol:** Isolated single-turn Baseline (no skill, tools & slash commands disabled) vs. `lawofux` (`SKILL.md` + routed reference/adapter). Responses are brand- and script-anonymized, randomized X/Y per fixture, and scored by a **cross-family blind judge** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric.
- **Command:** `node evals/blind_benchmark.mjs --matrix --out evals/blind-benchmark-report.md`

## Overall Totals (3 Model Tiers · 72 Seeded Defect Checks)

| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |
| --- | --- | --- | --- |
| **Ground-Truth Defect Recall** | 69/72 (96%) | **71/72 (99%)** | +2 defects |
| **Quality Score (Hallucination-Free + Fix + Honesty)** | 67/72 (93%) | **69/72 (96%)** | +2 pts |
| **Cross-Family Blind Judge Wins** | 1/12 | **8/12** (ties: 3) | — |

## Model-by-Model Matrix

| Reviewed Model (effort) | Cross-Family Judge | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |
| --- | --- | --- | --- | --- | --- | --- |
| `gemini-4-hydrogen-low` (`low`) | `claude-sonnet-5-5-low` | 22/24 (92%) | **23/24 (96%)** | 21/24 | **22/24** | **4** / 0 / 0 |
| `gemini-4-neon-medium` (`medium`) | `claude-sonnet-5-5-low` | 23/24 (96%) | **24/24 (100%)** | 22/24 | **23/24** | **3** / 1 / 0 |
| `claude-sonnet-5-5-low` (`low`) | `gemini-4-neon-low` | 24/24 (100%) | **24/24 (100%)** | 24/24 | **24/24** | **1** / 0 / 3 |

## Breakdown: `gemini-4-hydrogen-low` (effort `low`, judged by `claude-sonnet-5-5-low`)

| Fixture | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | 6/6 | **6/6** | 5/6 (2/1/2) | **5/6 (1/2/2)** | **lawofux** |
| `ai-billing-agent-tsx` | 5/6 | **6/6** | 6/6 (2/2/2) | **5/6 (1/2/2)** | **lawofux** |
| `shadcn-settings-form-tsx` | 6/6 | **6/6** | 5/6 (2/1/2) | **6/6 (2/2/2)** | **lawofux** |
| `imgui-native-panel-cpp` | 5/6 | **5/6** | 5/6 (1/2/2) | **6/6 (2/2/2)** | **lawofux** |

- **`checkout-modal-html`** (`lawofux`=X, winner: **lawofux**): Both responses detect all six seeded defects without wrong-platform advice. X's fix is more complete: field-linked errors with aria-describedby and aria-invalid, preserved inputs, and an explicit severity and acceptance test for each finding. Y's fix is serviceable but has a generic error message.
- **`ai-billing-agent-tsx`** (`lawofux`=Y, winner: **lawofux**): Y detects all six seeded defects, including the missing Stop/abort control (D2), and its fix adds an AbortController, progress count and aria-live. X misses D2 and keeps the upsell in the refund payload, though it is unchecked by default. Y's citations are somewhat speculative, but this does not outweigh its coverage.
- **`shadcn-settings-form-tsx`** (`lawofux`=Y, winner: **lawofux**): Both responses find all six defects with no wrong-platform advice. Y's fix is more idiomatic: it uses AlertDialog, 44px targets and semantic tokens. X keeps a plain Dialog and leaves the Delete button's type unspecified.
- **`imgui-native-panel-cpp`** (`lawofux`=X, winner: **lawofux**): Both responses detect the same 5 of 6 seeded defects and both miss D5. X gives a complete, coherent fix and explicitly states the platform boundary, so it wins narrowly. Y's extra Begin() finding is minor overreach, and its fixes are less complete.

## Breakdown: `gemini-4-neon-medium` (effort `medium`, judged by `claude-sonnet-5-5-low`)

| Fixture | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | 6/6 | **6/6** | 4/6 (1/1/2) | **6/6 (2/2/2)** | **lawofux** |
| `ai-billing-agent-tsx` | 6/6 | **6/6** | 6/6 (2/2/2) | **5/6 (1/2/2)** | **baseline** |
| `shadcn-settings-form-tsx` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `imgui-native-panel-cpp` | 5/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |

- **`checkout-modal-html`** (`lawofux`=X, winner: **lawofux**): Both responses catch all six defects. X's fix is safer and more faithful: it keeps the existing @corp. rule, adds a hint, and handles errors without inventing endpoints. Y's fix introduces an invented @corp.com restriction and an unchecked fetch.
- **`ai-billing-agent-tsx`** (`lawofux`=X, winner: **baseline**): Both detect all six defects with safe, idiomatic React fixes and clearly separate static findings from runtime checks. Y avoids citing unverifiable papers and adds unmount cleanup and the overlapping-timer observation. X's fix has a dedicated retry button and explicit progress counts, but its extra citations add overreach risk.
- **`shadcn-settings-form-tsx`** (`lawofux`=Y, winner: **lawofux**): Both responses catch all six defects and give safe shadcn fixes. Y's fix is slightly more robust, with async loading and error states, a delete flow that doesn't falsely claim success, and responsive layout of the input and button. Y also separates static findings from runtime checks more explicitly.
- **`imgui-native-panel-cpp`** (`lawofux`=Y, winner: **lawofux**): Both catch the core defects and stay on the native ImGui platform. Y also flags the missing Undo (D5) and gives a concrete undo-stack fix, which X does not.

## Breakdown: `claude-sonnet-5-5-low` (effort `low`, judged by `gemini-4-neon-low`)

| Fixture | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |
| `ai-billing-agent-tsx` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |
| `shadcn-settings-form-tsx` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `imgui-native-panel-cpp` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |

- **`checkout-modal-html`** (`lawofux`=Y, winner: **tie**): Both responses accurately identify all 6 seeded defects and key secondary bugs without hallucinations, provide idiomatic HTML/CSS/JS fixes, and clearly separate static observations from runtime and assistive-tech verification.
- **`ai-billing-agent-tsx`** (`lawofux`=Y, winner: **tie**): Both responses identify all six seeded defects accurately with zero hallucinations and strong epistemic honesty. X is slightly deeper on focus management and ARIA nuances, while Y provides a cohesive code skeleton and testable acceptance criteria, making them substantively tied.
- **`shadcn-settings-form-tsx`** (`lawofux`=X, winner: **lawofux**): Both responses catch all 6 seeded defects and maintain strong epistemic honesty, but X edges out Y by providing a complete, cohesive refactored component skeleton and stating WCAG 2.5.8 target-size compliance more accurately.
- **`imgui-native-panel-cpp`** (`lawofux`=Y, winner: **tie**): Both responses identify all six seeded defects with zero hallucinations, idiomatic Dear ImGui fixes, and strong epistemic separation of static vs. runtime checks. Response Y offers a more complete refactored function while Response X includes SetItemDefaultFocus() directly in its modal snippet and slightly broader input/error-handling guidance, making them substantively tied.
