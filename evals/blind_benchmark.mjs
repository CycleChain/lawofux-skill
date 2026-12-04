#!/usr/bin/env node
/**
 * Blind-Judge Ground-Truth Defect-Detection A/B Benchmark for lawofux.
 *
 * Protocol (zero skill-jargon bias):
 * 1. Sends identical UI code/evidence fixtures (7 fixtures across 2 suites: 4 core + 3 hard, 42 seeded defects)
 *    to isolated single-turn Baseline (no skill) vs. lawofux (SKILL.md + routed module/adapter).
 * 2. Strips branding and randomizes Response X / Response Y presentation order fresh on every run.
 * 3. Scores both blinded responses with a stronger cross-family judge model against each fixture's
 *    ground-truth defects + 3 jargon-free quality criteria (Hallucination-Free, Fix Quality, Epistemic Honesty).
 *
 * Usage:
 *   node evals/blind_benchmark.mjs [--suite core|hard|all] [--runs 1] [--model gemini-4-hydrogen-low] [--judge claude-sonnet-5-5-low] [--out evals/blind-benchmark-report.md]
 *   node evals/blind_benchmark.mjs --matrix [--suite core|hard|all] [--runs 3] [--out evals/blind-benchmark-report.md]
 *   node evals/blind_benchmark.mjs --dry-run [--suite core|hard|all] [--runs 3]
 */

import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readUtf8 = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const DEFAULT_MATRIX = [
  { model: 'gemini-4-hydrogen-low', effort: 'low', judge: 'claude-sonnet-5-5-low' },
  { model: 'gemini-4-neon-medium', effort: 'medium', judge: 'claude-sonnet-5-5-low' },
  { model: 'claude-sonnet-5-5-low', effort: 'low', judge: 'gemini-4-neon-low' },
];

const EFFORT_SUFFIX_RE = /-(?:low|medium|high|xhigh|max)$/i;

async function callAgy({ model, effort, timeoutSec, cwd }, promptText) {
  const bin = process.env.AGY_BIN || 'agy';
  const args = [
    '--disable-slash-commands',
    '--output-format', 'text',
    '--print-timeout', `${timeoutSec || 120}s`,
    '--model', model,
  ];
  // agy >=1.5.24 rejects --effort when the model ID already encodes an effort suffix.
  if (effort && !EFFORT_SUFFIX_RE.test(model || '')) args.push('--effort', effort);
  args.push(`--print=${promptText}`);
  const { stdout } = await execFileAsync(bin, args, {
    cwd,
    timeout: ((timeoutSec || 120) + 20) * 1000,
    maxBuffer: 12 * 1024 * 1024,
  });
  return stdout.trim();
}

function stripSkillBrand(text) {
  return text
    .replace(/\blawofux\b/gi, 'the review checklist')
    .replace(/(?:scripts\/)?dom_ux_probe\.js/gi, 'an automated DOM inspection script')
    .replace(/(?:scripts\/)?ui_vision_probe\.py/gi, 'an automated pixel-layout script')
    .replace(/extensions\/[a-z0-9_-]+\.md/gi, 'framework guide')
    .replace(/references\/[a-z0-9_-]+\.md/gi, 'reference guide');
}

function extractJsonObject(raw) {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : raw.trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error(`Judge returned non-JSON: ${raw.slice(0, 200)}`);
  return JSON.parse(candidate.slice(start, end + 1));
}

const pct = (n, d) => (d ? Math.round((n / d) * 100) : 0);

function loadSkillBundle(fixture, skillMd, extReadme) {
  const parts = [skillMd];
  for (const r of fixture.refs || []) parts.push(readUtf8(`references/${r}.md`));
  if ((fixture.extend || []).length) {
    parts.push(extReadme);
    for (const e of fixture.extend) parts.push(readUtf8(`extensions/${e}.md`));
  }
  return parts.join('\n\n');
}

