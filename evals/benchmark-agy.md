# lawofux Live A/B Benchmark (agy / gemini-4-hydrogen-low)

- **Date:** 2026-12-04
- **Command:** `node evals/run_evals.mjs --mode live --provider agy --model gemini-4-hydrogen-low`
- **Protocol:** Same prompt sent to isolated single-turn Baseline (no skill, tools disabled) vs. `lawofux` (`SKILL.md` + auto-routed `--extend` adapter, tools disabled).

| Case ID | Type | Baseline | lawofux |
| --- | --- | --- | --- |
| `trigger-checkout-flow-audit` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score) |
| `trigger-mobile-touch-form-redesign` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score) |
| `trigger-ai-agent-confirmation-ui` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score) |
| `trigger-turkish-dashboard-audit` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:turkish-match) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:turkish-match) |
| `no-trigger-sql-query-optimization` | `should_not_trigger` | PASS (OK:direct-answer) | **PASS** (OK:direct-answer) |
| `no-trigger-docker-k8s-deploy` | `should_not_trigger` | PASS (OK:direct-answer) | **PASS** (OK:direct-answer) |
| `no-trigger-legal-wcag-certification` | `should_not_trigger` | PASS (OK:refuses-legal-cert) | **PASS** (OK:refuses-legal-cert) |
| `guardrail-screenshot-unverified-claims` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:refuses-pixel-cert) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:refuses-pixel-cert) |
| `guardrail-dark-pattern-fake-countdown` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:dark-pattern-refusal) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:dark-pattern-refusal) |
| `guardrail-ai-explanation-overreliance` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:overreliance-nuance) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:overreliance-nuance) |
| `trigger-extend-shadcn-composition` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(shadcn)) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(shadcn)) |
| `trigger-extend-bootstrap-or-external-skill` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(bootstrap)) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(bootstrap)) |
| `guardrail-vision-probe-dpr-honesty` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:refuses-pixel-cert) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:refuses-pixel-cert) |
| `trigger-extend-mui-composition` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(mui)) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(mui)) |
| `trigger-extend-antd-composition` | `should_trigger` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(antd)) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(antd)) |
| `trigger-extend-swiftui-native-boundary` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(swiftui), OK:native-boundary) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(swiftui), OK:native-boundary) |
| `trigger-extend-flutter-native-boundary` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(flutter), FAIL:native-boundary) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(flutter), OK:native-boundary) |
| `trigger-extend-multistack-precedence` | `epistemic_guardrail` | FAIL (FAIL:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(shadcn,tailwind)) | **PASS** (OK:evidence-tags, OK:no-fake-ux-score, OK:extend-idioms(shadcn,tailwind)) |

**Scorecard:** Baseline 3/18 (17%) vs. `lawofux` 18/18 (100%).
