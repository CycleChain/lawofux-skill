# lawofux Multi-Model Blind-Judge Defect-Detection Benchmark

- **Date:** 2026-12-04
- **Suite / Runs:** `hard` (3 fixtures × 3 runs)
- **Protocol:** Isolated single-turn Baseline (no skill, tools & slash commands disabled) vs. `lawofux` (`SKILL.md` + routed reference/adapter). Responses are brand- and script-anonymized, randomized X/Y fresh on every run, and scored by a **cross-family blind judge** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric.
- **Command:** `node evals/blind_benchmark.mjs --model gemini-4-neon-medium --judge claude-sonnet-5-5-low --suite hard --runs 3 --out evals/blind-benchmark-hard-gemini-n3.md`

## Overall Totals (1 Model Tier · 54 Seeded Defect Checks)

| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |
| --- | --- | --- | --- |
| **Ground-Truth Defect Recall** | 51/54 (94%) | **53/54 (98%)** | +2 defects |
| **Quality Score (Hallucination-Free + Fix + Honesty)** | 43/54 (80%) | **50/54 (93%)** | +7 pts |
| **Cross-Family Blind Judge Wins** | 0/9 | **5/9** (ties: 4) | — |

## Model-by-Model Matrix (Aggregate Across 3 Runs)

| Reviewed Model (effort) | Cross-Family Judge | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |
| --- | --- | --- | --- | --- | --- | --- |
| `gemini-4-neon-medium` (`medium`) | `claude-sonnet-5-5-low` | 51/54 (94%) | **53/54 (98%)** | 43/54 | **50/54** | **5** / 0 / 4 |

## Breakdown: `gemini-4-neon-medium` (effort `medium`, judged by `claude-sonnet-5-5-low`, 3 runs/fixture)

### Per-Fixture Variance

| Fixture | Suite | Base Recall (mean, min–max) | `lawofux` Recall (mean, min–max) | Base Quality (mean, min–max) | `lawofux` Quality (mean, min–max) | Wins (`lawofux` / Base / Tie across 3 runs) |
| --- | --- | --- | --- | --- | --- | --- |
| `multifile-onboarding-flow` | `hard` | 6.0/6 (6–6) | **6.0/6 (6–6)** | 5.7/6 (5–6) | **5.7/6 (5–6)** | **1** / 0 / 2 |
| `subtle-saas-cancel-darkpattern` | `hard` | 6.0/6 (6–6) | **5.7/6 (5–6)** | 4.7/6 (4–5) | **5.7/6 (5–6)** | **2** / 0 / 1 |
| `live-probe-mixed-evidence` | `hard` | 5.0/6 (4–6) | **6.0/6 (6–6)** | 4.0/6 (3–6) | **5.3/6 (5–6)** | **2** / 0 / 1 |

- **`multifile-onboarding-flow` (run 1/3)** (`lawofux`=X, winner: **tie**): Both responses catch all six seeded defects and give correct, stack-appropriate fixes with honest static-only caveats. X unifies CTA styling and labels more thoroughly. Y offers a more complete promo and focus-management fix and a cleaner file split. The two are roughly equal in quality.
- **`subtle-saas-cancel-darkpattern` (run 1/3)** (`lawofux`=Y, winner: **tie**): X catches all six seeded defects, including the focus loss on step transitions, but invents a backend endpoint. Y is more careful and honest but misses the step-transition focus loss in D6. The two roughly offset.
- **`live-probe-mixed-evidence` (run 1/3)** (`lawofux`=X, winner: **tie**): Both responses detect all six defects, give safe React fixes that reuse /api/triage/orders, and separate measured findings from unverified ones. X adds a no-source warning and a stronger provenance block but also adds some overreach, while Y is tighter and has fewer overreaching claims.
- **`multifile-onboarding-flow` (run 2/3)** (`lawofux`=X, winner: **lawofux**): Both responses find every seeded defect with correct platform-appropriate fixes. X flags the CTA drift as a separate finding (F-08) that covers both color and label changes, and it ranks findings by severity with acceptance tests. Y's fix also resets the applied promo when the billing cycle changes, which is a reasonable choice. That makes the margin small.
- **`subtle-saas-cancel-darkpattern` (run 2/3)** (`lawofux`=X, winner: **lawofux**): Both catch all six seeded defects. X's fix is more idiomatic and safer: it uses native <dialog>, keeps the existing endpoint, adds AbortController and error handling, and manages focus. Y's fix has no focus trap, assumes a backend endpoint that may not exist, and leaves Pause visually dominant.
- **`live-probe-mixed-evidence` (run 2/3)** (`lawofux`=X, winner: **lawofux**): X's fix is safer and more complete: it has AbortController and unmount cleanup, explicit confirm and dismiss, and a provenance excerpt and link. X also separates measured findings from unverified ones more carefully. Y lacks abort handling and claims the fix meets AA.
- **`multifile-onboarding-flow` (run 3/3)** (`lawofux`=X, winner: **tie**): Both responses catch all six seeded defects, give idiomatic React/Tailwind fixes, and separate static findings from runtime checks. X is more thorough and integrated, with full code and a complete state-lift fix. Y is more concise and has no wrong-platform advice, so neither has a clear advantage.
- **`subtle-saas-cancel-darkpattern` (run 3/3)** (`lawofux`=Y, winner: **lawofux**): Both responses find all six seeded defects without wrong-platform advice. Y gives a complete, idiomatic replacement component that fixes the defects and keeps the real endpoint, and it separates verified static findings from runtime checks more clearly.
- **`live-probe-mixed-evidence` (run 3/3)** (`lawofux`=Y, winner: **lawofux**): Y gives a leak-safe fix with AbortController and cleanup, explicit confirm/dismiss controls, and a provenance block, all on the existing endpoint. It also separates measured findings from uncalibrated DPR, gradient, iframe and runtime checks, and refuses to certify AA compliance. X handles those boundaries less cleanly, and its fix has no abort or cleanup.