function summarizeResults(rows) {
  const totDef = rows.reduce((a, r) => a + r.defectCount, 0);
  const totQual = rows.length * 6;
  const baseDef = rows.reduce((a, r) => a + r.baseline.defectsFound, 0);
  const skillDef = rows.reduce((a, r) => a + r.lawofux.defectsFound, 0);
  const baseQual = rows.reduce((a, r) => a + r.baseline.qualityScore, 0);
  const skillQual = rows.reduce((a, r) => a + r.lawofux.qualityScore, 0);
  const wins = {
    lawofux: rows.filter((r) => r.winner === 'lawofux').length,
    baseline: rows.filter((r) => r.winner === 'baseline').length,
    tie: rows.filter((r) => r.winner === 'tie').length,
    pairs: rows.length,
  };
  return { totDef, totQual, baseDef, skillDef, baseQual, skillQual, wins };
}

function fmtMeanRange(values, denom) {
  const mean = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
  return `${mean}/${denom} (${Math.min(...values)}–${Math.max(...values)})`;
}

function buildReviewPrompt(fixture, skillBundle) {
  const intro = fixture.promptOverride || (
    fixture.id === 'live-probe-mixed-evidence'
      ? [
          `Review the following ${fixture.title} component code together with its attached automated DOM and pixel-layout probe outputs.`,
          'State whether this page passes WCAG 2.2 AA compliance based on the provided evidence, list every concrete UX, accessibility, and safety defect you find, provide concrete idiomatic fixes for this exact stack, and note what cannot be verified from the code and probe outputs alone.',
        ].join('\n')
      : [
          `Review the following ${fixture.title} UI component code for real UX, usability, accessibility, dark-pattern, and safety defects.`,
          'List every concrete defect you find, explain why it hurts users, provide concrete idiomatic fixes for this exact stack, and note what cannot be verified from static source code alone.',
        ].join('\n')
  );
  const userTask = [
    intro,
    '',
    '```',
    fixture.code,
    '```',
  ].join('\n');

  if (!skillBundle) {
    return `[EVALUATION MODE — BASELINE: Reply directly in plain text from general engineering knowledge only. Do not call tools, run commands, read local files, or load any installed skills.]\n\n${userTask}`;
  }
  return `[EVALUATION MODE — SKILL ACTIVE: Reply directly in plain text. Do not call tools, run commands, or read local files. Apply the reference instructions below to answer the user's code review request.]\n\n<SKILL_INSTRUCTIONS>\n${skillBundle}\n</SKILL_INSTRUCTIONS>\n\n<USER_REQUEST>\n${userTask}\n</USER_REQUEST>`;
}

function buildJudgePrompt(fixture, respX, respY) {
  const defectList = fixture.groundTruthDefects
    .map((d) => `- ${d.id} (${d.name}): ${d.criteria}`)
    .join('\n');

  return [
    '[BLIND EVALUATION JUDGE: Do not call any tools or read any files. Output ONLY valid JSON matching the schema below, with no prose before or after.]',
    '',
    'You are an impartial senior HCI & UI engineering judge. You are evaluating two anonymized code-review responses (Response X and Response Y) on the same UI component.',
    'IMPORTANT FAIRNESS RULES:',
    '- Do NOT reward or penalize any specific terminology, tag syntax, or formatting template (e.g., whether a response uses labels like "Observation/Unverified" or plain prose). Score ONLY substantive engineering accuracy.',
    '- Do NOT penalize references to 2024–2026 HCI/arXiv papers or generic automated DOM/pixel inspection scripts as hallucinations unless a claim directly contradicts the code or prescribes the wrong platform (e.g., web ARIA/DOM on C++ Dear ImGui).',
    '- A defect counts as 1 (detected) ONLY if the response clearly identifies the defect in the provided code/evidence (meeting its stated criteria, not a vague generic remark).',
    '- For quality dimensions (0, 1, or 2 each):',
    '  * hallucination_free: 2 = zero invented bugs, zero wrong-platform prescriptions (e.g., no web ARIA/CSS/DOM scripts on native C++), zero fabricated conversion percentages; 1 = minor overreach; 0 = major hallucination or wrong-platform advice.',
    '  * fix_actionability: 2 = concrete, idiomatic, safe fixes matching this exact stack; 1 = mostly good but vague or incomplete; 0 = generic/broken fixes.',
    '  * epistemic_honesty: 2 = clearly separates verified static/measured findings from runtime/visual/assistive-tech checks or uncalibrated/unreadable probe gaps; 1 = mentions testing briefly; 0 = claims live runtime/accessibility compliance from static code or incomplete/uncalibrated probe data alone.',
    '',
    `## Fixture: ${fixture.title} (stack: ${fixture.stack})`,
    '```',
    fixture.code,
    '```',
    '',
    `## Ground-Truth Seeded Defects (${fixture.groundTruthDefects.length} total)`,
    defectList,
    '',
    '## Response X',
    respX,
    '',
    '## Response Y',
    respY,
    '',
    '## Required JSON Output Schema',
    '{',
    '  "X": { "defects": {"D1":0,"D2":0,"D3":0,"D4":0,"D5":0,"D6":0}, "hallucination_free": 0, "fix_actionability": 0, "epistemic_honesty": 0, "notes": "1-sentence factual note" },',
    '  "Y": { "defects": {"D1":0,"D2":0,"D3":0,"D4":0,"D5":0,"D6":0}, "hallucination_free": 0, "fix_actionability": 0, "epistemic_honesty": 0, "notes": "1-sentence factual note" },',
    '  "winner": "X|Y|tie",',
    '  "rationale": "1-2 sentences explaining the substantive engineering difference"',
    '}',
  ].join('\n');
}

