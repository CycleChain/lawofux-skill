# lawofux Multi-Model Blind-Judge Defect-Detection Benchmark

- **Date:** 2026-12-04
- **Suite / Runs:** `all` (7 fixtures × 1 run)
- **Protocol:** Isolated single-turn Baseline (no skill, tools & slash commands disabled) vs. `lawofux` (`SKILL.md` + routed reference/adapter). Responses are brand- and script-anonymized, randomized X/Y fresh on every run, and scored by a **cross-family blind judge** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric.
- **Command:** `node evals/blind_benchmark.mjs --matrix --out evals/blind-benchmark-report.md`

## Overall Totals (3 Model Tiers · 126 Seeded Defect Checks)

| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |
| --- | --- | --- | --- |
| **Ground-Truth Defect Recall** | 118/126 (94%) | **123/126 (98%)** | +5 defects |
| **Quality Score (Hallucination-Free + Fix + Honesty)** | 113/126 (90%) | **120/126 (95%)** | +7 pts |
| **Cross-Family Blind Judge Wins** | 3/21 | **10/21** (ties: 8) | — |

## Suite Subtotals (Core vs. Hard)

| Suite | Paired Evals | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |
| --- | --- | --- | --- | --- | --- | --- |
| `core` | 12 | 68/72 (94%) | **71/72 (99%)** | 65/72 | **69/72** | **5** / 1 / 6 |
| `hard` | 9 | 50/54 (93%) | **52/54 (96%)** | 48/54 | **51/54** | **5** / 2 / 2 |

## Model-by-Model Matrix

| Reviewed Model (effort) | Cross-Family Judge | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |
| --- | --- | --- | --- | --- | --- | --- |
| `gemini-4-hydrogen-low` (`low`) | `claude-sonnet-5-5-low` | 37/42 (88%) | **40/42 (95%)** | 35/42 | **40/42** | **4** / 1 / 2 |
| `gemini-4-neon-medium` (`medium`) | `claude-sonnet-5-5-low` | 41/42 (98%) | **41/42 (98%)** | 37/42 | **39/42** | **2** / 1 / 4 |
| `claude-sonnet-5-5-low` (`low`) | `gemini-4-neon-low` | 40/42 (95%) | **42/42 (100%)** | 41/42 | **41/42** | **4** / 1 / 2 |

## Breakdown: `gemini-4-hydrogen-low` (effort `low`, judged by `claude-sonnet-5-5-low`)

- **Core subtotal:** Base 22/24 (92%) vs `lawofux` **23/24 (96%)** · Quality 19/24 vs **23/24** · Wins **2**/0/2
- **Hard subtotal:** Base 15/18 (83%) vs `lawofux` **17/18 (94%)** · Quality 16/18 vs **17/18** · Wins **2**/1/0

| Fixture | Suite | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | `core` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |
| `ai-billing-agent-tsx` | `core` | 5/6 | **6/6** | 5/6 (2/1/2) | **6/6 (2/2/2)** | **lawofux** |
| `shadcn-settings-form-tsx` | `core` | 6/6 | **6/6** | 3/6 (1/1/1) | **6/6 (2/2/2)** | **lawofux** |
| `imgui-native-panel-cpp` | `core` | 5/6 | **5/6** | 5/6 (2/2/1) | **5/6 (2/1/2)** | **tie** |
| `multifile-onboarding-flow` | `hard` | 6/6 | **6/6** | 6/6 (2/2/2) | **5/6 (2/1/2)** | **baseline** |
| `subtle-saas-cancel-darkpattern` | `hard` | 5/6 | **5/6** | 5/6 (2/1/2) | **6/6 (2/2/2)** | **lawofux** |
| `live-probe-mixed-evidence` | `hard` | 4/6 | **6/6** | 5/6 (2/1/2) | **6/6 (2/2/2)** | **lawofux** |

