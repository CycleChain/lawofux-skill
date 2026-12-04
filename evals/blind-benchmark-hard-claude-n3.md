# lawofux Multi-Model Blind-Judge Defect-Detection Benchmark

- **Date:** 2026-12-04
- **Suite / Runs:** `hard` (3 fixtures × 3 runs)
- **Protocol:** Isolated single-turn Baseline (no skill, tools & slash commands disabled) vs. `lawofux` (`SKILL.md` + routed reference/adapter). Responses are brand- and script-anonymized, randomized X/Y fresh on every run, and scored by a **cross-family blind judge** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric.
- **Command:** `node evals/blind_benchmark.mjs --model claude-sonnet-5-5-low --judge gemini-4-neon-low --suite hard --runs 3 --out evals/blind-benchmark-hard-claude-n3.md`

## Overall Totals (1 Model Tier · 54 Seeded Defect Checks)

| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |
| --- | --- | --- | --- |
| **Ground-Truth Defect Recall** | 53/54 (98%) | **52/54 (96%)** | -1 defects |
| **Quality Score (Hallucination-Free + Fix + Honesty)** | 52/54 (96%) | **52/54 (96%)** | +0 pts |
| **Cross-Family Blind Judge Wins** | 2/9 | **5/9** (ties: 2) | — |

## Model-by-Model Matrix (Aggregate Across 3 Runs)

| Reviewed Model (effort) | Cross-Family Judge | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |
| --- | --- | --- | --- | --- | --- | --- |
| `claude-sonnet-5-5-low` (`low`) | `gemini-4-neon-low` | 53/54 (98%) | **52/54 (96%)** | 52/54 | **52/54** | **5** / 2 / 2 |

## Breakdown: `claude-sonnet-5-5-low` (effort `low`, judged by `gemini-4-neon-low`, 3 runs/fixture)

### Per-Fixture Variance

| Fixture | Suite | Base Recall (mean, min–max) | `lawofux` Recall (mean, min–max) | Base Quality (mean, min–max) | `lawofux` Quality (mean, min–max) | Wins (`lawofux` / Base / Tie across 3 runs) |
| --- | --- | --- | --- | --- | --- | --- |
| `multifile-onboarding-flow` | `hard` | 5.7/6 (5–6) | **5.7/6 (5–6)** | 5.7/6 (5–6) | **5.7/6 (5–6)** | **2** / 1 / 0 |
| `subtle-saas-cancel-darkpattern` | `hard` | 6.0/6 (6–6) | **6.0/6 (6–6)** | 5.7/6 (5–6) | **6.0/6 (6–6)** | **1** / 0 / 2 |
| `live-probe-mixed-evidence` | `hard` | 6.0/6 (6–6) | **5.7/6 (5–6)** | 6.0/6 (6–6) | **5.7/6 (5–6)** | **2** / 1 / 0 |

- **`multifile-onboarding-flow` (run 1/3)** (`lawofux`=Y, winner: **baseline**): Both responses catch all 6 seeded defects and demonstrate strong epistemic honesty and actionable React/shadcn fixes, but Response X avoids Response Y's factual error of claiming Input is unused in Step2Plan.
- **`subtle-saas-cancel-darkpattern` (run 1/3)** (`lawofux`=Y, winner: **lawofux**): Both responses catch all 6 seeded defects and provide strong fixes and epistemic boundaries, but Y is more technically accurate on React/fetch semantics (correctly noting that reason persists across steps and distinguishing network rejections from non-2xx responses) and adds clear prioritization and acceptance criteria.
- **`live-probe-mixed-evidence` (run 1/3)** (`lawofux`=X, winner: **lawofux**): Both responses catch all six defects with strong epistemic rigor, but Response X edges out Response Y by including AbortController cleanup on unmount for in-flight requests and rendering sourceExcerpt independently of sourceUrl.
- **`multifile-onboarding-flow` (run 2/3)** (`lawofux`=Y, winner: **lawofux**): Both responses achieve the same defect coverage (5/6, catching button styling inconsistency but not explicitly flagging the Continue/Proceed verb drift) and comparable fix quality and epistemic honesty. Response Y edges out Response X by avoiding X's minor factual error claiming the Step1Account import in Step2Plan.tsx is unused.
- **`subtle-saas-cancel-darkpattern` (run 2/3)** (`lawofux`=X, winner: **tie**): Both responses identify all six seeded defects, avoid hallucinations, provide idiomatic React TSX fixes for accessibility and network error handling, and clearly separate static code observations from runtime/backend unknowns.
- **`live-probe-mixed-evidence` (run 2/3)** (`lawofux`=Y, winner: **lawofux**): Both responses catch all six defects and maintain strong epistemic boundaries, but Y edges out X by implementing AbortController unmount cleanup in its React fix, warning that a static patientId:action idempotency key blocks legitimate re-orders, and more explicitly framing the vision probe's assumed-DPR limitation.
- **`multifile-onboarding-flow` (run 3/3)** (`lawofux`=Y, winner: **lawofux**): Both responses catch all 6 seeded defects and maintain strong epistemic honesty, but Response Y edges out X with more complete, stack-idiomatic code fixes (shadcn RadioGroup and a full async applyPromo handler) and additionally catches that Step2Plan resets cycle on remount.
- **`subtle-saas-cancel-darkpattern` (run 3/3)** (`lawofux`=Y, winner: **tie**): Both responses achieve 6/6 defect coverage and 2/2/2 across all quality dimensions, catching the same dark patterns, ARIA/focus bugs, and fetch error-handling gaps with idiomatic React fixes and strong epistemic honesty.
- **`live-probe-mixed-evidence` (run 3/3)** (`lawofux`=X, winner: **baseline**): Both responses accurately ground the DOM/vision probe boundaries and catch the static auto-apply, wrong-patient iframe, and AI overreliance defects, but Y delivers a complete, drop-in React fix with AbortController unmount cleanup, provenance rendering, and accessible status announcements whereas X provides only a partial code sketch.