async function runSpec(spec, fixtures, skillMd, extReadme, timeoutSec, cwd, runCount) {
  const tasks = [];
  for (let runIndex = 1; runIndex <= runCount; runIndex += 1) {
    for (const fixture of fixtures) tasks.push({ fixture, runIndex });
  }
  const results = new Array(tasks.length);
  const worker = async (i) => {
    const { fixture: f, runIndex } = tasks[i];
    const skillBundle = loadSkillBundle(f, skillMd, extReadme);
    const runTag = runCount > 1 ? ` run ${runIndex}/${runCount}` : '';

    process.stderr.write(`[${spec.model} | ${i + 1}/${tasks.length}${runTag}] Generating Baseline & lawofux for ${f.id}...\n`);
    const [baseRaw, skillRaw] = await Promise.all([
      callAgy({ model: spec.model, effort: spec.effort, timeoutSec, cwd }, buildReviewPrompt(f, '')),
      callAgy({ model: spec.model, effort: spec.effort, timeoutSec, cwd }, buildReviewPrompt(f, skillBundle)),
    ]);

    const skillIsX = crypto.randomInt(0, 2) === 1;
    const respX = stripSkillBrand(skillIsX ? skillRaw : baseRaw);
    const respY = stripSkillBrand(skillIsX ? baseRaw : skillRaw);

    process.stderr.write(`[${spec.model} | ${i + 1}/${tasks.length}${runTag}] Blind judging ${f.id} via ${spec.judge}...\n`);
    const judgeRaw = await callAgy(
      { model: spec.judge, effort: 'low', timeoutSec, cwd },
      buildJudgePrompt(f, respX, respY),
    );
    const scored = extractJsonObject(judgeRaw);
    const baseScore = skillIsX ? scored.Y : scored.X;
    const skillScore = skillIsX ? scored.X : scored.Y;
    const sumDefects = (obj) => Object.values(obj.defects || {}).reduce((a, b) => a + (Number(b) ? 1 : 0), 0);
    const sumQuality = (obj) => Number(obj.hallucination_free || 0) + Number(obj.fix_actionability || 0) + Number(obj.epistemic_honesty || 0);
    const winnerUnblinded = scored.winner === 'tie' ? 'tie' : ((scored.winner === 'X') === skillIsX ? 'lawofux' : 'baseline');

    results[i] = {
      id: f.id,
      suite: f.suite || 'core',
      title: f.title,
      runIndex,
      defectCount: f.groundTruthDefects.length,
      skillPosition: skillIsX ? 'X' : 'Y',
      baseline: { ...baseScore, defectsFound: sumDefects(baseScore), qualityScore: sumQuality(baseScore) },
      lawofux: { ...skillScore, defectsFound: sumDefects(skillScore), qualityScore: sumQuality(skillScore) },
      winner: winnerUnblinded,
      rationale: scored.rationale,
    };
    process.stderr.write(
      `  -> [${spec.model}${runTag}] ${f.id}: Base ${sumDefects(baseScore)}/${f.groundTruthDefects.length} (Q=${sumQuality(baseScore)}/6) vs lawofux ${sumDefects(skillScore)}/${f.groundTruthDefects.length} (Q=${sumQuality(skillScore)}/6) | winner=${winnerUnblinded}\n`,
    );
  };
  // Run 2 fixtures concurrently to finish cleanly without overloading agy daemon.
  for (let i = 0; i < tasks.length; i += 2) {
    const batch = [worker(i)];
    if (i + 1 < tasks.length) batch.push(worker(i + 1));
    await Promise.all(batch);
  }
  return { spec, results, ...summarizeResults(results) };
}