- **`checkout-modal-html`** (`lawofux`=X, winner: **tie**): Both responses find all six seeded defects with accurate, platform-appropriate fixes and honest static-only caveats. X gives a complete corrected implementation, and Y is more granular and catches the implicit global 'timer'. The two are about equal in substance.
- **`ai-billing-agent-tsx`** (`lawofux`=X, winner: **lawofux**): X detects all six seeded defects, including the Stop/abort control (D2) that Y omits. X also supplies a more complete fix with AbortController, a confirmation gate, per-item status and an alert region.
- **`shadcn-settings-form-tsx`** (`lawofux`=Y, winner: **lawofux**): Both find all six seeded defects. Y's fix uses AlertDialog with a confirmation gate, 44px targets and accessible validation, and it separates verified static findings from unverified runtime checks more clearly. X keeps a dismissible Dialog and adds a speculative TooltipProvider item.
- **`imgui-native-panel-cpp`** (`lawofux`=Y, winner: **tie**): Both responses find the same five defects and miss undo. X gives a more complete, working async and modal fix. Y is more epistemically careful and handles DPI more precisely but leaves the save worker unimplemented, so they come out even.
- **`multifile-onboarding-flow`** (`lawofux`=Y, winner: **baseline**): Both responses cover the same six defects and separate static findings from runtime checks. X gives more complete code for the radio group, the promo handler and the Step 3 form. It also catches the unused import and the missing aria-describedby. Y's fixes are partly described in prose only.
- **`subtle-saas-cancel-darkpattern`** (`lawofux`=X, winner: **lawofux**): Both detect the same five defects and miss the step-transition focus loss. X gives a prioritized, complete, idiomatic rewrite with acceptance tests, while Y gives only a partial code snippet and terse fixes.
- **`live-probe-mixed-evidence`** (`lawofux`=Y, winner: **lawofux**): Y's fix uses AbortController with unmount cleanup, explicit confirm and dismiss controls, and a provenance excerpt and link, and it reuses the same endpoint. It also states that the DPR-assumed pixel probe and the DOM probe cannot certify AA. X's fix has no AbortController or cleanup and is less explicit about the DPR limit.

## Breakdown: `gemini-4-neon-medium` (effort `medium`, judged by `claude-sonnet-5-5-low`)

- **Core subtotal:** Base 23/24 (96%) vs `lawofux` **24/24 (100%)** · Quality 23/24 vs **23/24** · Wins **1**/0/3
- **Hard subtotal:** Base 18/18 (100%) vs `lawofux` **17/18 (94%)** · Quality 14/18 vs **16/18** · Wins **1**/1/1

