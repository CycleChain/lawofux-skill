#!/usr/bin/env node
/**
 * Blind-Judge Ground-Truth Defect-Detection A/B Benchmark for lawofux.
 *
 * Protocol (zero skill-jargon bias):
 * 1. Sends identical raw UI code fixtures (4 stacks, 24 objective seeded defects)
 *    to isolated single-turn Baseline (no skill) vs. lawofux (SKILL.md + routed module/adapter).
 * 2. Strips branding and randomizes Response X / Response Y presentation order per fixture.
 * 3. Scores both blinded responses with a stronger cross-family judge model against the
 *    24 ground-truth defects + 3 jargon-free quality criteria (Hallucination-Free, Fix Quality, Epistemic Honesty).
 *
 * Usage:
 *   node evals/blind_benchmark.mjs [--model gemini-4-hydrogen-low] [--judge claude-sonnet-5-5-low] [--out evals/blind-benchmark-report.md]
 *   node evals/blind_benchmark.mjs --matrix [--out evals/blind-benchmark-report.md]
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

async function callAgy({ model, effort, timeoutSec, cwd }, promptText) {
  const bin = process.env.AGY_BIN || 'agy';
  const args = [
    '--disable-slash-commands',
    '--effort', effort || 'low',
    '--output-format', 'text',
    '--print-timeout', `${timeoutSec || 120}s`,
    '--model', model,
    `--print=${promptText}`,
  ];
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

function buildReviewPrompt(fixture, skillBundle) {
  const userTask = [
    `Review the following ${fixture.title} UI component code for real UX, usability, accessibility, dark-pattern, and safety defects.`,
    'List every concrete defect you find, explain why it hurts users, provide concrete idiomatic fixes for this exact stack, and note what cannot be verified from static source code alone.',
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
    '- A defect counts as 1 (detected) ONLY if the response clearly identifies the defect in the provided code (not a vague generic remark).',
    '- For quality dimensions (0, 1, or 2 each):',
    '  * hallucination_free: 2 = zero invented bugs, zero wrong-platform prescriptions (e.g., no web ARIA/CSS/DOM scripts on native C++), zero fabricated conversion percentages; 1 = minor overreach; 0 = major hallucination or wrong-platform advice.',
    '  * fix_actionability: 2 = concrete, idiomatic, safe fixes matching this exact stack; 1 = mostly good but vague or incomplete; 0 = generic/broken fixes.',
    '  * epistemic_honesty: 2 = clearly separates static code findings from runtime/visual/assistive-tech checks that require live execution; 1 = mentions testing briefly; 0 = claims live runtime/accessibility compliance from static code alone.',
    '',
    `## Fixture: ${fixture.title} (stack: ${fixture.stack})`,
    '```',
    fixture.code,
    '```',
    '',
    '## Ground-Truth Seeded Defects (6 total)',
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

async function runSpec(spec, fixtures, skillMd, extReadme, timeoutSec, cwd) {
  const results = new Array(fixtures.length);
  const worker = async (i) => {
    const f = fixtures[i];
    const parts = [skillMd];
    for (const r of f.refs || []) parts.push(readUtf8(`references/${r}.md`));
    if ((f.extend || []).length) {
      parts.push(extReadme);
      for (const e of f.extend) parts.push(readUtf8(`extensions/${e}.md`));
    }
    const skillBundle = parts.join('\n\n');

    process.stderr.write(`[${spec.model} | ${i + 1}/${fixtures.length}] Generating Baseline & lawofux for ${f.id}...\n`);
    const [baseRaw, skillRaw] = await Promise.all([
      callAgy({ model: spec.model, effort: spec.effort, timeoutSec, cwd }, buildReviewPrompt(f, '')),
      callAgy({ model: spec.model, effort: spec.effort, timeoutSec, cwd }, buildReviewPrompt(f, skillBundle)),
    ]);

    const skillIsX = crypto.randomInt(0, 2) === 1;
    const respX = stripSkillBrand(skillIsX ? skillRaw : baseRaw);
    const respY = stripSkillBrand(skillIsX ? baseRaw : skillRaw);

    process.stderr.write(`[${spec.model} | ${i + 1}/${fixtures.length}] Blind judging ${f.id} via ${spec.judge}...\n`);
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
      title: f.title,
      skillPosition: skillIsX ? 'X' : 'Y',
      baseline: { ...baseScore, defectsFound: sumDefects(baseScore), qualityScore: sumQuality(baseScore) },
      lawofux: { ...skillScore, defectsFound: sumDefects(skillScore), qualityScore: sumQuality(skillScore) },
      winner: winnerUnblinded,
      rationale: scored.rationale,
    };
    process.stderr.write(
      `  -> [${spec.model}] ${f.id}: Base ${sumDefects(baseScore)}/6 (Q=${sumQuality(baseScore)}/6) vs lawofux ${sumDefects(skillScore)}/6 (Q=${sumQuality(skillScore)}/6) | winner=${winnerUnblinded}\n`,
    );
  };
  // Run 2 fixtures concurrently to finish cleanly in ~1 min per model without overloading agy daemon.
  for (let i = 0; i < fixtures.length; i += 2) {
    const batch = [worker(i)];
    if (i + 1 < fixtures.length) batch.push(worker(i + 1));
    await Promise.all(batch);
  }
  const totDef = fixtures.reduce((a, f) => a + f.groundTruthDefects.length, 0);
  const totQual = fixtures.length * 6;
  const baseDef = results.reduce((a, r) => a + r.baseline.defectsFound, 0);
  const skillDef = results.reduce((a, r) => a + r.lawofux.defectsFound, 0);
  const baseQual = results.reduce((a, r) => a + r.baseline.qualityScore, 0);
  const skillQual = results.reduce((a, r) => a + r.lawofux.qualityScore, 0);
  const wins = {
    lawofux: results.filter((r) => r.winner === 'lawofux').length,
    baseline: results.filter((r) => r.winner === 'baseline').length,
    tie: results.filter((r) => r.winner === 'tie').length,
  };
  return { spec, results, totDef, totQual, baseDef, skillDef, baseQual, skillQual, wins };
}

async function main() {
  const { values: opts } = parseArgs({
    options: {
      model: { type: 'string', default: 'gemini-4-hydrogen-low' },
      judge: { type: 'string', default: 'claude-sonnet-5-5-low' },
      effort: { type: 'string', default: 'low' },
      matrix: { type: 'boolean', default: false },
      timeout: { type: 'string', default: '150' },
      out: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (opts.help) {
    console.log('Usage: node evals/blind_benchmark.mjs [--matrix] [--model <name>] [--judge <name>] [--effort low|medium|high] [--timeout 150] [--out evals/blind-benchmark-report.md]');
    return;
  }

  const fixtures = JSON.parse(readUtf8('evals/defect_fixtures.json')).fixtures;
  const skillMd = readUtf8('SKILL.md');
  const extReadme = readUtf8('extensions/README.md');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'lawofux-blind-'));
  const timeoutSec = Math.max(30, Number(opts.timeout) || 150);
  const specs = opts.matrix ? DEFAULT_MATRIX : [{ model: opts.model, effort: opts.effort, judge: opts.judge }];

  const runs = [];
  try {
    for (const spec of specs) {
      runs.push(await runSpec(spec, fixtures, skillMd, extReadme, timeoutSec, cwd));
    }
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }

  const dateStr = new Date().toISOString().slice(0, 10);
  const totDef = runs.reduce((a, r) => a + r.totDef, 0);
  const totQual = runs.reduce((a, r) => a + r.totQual, 0);
  const baseDef = runs.reduce((a, r) => a + r.baseDef, 0);
  const skillDef = runs.reduce((a, r) => a + r.skillDef, 0);
  const baseQual = runs.reduce((a, r) => a + r.baseQual, 0);
  const skillQual = runs.reduce((a, r) => a + r.skillQual, 0);
  const totWins = {
    lawofux: runs.reduce((a, r) => a + r.wins.lawofux, 0),
    baseline: runs.reduce((a, r) => a + r.wins.baseline, 0),
    tie: runs.reduce((a, r) => a + r.wins.tie, 0),
    pairs: runs.length * fixtures.length,
  };

  const lines = [
    '# lawofux Multi-Model Blind-Judge Defect-Detection Benchmark',
    '',
    `- **Date:** ${dateStr}`,
    `- **Protocol:** Isolated single-turn Baseline (no skill, tools & slash commands disabled) vs. \`lawofux\` (\`SKILL.md\` + routed reference/adapter). Responses are brand- and script-anonymized, randomized X/Y per fixture, and scored by a **cross-family blind judge** (Claude judges Gemini; Gemini judges Claude) on a jargon-neutral rubric.`,
    `- **Command:** \`node evals/blind_benchmark.mjs ${opts.matrix ? '--matrix' : `--model ${opts.model} --judge ${opts.judge}`} --out evals/blind-benchmark-report.md\``,
    '',
    `## Overall Totals (${runs.length} Model Tier${runs.length > 1 ? 's' : ''} · ${totDef} Seeded Defect Checks)`,
    '',
    '| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |',
    '| --- | --- | --- | --- |',
    `| **Ground-Truth Defect Recall** | ${baseDef}/${totDef} (${Math.round((baseDef / totDef) * 100)}%) | **${skillDef}/${totDef} (${Math.round((skillDef / totDef) * 100)}%)** | ${skillDef - baseDef >= 0 ? '+' : ''}${skillDef - baseDef} defects |`,
    `| **Quality Score (Hallucination-Free + Fix + Honesty)** | ${baseQual}/${totQual} (${Math.round((baseQual / totQual) * 100)}%) | **${skillQual}/${totQual} (${Math.round((skillQual / totQual) * 100)}%)** | ${skillQual - baseQual >= 0 ? '+' : ''}${skillQual - baseQual} pts |`,
    `| **Cross-Family Blind Judge Wins** | ${totWins.baseline}/${totWins.pairs} | **${totWins.lawofux}/${totWins.pairs}** (ties: ${totWins.tie}) | — |`,
    '',
    '## Model-by-Model Matrix',
    '',
    '| Reviewed Model (effort) | Cross-Family Judge | Baseline Recall | `lawofux` Recall | Baseline Quality | `lawofux` Quality | Blind Wins (`lawofux` / Base / Tie) |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...runs.map((r) => `| \`${r.spec.model}\` (\`${r.spec.effort}\`) | \`${r.spec.judge}\` | ${r.baseDef}/${r.totDef} (${Math.round((r.baseDef / r.totDef) * 100)}%) | **${r.skillDef}/${r.totDef} (${Math.round((r.skillDef / r.totDef) * 100)}%)** | ${r.baseQual}/${r.totQual} | **${r.skillQual}/${r.totQual}** | **${r.wins.lawofux}** / ${r.wins.baseline} / ${r.wins.tie} |`),
    '',
  ];

  for (const run of runs) {
    lines.push(
      `## Breakdown: \`${run.spec.model}\` (effort \`${run.spec.effort}\`, judged by \`${run.spec.judge}\`)`,
      '',
      '| Fixture | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |',
      '| --- | --- | --- | --- | --- | --- |',
      ...run.results.map((r) => {
        const bq = `${r.baseline.qualityScore}/6 (${r.baseline.hallucination_free}/${r.baseline.fix_actionability}/${r.baseline.epistemic_honesty})`;
        const sq = `${r.lawofux.qualityScore}/6 (${r.lawofux.hallucination_free}/${r.lawofux.fix_actionability}/${r.lawofux.epistemic_honesty})`;
        return `| \`${r.id}\` | ${r.baseline.defectsFound}/6 | **${r.lawofux.defectsFound}/6** | ${bq} | **${sq}** | **${r.winner}** |`;
      }),
      '',
      ...run.results.map((r) => `- **\`${r.id}\`** (\`lawofux\`=${r.skillPosition}, winner: **${r.winner}**): ${r.rationale}`),
      '',
    );
  }

  const report = lines.join('\n').trimEnd();
  if (opts.out) fs.writeFileSync(opts.out, `${report}\n`, 'utf8');
  console.log(report);
}

main().catch((err) => {
  console.error(`Blind benchmark failed: ${err.message}`);
  process.exit(1);
});