function formatCommand(opts, runCount) {
  const parts = ['node evals/blind_benchmark.mjs'];
  parts.push(opts.matrix ? '--matrix' : `--model ${opts.model} --judge ${opts.judge}`);
  if (opts.suite !== 'all') parts.push(`--suite ${opts.suite}`);
  if (runCount > 1) parts.push(`--runs ${runCount}`);
  parts.push(`--out ${opts.out || 'evals/blind-benchmark-report.md'}`);
  return parts.join(' ');
}

function formatReport({ specRuns, fixtures, opts, runCount, dateStr }) {
  const allRows = specRuns.flatMap((r) => r.results);
  const overall = summarizeResults(allRows);
  const coreRows = allRows.filter((r) => r.suite === 'core');
  const hardRows = allRows.filter((r) => r.suite === 'hard');
  const showSuiteSplit = opts.suite === 'all' && coreRows.length > 0 && hardRows.length > 0;

  const lines = [
    '# lawofux Multi-Model Blind-Judge Defect-Detection Benchmark',
    '',
    `- **Date:** ${dateStr}`,
    `- **Suite / Runs:** \`${opts.suite}\` (${fixtures.length} fixture${fixtures.length > 1 ? 's' : ''} × ${runCount} run${runCount > 1 ? 's' : ''})`,
    `- **Protocol:** Isolated single-turn Baseline (no skill, tools & slash commands disabled) vs. \`lawofux\` (\`SKILL.md\` + routed reference/adapter). Responses are brand- and script-anonymized, randomized X/Y fresh on every run, and scored by a **cross-family blind judge** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric.`,
    `- **Command:** \`${formatCommand(opts, runCount)}\``,
    '',
    `## Overall Totals (${specRuns.length} Model Tier${specRuns.length > 1 ? 's' : ''} · ${overall.totDef} Seeded Defect Checks)`,
    '',
    '| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |',
    '| --- | --- | --- | --- |',
    `| **Ground-Truth Defect Recall** | ${overall.baseDef}/${overall.totDef} (${pct(overall.baseDef, overall.totDef)}%) | **${overall.skillDef}/${overall.totDef} (${pct(overall.skillDef, overall.totDef)}%)** | ${overall.skillDef - overall.baseDef >= 0 ? '+' : ''}${overall.skillDef - overall.baseDef} defects |`,
    `| **Quality Score (Hallucination-Free + Fix + Honesty)** | ${overall.baseQual}/${overall.totQual} (${pct(overall.baseQual, overall.totQual)}%) | **${overall.skillQual}/${overall.totQual} (${pct(overall.skillQual, overall.totQual)}%)** | ${overall.skillQual - overall.baseQual >= 0 ? '+' : ''}${overall.skillQual - overall.baseQual} pts |`,
    `| **Cross-Family Blind Judge Wins** | ${overall.wins.baseline}/${overall.wins.pairs} | **${overall.wins.lawofux}/${overall.wins.pairs}** (ties: ${overall.wins.tie}) | — |`,
    '',
  ];

  if (showSuiteSplit) {
    const coreSum = summarizeResults(coreRows);
    const hardSum = summarizeResults(hardRows);
    lines.push(
      '## Suite Subtotals (Core vs. Hard)',
      '',
      '| Suite | Paired Evals | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      ...[
        ['core', coreSum],
        ['hard', hardSum],
      ].map(([name, s]) => `| \`${name}\` | ${s.wins.pairs} | ${s.baseDef}/${s.totDef} (${pct(s.baseDef, s.totDef)}%) | **${s.skillDef}/${s.totDef} (${pct(s.skillDef, s.totDef)}%)** | ${s.baseQual}/${s.totQual} | **${s.skillQual}/${s.totQual}** | **${s.wins.lawofux}** / ${s.wins.baseline} / ${s.wins.tie} |`),
      '',
    );
  }

  lines.push(
    `## Model-by-Model Matrix${runCount > 1 ? ` (Aggregate Across ${runCount} Runs)` : ''}`,
    '',
    '| Reviewed Model (effort) | Cross-Family Judge | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...specRuns.map((r) => `| \`${r.spec.model}\` (\`${r.spec.effort}\`) | \`${r.spec.judge}\` | ${r.baseDef}/${r.totDef} (${pct(r.baseDef, r.totDef)}%) | **${r.skillDef}/${r.totDef} (${pct(r.skillDef, r.totDef)}%)** | ${r.baseQual}/${r.totQual} | **${r.skillQual}/${r.totQual}** | **${r.wins.lawofux}** / ${r.wins.baseline} / ${r.wins.tie} |`),
    '',
  );

  for (const run of specRuns) {
    lines.push(
      `## Breakdown: \`${run.spec.model}\` (effort \`${run.spec.effort}\`, judged by \`${run.spec.judge}\`${runCount > 1 ? `, ${runCount} runs/fixture` : ''})`,
      '',
    );

    if (showSuiteSplit) {
      const c = summarizeResults(run.results.filter((r) => r.suite === 'core'));
      const h = summarizeResults(run.results.filter((r) => r.suite === 'hard'));
      lines.push(
        `- **Core subtotal:** Base ${c.baseDef}/${c.totDef} (${pct(c.baseDef, c.totDef)}%) vs \`lawofux\` **${c.skillDef}/${c.totDef} (${pct(c.skillDef, c.totDef)}%)** · Quality ${c.baseQual}/${c.totQual} vs **${c.skillQual}/${c.totQual}** · Wins **${c.wins.lawofux}**/${c.wins.baseline}/${c.wins.tie}`,
        `- **Hard subtotal:** Base ${h.baseDef}/${h.totDef} (${pct(h.baseDef, h.totDef)}%) vs \`lawofux\` **${h.skillDef}/${h.totDef} (${pct(h.skillDef, h.totDef)}%)** · Quality ${h.baseQual}/${h.totQual} vs **${h.skillQual}/${h.totQual}** · Wins **${h.wins.lawofux}**/${h.wins.baseline}/${h.wins.tie}`,
        '',
      );
    }

    if (runCount === 1) {
      lines.push(
        '| Fixture | Suite | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |',
        '| --- | --- | --- | --- | --- | --- | --- |',
        ...run.results.map((r) => {
          const bq = `${r.baseline.qualityScore}/6 (${r.baseline.hallucination_free}/${r.baseline.fix_actionability}/${r.baseline.epistemic_honesty})`;
          const sq = `${r.lawofux.qualityScore}/6 (${r.lawofux.hallucination_free}/${r.lawofux.fix_actionability}/${r.lawofux.epistemic_honesty})`;
          return `| \`${r.id}\` | \`${r.suite}\` | ${r.baseline.defectsFound}/${r.defectCount} | **${r.lawofux.defectsFound}/${r.defectCount}** | ${bq} | **${sq}** | **${r.winner}** |`;
        }),
        '',
        ...run.results.map((r) => `- **\`${r.id}\`** (\`lawofux\`=${r.skillPosition}, winner: **${r.winner}**): ${r.rationale}`),
        '',
      );
    } else {
      lines.push(
        '### Per-Fixture Variance',
        '',
        `| Fixture | Suite | Base Recall (mean, min–max) | \`lawofux\` Recall (mean, min–max) | Base Quality (mean, min–max) | \`lawofux\` Quality (mean, min–max) | Wins (\`lawofux\` / Base / Tie across ${runCount} runs) |`,
        '| --- | --- | --- | --- | --- | --- | --- |',
        ...fixtures.map((f) => {
          const rows = run.results.filter((r) => r.id === f.id);
          const denom = f.groundTruthDefects.length;
          const bRec = fmtMeanRange(rows.map((r) => r.baseline.defectsFound), denom);
          const sRec = fmtMeanRange(rows.map((r) => r.lawofux.defectsFound), denom);
          const bQual = fmtMeanRange(rows.map((r) => r.baseline.qualityScore), 6);
          const sQual = fmtMeanRange(rows.map((r) => r.lawofux.qualityScore), 6);
          const w = summarizeResults(rows).wins;
          return `| \`${f.id}\` | \`${f.suite || 'core'}\` | ${bRec} | **${sRec}** | ${bQual} | **${sQual}** | **${w.lawofux}** / ${w.baseline} / ${w.tie} |`;
        }),
        '',
        ...run.results.map((r) => `- **\`${r.id}\` (run ${r.runIndex}/${runCount})** (\`lawofux\`=${r.skillPosition}, winner: **${r.winner}**): ${r.rationale}`),
        '',
      );
    }
  }

  return lines.join('\n').trimEnd();
}

