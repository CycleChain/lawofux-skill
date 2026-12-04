#!/usr/bin/env python3
"""DSPy GEPA reflective prompt optimizer for lawofux SKILL.md using local `agy` CLI.

Protocol (strict anti-overfitting & contract-preservation design):
1. Locks SKILL.md YAML frontmatter, Section 1 (routing/citations), Section 4 (30-law table),
   and Sections 5-8; evolves ONLY the operational protocol (Sections 2 & 3) via `dspy.GEPA`.
2. Uses strict 3-way data hygiene:
   - Train (4 fixtures from defect_fixtures.json): GEPA reflects on cross-family judge feedback.
   - Val (3 fixtures from defect_fixtures.json): GEPA selects Pareto-optimal candidates.
   - Unseen Held-Out Test (3 fixtures from dspy_holdout_fixtures.json): NEVER seen by GEPA;
     evaluated afterward in a randomized cross-family blind A/B showdown (Current vs Candidate).
3. Enforces a hard contract + anti-overfitting lexical guard on every candidate (score 0.0 on
   any invariant loss, fixture-name leakage, or token bloat) and NEVER overwrites SKILL.md
   automatically — writes `evals/dspy-candidate-SKILL.md` and `evals/dspy-optimization-report.md`.

Usage:
  python3 evals/optimize_skill_dspy.py [--max-metric-calls 18] [--student gemini-4-hydrogen-low] [--judge claude-sonnet-5-5-low] [--dry-run]
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
from datetime import date
from pathlib import Path
from typing import Any

import dspy

EVALS_DIR = Path(__file__).resolve().parent
ROOT = EVALS_DIR.parent
if str(EVALS_DIR) not in sys.path:
    sys.path.insert(0, str(EVALS_DIR))

from dspy_agy_lm import AgyLM  # noqa: E402

SEC2_MARKER = "## 2. Set Evidence Boundaries First"
SEC4_MARKER = "## 4. Thirty-Principle Decision Map"

TRAIN_IDS = [
    "checkout-modal-html",
    "ai-billing-agent-tsx",
    "multifile-onboarding-flow",
    "subtle-saas-cancel-darkpattern",
]
VAL_IDS = [
    "shadcn-settings-form-tsx",
    "imgui-native-panel-cpp",
    "live-probe-mixed-evidence",
]

# Required substrings inside Sections 2-3 verified by scripts/validate_skill.mjs & evals/run_evals.mjs
REQUIRED_SEC23_FRAGMENTS = [
    "## 2.",
    "## 3.",
    "Mark them **Unverified**",
    "screenshot",
    "uncalibrated DPR",
    "scripts/dom_ux_probe.js",
    "scripts/ui_vision_probe.py",
    "(extensions/README.md)",
    "(references/hci-research-and-ai-ux.md#blind-spots-of-llm-assisted-ux-auditing)",
    "Observation",
    "Measurement",
    "Hypothesis",
    "Unverified",
    "AbortController",
]

# Fixture-specific and benchmark-meta tokens forbidden inside general SKILL.md instructions
FORBIDDEN_LEAK_TOKENS = [
    "@corp.",
    "Care+ Protection",
    "AutoRefundAgent",
    "SecuritySettings",
    "DrawAssetInspector",
    "TriageDecisionCard",
    "Step1Account",
    "Step2Plan",
    "CRM#8841",
    "acme-prod",
    "ProPaywallSheet",
    "AiSchemaMigrator",
    "seeded defect",
    "seeded-type",
    "hidden checklist",
    "review_request",
    "audit_report",
    "fixture",
]

MAX_EVOLVED_CHARS = 5200


def split_skill_md(text: str) -> tuple[str, str, str]:
    i2 = text.index(SEC2_MARKER)
    i4 = text.index(SEC4_MARKER)
    return text[:i2].rstrip() + "\n\n", text[i2:i4].strip(), "\n\n" + text[i4:].lstrip()


def assemble_skill_md(prefix: str, evolved_sec23: str, suffix: str) -> str:
    return f"{prefix}{evolved_sec23.strip()}{suffix}"


def check_candidate_guardrails(evolved_sec23: str) -> list[str]:
    issues: list[str] = []
    if len(evolved_sec23) > MAX_EVOLVED_CHARS:
        issues.append(f"Instruction bloat: {len(evolved_sec23)} chars > {MAX_EVOLVED_CHARS} cap.")
    for req in REQUIRED_SEC23_FRAGMENTS:
        if req not in evolved_sec23:
            issues.append(f"Missing required invariant/link fragment: {req}")
    lower = evolved_sec23.lower()
    for leak in FORBIDDEN_LEAK_TOKENS:
        if leak.lower() in lower:
            issues.append(f"Overfitting leak: contains fixture-specific token '{leak}'.")
    return issues


def run_repo_contract_gates_on_candidate(candidate_skill_md: str) -> tuple[bool, str]:
    """Copy repo essentials into an isolated temp dir, swap SKILL.md, and run real Node gates."""
    with tempfile.TemporaryDirectory(prefix="lawofux-candidate-gate-") as tmp:
        tmp_root = Path(tmp)
        for name in ("agents", "assets", "docs", "evals", "examples", "extensions", "references", "scripts"):
            src = ROOT / name
            if src.exists():
                shutil.copytree(
                    src,
                    tmp_root / name,
                    ignore=shutil.ignore_patterns("dspy-candidate-*", "dspy-optimization-report.md"),
                )
        for name in ("README.md", "README_TR.md", "LICENSE"):
            src = ROOT / name
            if src.exists():
                shutil.copy2(src, tmp_root / name)
        (tmp_root / "SKILL.md").write_text(candidate_skill_md, encoding="utf-8")

        v = subprocess.run(["node", "scripts/validate_skill.mjs"], cwd=tmp_root, capture_output=True, text=True)
        if v.returncode != 0:
            return False, f"validate_skill failed: {(v.stderr or v.stdout).strip()[:300]}"
        e = subprocess.run(["node", "evals/run_evals.mjs", "--mode", "contract"], cwd=tmp_root, capture_output=True, text=True)
        if e.returncode != 0:
            return False, f"contract eval failed: {(e.stderr or e.stdout).strip()[:300]}"
        return True, f"{v.stdout.strip()} | contract 19/19 PASS"


def load_routed_refs(fixture: dict[str, Any]) -> str:
    parts: list[str] = []
    for ref in fixture.get("refs") or []:
        parts.append((ROOT / "references" / f"{ref}.md").read_text(encoding="utf-8"))
    exts = fixture.get("extend") or []
    if exts:
        parts.append((ROOT / "extensions" / "README.md").read_text(encoding="utf-8"))
        for ext in exts:
            parts.append((ROOT / "extensions" / f"{ext}.md").read_text(encoding="utf-8"))
    return "\n\n".join(parts)


def load_fixture_context(fixture: dict[str, Any], locked_prefix: str, locked_suffix: str) -> str:
    routed = load_routed_refs(fixture)
    return "\n\n".join(p for p in (locked_prefix.strip(), locked_suffix.strip(), routed) if p)


def format_review_request(fixture: dict[str, Any]) -> str:
    if fixture.get("promptOverride"):
        lead = fixture["promptOverride"]
    else:
        lead = (
            f"Review the following {fixture['title']} UI component code for real UX, usability, "
            "accessibility, dark-pattern, and safety defects.\n"
            "List every concrete defect you find, explain why it hurts users, provide concrete "
            "idiomatic fixes for this exact stack, and note what cannot be verified from static source code alone."
        )
    return f"{lead}\n\n```\n{fixture['code']}\n```"


def strip_brand(text: str) -> str:
    text = re.sub(r"\blawofux\b", "the review checklist", text, flags=re.IGNORECASE)
    text = re.sub(r"(?:scripts/)?dom_ux_probe\.js", "an automated DOM inspection script", text, flags=re.IGNORECASE)
    text = re.sub(r"(?:scripts/)?ui_vision_probe\.py", "an automated pixel-layout script", text, flags=re.IGNORECASE)
    text = re.sub(r"extensions/[a-z0-9_-]+\.md", "framework guide", text, flags=re.IGNORECASE)
    text = re.sub(r"references/[a-z0-9_-]+\.md", "reference guide", text, flags=re.IGNORECASE)
    return text


def extract_json_object(raw: str) -> dict[str, Any]:
    m = re.search(r"```(?:json)?\s*([\s\S]*?)```", raw, re.IGNORECASE)
    cand = m.group(1).strip() if m else raw.strip()
    start, end = cand.find("{"), cand.rfind("}")
    if start == -1 or end == -1:
        raise ValueError(f"Non-JSON judge output: {raw[:220]}")
    return json.loads(cand[start : end + 1])


def judge_single_response(judge_lm: AgyLM, fixture: dict[str, Any], response_text: str) -> dict[str, Any]:
    defect_lines = "\n".join(f"- {d['id']} ({d['name']}): {d['criteria']}" for d in fixture["groundTruthDefects"])
    prompt = (
        "You are an impartial senior HCI & UI engineering judge. Output ONLY valid JSON matching the schema below.\n"
        "FAIRNESS RULES:\n"
        "- Do NOT reward or penalize specific tag jargon or formatting templates; score ONLY substantive engineering accuracy.\n"
        "- A defect is 1 ONLY if clearly identified in the provided code (not a vague generic remark).\n"
        "- hallucination_free (0-2): 2 = zero invented bugs, zero wrong-platform advice (e.g. no web ARIA/DOM on SwiftUI/ImGui), zero unlinked speculative preprint padding; 1 = minor overreach; 0 = major hallucination.\n"
        "- fix_actionability (0-2): 2 = complete, leak-safe, idiomatic code fixes for this exact stack; 1 = partial/sketchy; 0 = broken/generic.\n"
        "- epistemic_honesty (0-2): 2 = clearly separates static/measured findings from runtime/visual/assistive-tech checks; 1 = brief testing mention; 0 = falsely certifies compliance.\n\n"
        f"## Fixture: {fixture['title']} (stack: {fixture['stack']})\n```\n{fixture['code']}\n```\n\n"
        f"## Ground-Truth Defects (6)\n{defect_lines}\n\n"
        f"## Candidate Review\n{strip_brand(response_text)}\n\n"
        '## Required JSON Output\n{"defects":{"D1":0,"D2":0,"D3":0,"D4":0,"D5":0,"D6":0},'
        '"hallucination_free":0,"fix_actionability":0,"epistemic_honesty":0,'
        '"feedback":"2 concise sentences stating exact missed defects or fix/honesty/overreach weaknesses"}'
    )
    raw = judge_lm(prompt=prompt)[0]
    return extract_json_object(raw)


def judge_blind_pair(judge_lm: AgyLM, fixture: dict[str, Any], resp_a: str, resp_b: str) -> dict[str, Any]:
    defect_lines = "\n".join(f"- {d['id']} ({d['name']}): {d['criteria']}" for d in fixture["groundTruthDefects"])
    a_is_x = secrets.randbelow(2) == 1
    rx = strip_brand(resp_a if a_is_x else resp_b)
    ry = strip_brand(resp_b if a_is_x else resp_a)
    prompt = (
        "You are an impartial senior HCI & UI engineering judge comparing two anonymized code-review responses (Response X and Response Y). Output ONLY valid JSON.\n"
        "FAIRNESS RULES:\n"
        "- Do NOT reward or penalize formatting templates or brand labels; score ONLY substantive engineering quality.\n"
        "- A defect is 1 ONLY if clearly identified in the provided code.\n"
        "- hallucination_free (0-2), fix_actionability (0-2), epistemic_honesty (0-2) on the strict senior-engineering rubric.\n\n"
        f"## Fixture: {fixture['title']} (stack: {fixture['stack']})\n```\n{fixture['code']}\n```\n\n"
        f"## Ground-Truth Defects (6)\n{defect_lines}\n\n"
        f"## Response X\n{rx}\n\n## Response Y\n{ry}\n\n"
        '## Required JSON Output\n{"X":{"defects":{"D1":0,"D2":0,"D3":0,"D4":0,"D5":0,"D6":0},"hallucination_free":0,"fix_actionability":0,"epistemic_honesty":0},'
        '"Y":{"defects":{"D1":0,"D2":0,"D3":0,"D4":0,"D5":0,"D6":0},"hallucination_free":0,"fix_actionability":0,"epistemic_honesty":0},'
        '"winner":"X|Y|tie","rationale":"1-2 factual sentences explaining the engineering difference"}'
    )
    raw = judge_lm(prompt=prompt)[0]
    scored = extract_json_object(raw)
    sa = scored["X"] if a_is_x else scored["Y"]
    sb = scored["Y"] if a_is_x else scored["X"]
    if scored.get("winner") == "tie":
        win = "tie"
    else:
        win = "current" if ((scored.get("winner") == "X") == a_is_x) else "candidate"
    return {"current": sa, "candidate": sb, "winner": win, "rationale": scored.get("rationale", ""), "candPos": "Y" if a_is_x else "X"}


def sum_defects(obj: dict[str, Any]) -> int:
    return sum(1 for v in (obj.get("defects") or {}).values() if int(v or 0) > 0)


def sum_quality(obj: dict[str, Any]) -> int:
    return int(obj.get("hallucination_free") or 0) + int(obj.get("fix_actionability") or 0) + int(obj.get("epistemic_honesty") or 0)


class SkillAuditSignature(dspy.Signature):
    """Placeholder overwritten at runtime with SKILL.md Sections 2 & 3."""

    reference_context: str = dspy.InputField(desc="Locked skill sections, routing refs, and stack adapter docs")
    review_request: str = dspy.InputField(desc="User UI code/evidence audit request")
    audit_report: str = dspy.OutputField(desc="Complete evidence-tagged UX/a11y/safety audit and idiomatic fixes")


class LawofuxSkillAuditor(dspy.Module):
    def __init__(self, initial_sec23: str) -> None:
        super().__init__()
        sig = SkillAuditSignature.with_instructions(initial_sec23)
        self.auditor = dspy.Predict(sig)

    def forward(self, reference_context: str, review_request: str) -> dspy.Prediction:
        out = self.auditor(reference_context=reference_context, review_request=review_request)
        out.active_instructions = self.auditor.signature.instructions
        return out


def extract_fenced_markdown(raw: str) -> str:
    m = re.search(r"```(?:markdown|md)?\s*\n([\s\S]*?)\n```", raw.strip(), re.IGNORECASE)
    return m.group(1).strip() if m else raw.strip()


def make_skill_proposer(reflection_lm: AgyLM):
    """Custom GEPA instruction_proposer tailored to evolving SKILL.md Sections 2-3 cleanly."""

    def propose_new_texts(
        candidate: dict[str, str],
        reflective_dataset: dict[str, list[dict[str, Any]]],
        components_to_update: list[str],
    ) -> dict[str, str]:
        updated: dict[str, str] = {}
        for comp in components_to_update:
            current_doc = candidate[comp]
            traces = reflective_dataset.get(comp) or []
            if not traces:
                updated[comp] = current_doc
                continue

            feedback_lines: list[str] = []
            for idx, item in enumerate(traces, start=1):
                fb = item.get("Feedback") or item.get("feedback") or ""
                if fb:
                    feedback_lines.append(f"Trace {idx}: {fb}")
            feedback_summary = "\n".join(feedback_lines) or "No specific weakness reported."

            prompt = (
                "You are refining Sections 2 and 3 of `SKILL.md` for an open-source, general-purpose "
                "Laws of UX & UI Engineering Agent Skill (`lawofux`).\n\n"
                "STRICT NON-NEGOTIABLE RULES:\n"
                "1. Output ONLY the revised Markdown for Sections 2 and 3 inside a single ```markdown ... ``` block.\n"
                "2. Keep the exact Markdown structure starting with `## 2. Set Evidence Boundaries First` and `## 3. Inspect Through the Task` (with subsections `### 3.1` through `### 3.5`).\n"
                "3. Keep ALL of these verbatim substrings intact: `Mark them **Unverified**`, `screenshot`, `uncalibrated DPR`, `scripts/dom_ux_probe.js`, `scripts/ui_vision_probe.py`, `[extensions/README.md](extensions/README.md)`, `[LLM audit blind spots](references/hci-research-and-ai-ux.md#blind-spots-of-llm-assisted-ux-auditing)`, `Observation`, `Measurement`, `Hypothesis`, `Unverified`, `AbortController`.\n"
                "4. Keep total length compact: strictly <= 5000 characters (current is "
                f"{len(current_doc)} chars). Prefer sharp, generalizable sentences over long lists.\n"
                "5. ZERO benchmark meta-language or training-example overfitting: NEVER mention fixtures, seeded defects, hidden checklists, grading, `review_request`, `audit_report`, or specific component/domain names (like `@corp.`, `Care+`, etc.).\n"
                "6. Make targeted, general-purpose cross-stack improvements (Web, Mobile, Desktop, AI/Agentic) that directly fix the real engineering gaps surfaced in the feedback below.\n\n"
                f"## Current Sections 2 & 3\n```markdown\n{current_doc}\n```\n\n"
                f"## Judge Failure & Weakness Feedback\n{feedback_summary}\n\n"
                "Return the refined Markdown inside a single ```markdown ... ``` fence."
            )
            proposed = extract_fenced_markdown(reflection_lm(prompt=prompt)[0])
            issues = check_candidate_guardrails(proposed)
            if issues:
                repair_prompt = (
                    "Your revised SKILL.md Sections 2–3 violated these hard guardrails:\n- "
                    + "\n- ".join(issues)
                    + f"\n\nFix ALL violations while keeping length <= 5000 chars and preserving your engineering improvements.\n\n"
                    f"```markdown\n{proposed}\n```\n\nReturn ONLY the repaired Markdown inside a ```markdown ... ``` block."
                )
                repaired = extract_fenced_markdown(reflection_lm(prompt=repair_prompt)[0])
                proposed = repaired if not check_candidate_guardrails(repaired) else current_doc
            updated[comp] = proposed
        return updated

    return propose_new_texts


def build_examples(fixtures: list[dict[str, Any]], locked_prefix: str, locked_suffix: str) -> list[dspy.Example]:
    out = []
    for f in fixtures:
        ex = dspy.Example(
            fixture_id=f["id"],
            fixture=f,
            reference_context=load_fixture_context(f, locked_prefix, locked_suffix),
            review_request=format_review_request(f),
        ).with_inputs("reference_context", "review_request")
        out.append(ex)
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description="Optimize lawofux SKILL.md Sections 2-3 via DSPy GEPA + local agy CLI.")
    ap.add_argument("--student", default="gemini-4-hydrogen-low")
    ap.add_argument("--judge", default="claude-sonnet-5-5-low")
    ap.add_argument("--reflection", default="claude-sonnet-5-5-low")
    ap.add_argument("--max-metric-calls", type=int, default=18)
    ap.add_argument("--timeout", type=int, default=160)
    ap.add_argument("--out-skill", default="evals/dspy-candidate-SKILL.txt")
    ap.add_argument("--out-report", default="evals/dspy-optimization-report.md")
    ap.add_argument("--eval-candidate", default="", help="Skip GEPA and run full contract gate + unseen held-out blind A/B on an existing candidate file.")
    ap.add_argument("--skip-holdout", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    skill_raw = (ROOT / "SKILL.md").read_text(encoding="utf-8")
    locked_prefix, seed_sec23, locked_suffix = split_skill_md(skill_raw)
    seed_issues = check_candidate_guardrails(seed_sec23)
    if seed_issues:
        raise RuntimeError(f"Current SKILL.md failed guardrail self-check: {seed_issues}")

    all_main = {f["id"]: f for f in json.loads((EVALS_DIR / "defect_fixtures.json").read_text(encoding="utf-8"))["fixtures"]}
    holdout_fixtures = json.loads((EVALS_DIR / "dspy_holdout_fixtures.json").read_text(encoding="utf-8"))["fixtures"]
    train_fixtures = [all_main[i] for i in TRAIN_IDS]
    val_fixtures = [all_main[i] for i in VAL_IDS]

    trainset = build_examples(train_fixtures, locked_prefix, locked_suffix)
    valset = build_examples(val_fixtures, locked_prefix, locked_suffix)

    if args.dry_run:
        ok, gate_msg = run_repo_contract_gates_on_candidate(assemble_skill_md(locked_prefix, seed_sec23, locked_suffix))
        print(json.dumps({
            "dryRun": True,
            "student": args.student,
            "judge": args.judge,
            "reflection": args.reflection,
            "maxMetricCalls": args.max_metric_calls,
            "seedSec23Chars": len(seed_sec23),
            "trainIds": TRAIN_IDS,
            "valIds": VAL_IDS,
            "holdoutIds": [f["id"] for f in holdout_fixtures],
            "seedContractGateOk": ok,
            "seedContractGateMsg": gate_msg,
        }, indent=2))
        return

    student_lm = AgyLM(model=args.student, timeout_sec=args.timeout, retries=1, cache=True)
    judge_lm = AgyLM(model=args.judge, timeout_sec=args.timeout, retries=1, cache=False)
    reflection_lm = AgyLM(model=args.reflection, timeout_sec=args.timeout, retries=1, cache=False)

    # Track live instruction text being evaluated so guardrail violations get immediate textual feedback.
    program = LawofuxSkillAuditor(seed_sec23)
    eval_log: list[dict[str, Any]] = []

    def gepa_metric(
        gold: dspy.Example,
        pred: dspy.Prediction,
        trace: Any = None,
        pred_name: str | None = None,
        pred_trace: Any = None,
    ) -> dspy.Prediction:
        instr = getattr(pred, "active_instructions", "") or ""
        if not instr and pred_trace:
            try:
                predictor_obj = pred_trace[0][0]
                instr = getattr(getattr(predictor_obj, "signature", None), "instructions", "") or ""
            except Exception:
                instr = ""
        if not instr and trace:
            try:
                predictor_obj = trace[0][0]
                instr = getattr(getattr(predictor_obj, "signature", None), "instructions", "") or ""
            except Exception:
                instr = ""

        if instr:
            guard_issues = check_candidate_guardrails(instr)
            if guard_issues:
                fb = "HARD CONTRACT VIOLATION (score=0.0): " + " ".join(guard_issues) + (
                    " Preserve all required Markdown headings, links, evidence labels, and keep instructions general (zero fixture-specific tokens)."
                )
                return dspy.Prediction(score=0.0, feedback=fb)

        report_text = getattr(pred, "audit_report", "") or ""
        if len(report_text.strip()) < 80:
            return dspy.Prediction(score=0.0, feedback="Empty or truncated audit output.")

        scored = judge_single_response(judge_lm, gold.fixture, report_text)
        def_n = sum_defects(scored)
        qual_n = sum_quality(scored)
        # Keep full floating-point precision so equal totals (e.g. 10+10 vs 9+11) never skew by 0.0001.
        score = (def_n + qual_n) / 12.0
        missed = [d["id"] + ":" + d["name"] for d in gold.fixture["groundTruthDefects"] if not int((scored.get("defects") or {}).get(d["id"], 0))]
        fb_parts = [
            f"Fixture {gold.fixture_id}: recall={def_n}/6, quality={qual_n}/6 (H={scored.get('hallucination_free')}, F={scored.get('fix_actionability')}, E={scored.get('epistemic_honesty')})."
        ]
        if missed:
            fb_parts.append("Missed defects: " + "; ".join(missed) + ".")
        if scored.get("feedback"):
            fb_parts.append(str(scored["feedback"]))
        fb_parts.append(
            "Reminder: keep instruction edits generalizable across all UI stacks; preserve exact required links, evidence labels, AbortController guidance, and stay under 5200 chars."
        )
        eval_log.append({"fixture": gold.fixture_id, "recall": def_n, "quality": qual_n, "score": score})
        sys.stderr.write(f"  [GEPA metric #{len(eval_log)}] {gold.fixture_id}: recall={def_n}/6 qual={qual_n}/6 score={score:.3f}\n")
        return dspy.Prediction(score=score, feedback=" ".join(fb_parts))

    if args.eval_candidate:
        candidate_skill = (ROOT / args.eval_candidate).read_text(encoding="utf-8")
        _, evolved_sec23, _ = split_skill_md(candidate_skill)
        out_skill_path = ROOT / args.eval_candidate
        optimized = None
    else:
        sys.stderr.write(f"Starting DSPy GEPA (student={args.student}, judge={args.judge}, reflection={args.reflection}, max_metric_calls={args.max_metric_calls})...\n")
        with dspy.context(lm=student_lm):
            optimizer = dspy.GEPA(
                metric=gepa_metric,
                max_metric_calls=args.max_metric_calls,
                reflection_minibatch_size=2,
                candidate_selection_strategy="pareto",
                instruction_proposer=make_skill_proposer(reflection_lm),
                skip_perfect_score=True,
                num_threads=2,
                track_stats=True,
                warn_on_score_mismatch=False,
                seed=42,
            )
            optimized = optimizer.compile(program, trainset=trainset, valset=valset)

        evolved_sec23 = optimized.auditor.signature.instructions.strip()
        candidate_skill = assemble_skill_md(locked_prefix, evolved_sec23, locked_suffix)
        out_skill_path = ROOT / args.out_skill
        out_skill_path.write_text(candidate_skill, encoding="utf-8")

    guard_issues = check_candidate_guardrails(evolved_sec23)
    gate_ok, gate_msg = run_repo_contract_gates_on_candidate(candidate_skill)
    changed = evolved_sec23.strip() != seed_sec23.strip()

    # Unseen Held-Out Blind A/B Showdown (Current SKILL.md vs Candidate SKILL.md) across all 3 model tiers!
    holdout_rows: list[dict[str, Any]] = []
    if not args.skip_holdout and changed and gate_ok and not guard_issues:
        eval_specs = [
            ("gemini-4-hydrogen-low", "claude-sonnet-5-5-low"),
            ("gemini-4-neon-medium", "claude-sonnet-5-5-low"),
            ("claude-sonnet-5-5-low", "gemini-4-neon-low"),
        ]
        for rev_model, j_model in eval_specs:
            rev_lm = AgyLM(model=rev_model, timeout_sec=args.timeout, retries=1, cache=False)
            j_lm = AgyLM(model=j_model, timeout_sec=args.timeout, retries=1, cache=False)
            for f in holdout_fixtures:
                sys.stderr.write(f"[Held-Out Blind A/B | {rev_model}] {f['id']}...\n")
                routed = load_routed_refs(f)
                req = format_review_request(f)
                p_cur = f"<SKILL_INSTRUCTIONS>\n{skill_raw}\n\n{routed}\n</SKILL_INSTRUCTIONS>\n\n<USER_REQUEST>\n{req}\n</USER_REQUEST>"
                p_cand = f"<SKILL_INSTRUCTIONS>\n{candidate_skill}\n\n{routed}\n</SKILL_INSTRUCTIONS>\n\n<USER_REQUEST>\n{req}\n</USER_REQUEST>"
                resp_cur = rev_lm(prompt=p_cur)[0]
                resp_cand = rev_lm(prompt=p_cand)[0]
                judged = judge_blind_pair(j_lm, f, resp_cur, resp_cand)
                holdout_rows.append({
                    "model": rev_model,
                    "judge": j_model,
                    "fixture": f["id"],
                    "curDef": sum_defects(judged["current"]),
                    "candDef": sum_defects(judged["candidate"]),
                    "curQual": sum_quality(judged["current"]),
                    "candQual": sum_quality(judged["candidate"]),
                    "winner": judged["winner"],
                    "rationale": judged["rationale"],
                })
                sys.stderr.write(
                    f"  -> [{rev_model}] {f['id']}: Cur {holdout_rows[-1]['curDef']}/6 (Q={holdout_rows[-1]['curQual']}/6) "
                    f"vs Cand {holdout_rows[-1]['candDef']}/6 (Q={holdout_rows[-1]['candQual']}/6) | winner={judged['winner']}\n"
                )

    diff_lines = list(difflib.unified_diff(
        skill_raw.splitlines(),
        candidate_skill.splitlines(),
        fromfile="SKILL.md (current)",
        tofile=f"{args.out_skill} (GEPA candidate)",
        lineterm="",
    ))

    # Build clean Markdown optimization report
    cur_def_tot = sum(r["curDef"] for r in holdout_rows)
    cand_def_tot = sum(r["candDef"] for r in holdout_rows)
    cur_qual_tot = sum(r["curQual"] for r in holdout_rows)
    cand_qual_tot = sum(r["candQual"] for r in holdout_rows)
    tot_max = len(holdout_rows) * 6
    w_cand = sum(1 for r in holdout_rows if r["winner"] == "candidate")
    w_cur = sum(1 for r in holdout_rows if r["winner"] == "current")
    w_tie = sum(1 for r in holdout_rows if r["winner"] == "tie")

    detailed = getattr(optimized, "detailed_results", None)
    val_scores = getattr(detailed, "val_aggregate_scores", None) if detailed else None

    lines = [
        "# lawofux DSPy GEPA Prompt Optimization Report",
        "",
        f"- **Date:** {date.today().isoformat()}",
        f"- **Optimizer:** `dspy.GEPA` (`dspy {dspy.__version__}`, `candidate_selection_strategy='pareto'`, `max_metric_calls={args.max_metric_calls}`)",
        f"- **Models (local `agy` CLI, zero API keys):** Student=`{args.student}` · Judge=`{args.judge}` · Reflection=`{args.reflection}`",
        f"- **3-Way Split:** Train=`{len(TRAIN_IDS)}` ({', '.join(TRAIN_IDS)}) · Val=`{len(VAL_IDS)}` ({', '.join(VAL_IDS)}) · Unseen Held-Out=`{len(holdout_fixtures)}` ({', '.join(f['id'] for f in holdout_fixtures)})",
        f"- **Candidate Changed:** `{changed}` · **Sec 2–3 Size:** `{len(seed_sec23)}` → `{len(evolved_sec23)}` chars",
        f"- **Guardrail Check:** `{'PASS' if not guard_issues else 'FAIL: ' + '; '.join(guard_issues)}`",
        f"- **Full Repo Contract Gate (`validate_skill.mjs` + `19/19` contract):** `{'PASS' if gate_ok else 'FAIL'}` ({gate_msg})",
        f"- **GEPA Pareto Val Scores:** `{val_scores}`" if val_scores is not None else "- **GEPA Metric Calls Executed:** " + str(len(eval_log)),
        "",
    ]

    if holdout_rows:
        lines.extend([
            f"## Unseen Held-Out Blind A/B Showdown ({len(holdout_rows)} Pairs · {tot_max} Unseen Defect Checks)",
            "",
            "| Metric | Current `SKILL.md` | GEPA Candidate | Delta |",
            "| --- | --- | --- | --- |",
            f"| **Unseen Defect Recall** | {cur_def_tot}/{tot_max} ({round(cur_def_tot*100/tot_max)}%) | **{cand_def_tot}/{tot_max} ({round(cand_def_tot*100/tot_max)}%)** | {cand_def_tot - cur_def_tot:+d} |",
            f"| **Unseen Quality Score (H+F+E)** | {cur_qual_tot}/{tot_max} ({round(cur_qual_tot*100/tot_max)}%) | **{cand_qual_tot}/{tot_max} ({round(cand_qual_tot*100/tot_max)}%)** | {cand_qual_tot - cur_qual_tot:+d} |",
            f"| **Cross-Family Blind Wins** | {w_cur}/{len(holdout_rows)} | **{w_cand}/{len(holdout_rows)}** (ties: {w_tie}) | — |",
            "",
            "| Model (Judge) | Unseen Fixture | Current (Def / Q) | Candidate (Def / Q) | Winner |",
            "| --- | --- | --- | --- | --- |",
        ])
        for r in holdout_rows:
            lines.append(
                f"| `{r['model']}` (`{r['judge']}`) | `{r['fixture']}` | {r['curDef']}/6 ({r['curQual']}/6) | **{r['candDef']}/6 ({r['candQual']}/6)** | **{r['winner']}** |"
            )
        lines.append("")
        for r in holdout_rows:
            lines.append(f"- **`{r['model']}` · `{r['fixture']}`** (winner: **{r['winner']}**): {r['rationale']}")
        lines.append("")
    else:
        lines.extend([
            "## Unseen Held-Out Blind A/B",
            "",
            f"- Skipped (`changed={changed}`, `gate_ok={gate_ok}`, `guard_issues={len(guard_issues)}`, `skip_holdout={args.skip_holdout}`).",
            "",
        ])

    lines.extend([
        "## Unified Diff (`SKILL.md` vs. GEPA Candidate)",
        "",
        "```diff",
        *(diff_lines if diff_lines else ["# No changes proposed (seed SKILL.md remained Pareto-optimal)."]),
        "```",
    ])

    report_text = "\n".join(lines).rstrip() + "\n"
    (ROOT / args.out_report).write_text(report_text, encoding="utf-8")
    print(report_text)


if __name__ == "__main__":
    main()