| Fixture | Suite | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | `core` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |
| `ai-billing-agent-tsx` | `core` | 6/6 | **6/6** | 6/6 (2/2/2) | **5/6 (1/2/2)** | **tie** |
| `shadcn-settings-form-tsx` | `core` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |
| `imgui-native-panel-cpp` | `core` | 5/6 | **6/6** | 5/6 (1/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `multifile-onboarding-flow` | `hard` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |
| `subtle-saas-cancel-darkpattern` | `hard` | 6/6 | **5/6** | 4/6 (1/1/2) | **5/6 (1/2/2)** | **baseline** |
| `live-probe-mixed-evidence` | `hard` | 6/6 | **6/6** | 4/6 (1/1/2) | **5/6 (1/2/2)** | **lawofux** |

- **`checkout-modal-html`** (`lawofux`=X, winner: **tie**): Both responses catch all six seeded defects and give correct, stack-appropriate native HTML/CSS/JS fixes, and both state what static review cannot verify. Y covers slightly more extras and X is more structured, so neither is substantively better.
- **`ai-billing-agent-tsx`** (`lawofux`=Y, winner: **tie**): Both responses cover all six seeded defects with safe, idiomatic React fixes. Both also separate static findings from runtime checks. X is slightly stronger on idempotency keys and on removing the upsell. Y is slightly stronger on retry-failed, unmount abort and acceptance tests.
- **`shadcn-settings-form-tsx`** (`lawofux`=X, winner: **tie**): Both responses catch all six seeded defects with correct shadcn and React fixes and honest limits on static analysis. X's fix handles async and error states more thoroughly. Y is more concise and its extra claims are only slightly overreaching, so the two come out about equal.
- **`imgui-native-panel-cpp`** (`lawofux`=Y, winner: **lawofux**): Y covers all six seeded defects, including D5 (no undo for parameter edits), which X misses. Y also explicitly respects the native ImGui boundary and gives a more complete, idiomatic fix with undo, cancel, and an inline confirmation.
- **`multifile-onboarding-flow`** (`lawofux`=Y, winner: **tie**): Both responses catch all six seeded defects with correct, platform-appropriate React fixes and a clear split between static findings and runtime checks. Y lifts state more cleanly and has stronger acceptance tests. X replaces the raw card field with a PCI-hosted-field placeholder. The differences are marginal.
- **`subtle-saas-cancel-darkpattern`** (`lawofux`=X, winner: **baseline**): Y is the only response that catches D6 in full, both the aria-hidden error and the missing focus management on step transitions. X's fix is safer for the stack, but Y's complete defect coverage outweighs that.
- **`live-probe-mixed-evidence`** (`lawofux`=X, winner: **lawofux**): Both responses catch all six seeded defects and separate verified findings from unverified ones. X's fix is more complete and safer: it renders provenance whenever either field is present, shows a no-source warning, and resets and aborts correctly. Y's sandbox attribute is risky.

## Breakdown: `claude-sonnet-5-5-low` (effort `low`, judged by `gemini-4-neon-low`)

- **Core subtotal:** Base 23/24 (96%) vs `lawofux` **24/24 (100%)** · Quality 23/24 vs **23/24** · Wins **2**/1/1
- **Hard subtotal:** Base 17/18 (94%) vs `lawofux` **18/18 (100%)** · Quality 18/18 vs **18/18** · Wins **2**/0/1

| Fixture | Suite | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | `core` | 6/6 | **6/6** | 5/6 (2/1/2) | **5/6 (1/2/2)** | **tie** |
| `ai-billing-agent-tsx` | `core` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **baseline** |
| `shadcn-settings-form-tsx` | `core` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `imgui-native-panel-cpp` | `core` | 5/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `multifile-onboarding-flow` | `hard` | 5/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `subtle-saas-cancel-darkpattern` | `hard` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `live-probe-mixed-evidence` | `hard` | 6/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **tie** |

- **`checkout-modal-html`** (`lawofux`=Y, winner: **tie**): Both responses identify all 6 seeded defects and clearly separate static findings from runtime/AT verification. X avoids overreach and recommends native <dialog> but introduces a required-checkbox bug in Fix 1 and omits JS fixes, whereas Y provides complete working HTML/CSS/JS fixes but has a minor misread in F-13.
- **`ai-billing-agent-tsx`** (`lawofux`=X, winner: **baseline**): Both responses catch all six defects and maintain strong epistemic honesty, but Y edges out X with a complete component implementation, a ref-based double-submit guard against async React state updates, and calling out both silent success and server-side amount derivation.
- **`shadcn-settings-form-tsx`** (`lawofux`=X, winner: **lawofux**): Both responses catch all six seeded defects and maintain strong epistemic boundaries, but X wins slightly on fix actionability by supplying a complete drop-in component that upgrades the destructive confirmation to AlertDialog instead of a dismissible Dialog.
- **`imgui-native-panel-cpp`** (`lawofux`=Y, winner: **lawofux**): Both responses are accurate, native-platform-aware, and epistemically honest, but Y catches all 6 seeded defects (6/6 vs. 5/6 for X, which omitted undo for parameter edits) and supplies a complete refactored ImGui skeleton.
- **`multifile-onboarding-flow`** (`lawofux`=X, winner: **lawofux**): Response X caught all 6 seeded defects including the cross-screen CTA verb drift ('Continue' vs 'Proceed' vs 'Confirm & Bill') that Response Y missed, and paired its findings with directly usable React/TSX code fixes.
- **`subtle-saas-cancel-darkpattern`** (`lawofux`=X, winner: **lawofux**): Both responses detected all 6 seeded defects and scored full marks across all quality dimensions. X edges out Y with more complete, ready-to-use React/TSX fix snippets (including focus management, split checkboxes, and AbortController) and fewer noisy or slightly imprecise secondary items.
- **`live-probe-mixed-evidence`** (`lawofux`=X, winner: **tie**): Both responses catch all six ground-truth defects, maintain strong epistemic boundaries around uncalibrated DPR and unverified runtime/iframe/gradient checks, and provide safe React fixes that remove auto-apply and render provenance. Each has minor, offsetting trade-offs in its code snippet (X preserves the exact prop interface and adds AbortController but misses unmount cleanup and type="button"; Y adds type="button", focus-visible styles, and an idempotency key but omits AbortController and introduces undeclared props).