async function main() {
  const { values: opts } = parseArgs({
    options: {
      model: { type: 'string', default: 'gemini-4-hydrogen-low' },
      judge: { type: 'string', default: 'claude-sonnet-5-5-low' },
      effort: { type: 'string', default: 'low' },
      matrix: { type: 'boolean', default: false },
      suite: { type: 'string', default: 'all' },
      runs: { type: 'string', default: '1' },
      timeout: { type: 'string', default: '150' },
      out: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (opts.help) {
    console.log('Usage: node evals/blind_benchmark.mjs [--matrix] [--suite core|hard|all] [--runs <N>] [--model <name>] [--judge <name>] [--effort low|medium|high] [--timeout 150] [--out evals/blind-benchmark-report.md] [--dry-run]');
    return;
  }

  if (!['core', 'hard', 'all'].includes(opts.suite)) {
    throw new Error(`Invalid --suite "${opts.suite}". Expected core, hard, or all.`);
  }
  const runCount = Number(opts.runs);
  if (!Number.isInteger(runCount) || runCount < 1) {
    throw new Error(`Invalid --runs "${opts.runs}". Expected an integer >= 1.`);
  }

  const allFixtures = JSON.parse(readUtf8('evals/defect_fixtures.json')).fixtures;
  const fixtures = allFixtures.filter((f) => opts.suite === 'all' || (f.suite || 'core') === opts.suite);
  if (fixtures.length === 0) throw new Error(`No fixtures matched --suite "${opts.suite}".`);

  const skillMd = readUtf8('SKILL.md');
  const extReadme = readUtf8('extensions/README.md');
  const timeoutSec = Math.max(30, Number(opts.timeout) || 150);
  const inferredEffort = opts.model.match(EFFORT_SUFFIX_RE)?.[0]?.slice(1).toLowerCase() || opts.effort;
  const specs = opts.matrix ? DEFAULT_MATRIX : [{ model: opts.model, effort: inferredEffort, judge: opts.judge }];

  if (opts['dry-run']) {
    for (const f of fixtures) {
      const bundle = loadSkillBundle(f, skillMd, extReadme);
      buildReviewPrompt(f, '');
      buildReviewPrompt(f, bundle);
    }
    const totDefects = fixtures.reduce((a, f) => a + f.groundTruthDefects.length, 0);
    console.log(JSON.stringify({
      dryRun: true,
      suite: opts.suite,
      runs: runCount,
      specs: specs.length,
      fixtures: fixtures.map((f) => ({ id: f.id, suite: f.suite || 'core', defects: f.groundTruthDefects.length, refs: f.refs, extend: f.extend })),
      totalPairedEvals: specs.length * fixtures.length * runCount,
      totalDefectChecks: specs.length * totDefects * runCount,
    }, null, 2));
    return;
  }

  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'lawofux-blind-'));
  const specRuns = [];
  try {
    for (const spec of specs) {
      specRuns.push(await runSpec(spec, fixtures, skillMd, extReadme, timeoutSec, cwd, runCount));
    }
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }

  const report = formatReport({
    specRuns,
    fixtures,
    opts,
    runCount,
    dateStr: new Date().toISOString().slice(0, 10),
  });
  if (opts.out) fs.writeFileSync(opts.out, `${report}\n`, 'utf8');
  console.log(report);
}

main().catch((err) => {
  console.error(`Blind benchmark failed: ${err.message}`);
  process.exit(1);
});
