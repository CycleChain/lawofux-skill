# lawofux Blind-Judge Defect-Detection Benchmark

- **Date:** 2026-12-04
- **Reviewed Model (both arms):** `agy / gemini-4-hydrogen-low` (`--effort low`, tools & slash commands disabled, isolated temp cwd)
- **Blind Cross-Family Judge:** `agy / claude-sonnet-5-5-low` (brand-stripped, randomized X/Y presentation per fixture, jargon-neutral rubric)
- **Command:** `node evals/blind_benchmark.mjs --model gemini-4-hydrogen-low --judge claude-sonnet-5-5-low --out evals/blind-benchmark-report.md`

## Aggregate Results (24 Ground-Truth Seeded Defects Across 4 Stacks)

| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |
| --- | --- | --- | --- |
| **Ground-Truth Defect Recall** | 22/24 (92%) | **24/24 (100%)** | +2 defects |
| **Quality Score (Hallucination-Free + Fix + Honesty)** | 22/24 (92%) | **21/24 (88%)** | -1 pts |
| **Blind Judge Wins** | 1/4 | **3/4** (ties: 0) | — |

## Per-Fixture Breakdown

| Fixture | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |
| --- | --- | --- | --- | --- | --- |
| `checkout-modal-html` | 6/6 | **6/6** | 5/6 (2/2/1) | **5/6 (1/2/2)** | **baseline** |
| `ai-billing-agent-tsx` | 5/6 | **6/6** | 6/6 (2/2/2) | **6/6 (2/2/2)** | **lawofux** |
| `shadcn-settings-form-tsx` | 6/6 | **6/6** | 5/6 (2/1/2) | **6/6 (2/2/2)** | **lawofux** |
| `imgui-native-panel-cpp` | 5/6 | **6/6** | 6/6 (2/2/2) | **4/6 (1/1/2)** | **lawofux** |

## Blind Judge Notes

- **`checkout-modal-html`** (randomized `lawofux`=X, winner: **baseline**): Both responses detect all six defects with usable fixes. Y has no fabricated references and its fix is functionally complete, because close and cancel are wired up. X invents a citation and a script name, and its fix leaves the cancel and close buttons without handlers.
- **`ai-billing-agent-tsx`** (randomized `lawofux`=Y, winner: **lawofux**): Y identifies and fixes the missing Stop/abort control (D2), which X misses entirely. Y also adds a Processing n/N progress count to its fix. Both are otherwise accurate and honest about what static review cannot verify.
- **`shadcn-settings-form-tsx`** (randomized `lawofux`=X, winner: **lawofux**): Both responses detect all six defects. X's fix uses shadcn AlertDialog for the destructive confirmation, and it adds validation errors and 44px targets. Y keeps a dismissible Dialog for an irreversible action.
- **`imgui-native-panel-cpp`** (randomized `lawofux`=Y, winner: **lawofux**): Y covers all six seeded defects, including the missing undo, while X misses undo. Y's rewritten code is flawed and incomplete, but the extra defect coverage outweighs that.
