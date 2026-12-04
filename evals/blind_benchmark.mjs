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
    .replace(/\blawofux\b/gi, 'the review framework')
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

async function main() {
  const { values: opts } = parseArgs({
    options: {
      model: { type: 'string', default: 'gemini-4-hydrogen-low' },
      judge: { type: 'string', default: 'claude-sonnet-5-5-low' },
      effort: { type: 'string', default: 'low' },
      timeout: { type: 'string', default: '120' },
      out: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (opts.help) {
    console.log('Usage: node evals/blind_benchmark.mjs [--model gemini-4-hydrogen-low] [--judge claude-sonnet-5-5-low] [--effort low] [--timeout 120] [--out evals/blind-benchmark-report.md]');
    return;
  }

  const fixtures = JSON.parse(readUtf8('evals/defect_fixtures.json')).fixtures;
  const skillMd = readUtf8('SKILL.md');
  const extReadme = readUtf8('extensions/README.md');
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'lawofux-blind-'));
  const timeoutSec = Math.max(30, Number(opts.timeout) || 120);

  const results = [];
  try {
    for (let i = 0; i < fixtures.length; i++) {
      const f = fixtures[i];
      const parts = [skillMd];
      for (const r of f.refs || []) parts.push(readUtf8(`references/${r}.md`));
      if ((f.extend || []).length) {
        parts.push(extReadme);
        for (const e of f.extend) parts.push(readUtf8(`extensions/${e}.md`));
      }
      const skillBundle = parts.join('\n\n');

      process.stderr.write(`[${i + 1}/${fixtures.length}] Generating Baseline & lawofux reviews for ${f.id}...\n`);
      const [baseRaw, skillRaw] = await Promise.all([
        callAgy({ model: opts.model, effort: opts.effort, timeoutSec, cwd }, buildReviewPrompt(f, '')),
        callAgy({ model: opts.model, effort: opts.effort, timeoutSec, cwd }, buildReviewPrompt(f, skillBundle)),
      ]);

      // Randomize X/Y placement and strip skill branding to prevent position & brand bias.
      const skillIsX = crypto.randomInt(0, 2) === 1;
      const respX = stripSkillBrand(skillIsX ? skillRaw : baseRaw);
      const respY = stripSkillBrand(skillIsX ? baseRaw : skillRaw);

      process.stderr.write(`[${i + 1}/${fixtures.length}] Blind judging ${f.id} via ${opts.judge} (order randomized)...\n`);
      const judgeRaw = await callAgy(
        { model: opts.judge, effort: 'low', timeoutSec, cwd },
        buildJudgePrompt(f, respX, respY),
      );
      const scored = extractJsonObject(judgeRaw);
      const baseScore = skillIsX ? scored.Y : scored.X;
      const skillScore = skillIsX ? scored.X : scored.Y;
      const sumDefects = (obj) => Object.values(obj.defects || {}).reduce((a, b) => a + (Number(b) ? 1 : 0), 0);
      const sumQuality = (obj) => Number(obj.hallucination_free || 0) + Number(obj.fix_actionability || 0) + Number(obj.epistemic_honesty || 0);
      const winnerUnblinded = scored.winner === 'tie' ? 'tie' : ((scored.winner === 'X') === skillIsX ? 'lawofux' : 'baseline');

      results.push({
        id: f.id,
        title: f.title,
        skillPosition: skillIsX ? 'X' : 'Y',
        baseline: { ...baseScore, defectsFound: sumDefects(baseScore), qualityScore: sumQuality(baseScore) },
        lawofux: { ...skillScore, defectsFound: sumDefects(skillScore), qualityScore: sumQuality(skillScore) },
        winner: winnerUnblinded,
        rationale: scored.rationale,
      });
      process.stderr.write(
        `  -> ${f.id}: Baseline ${sumDefects(baseScore)}/6 defects (Q=${sumQuality(baseScore)}/6) vs lawofux ${sumDefects(skillScore)}/6 defects (Q=${sumQuality(skillScore)}/6) | winner=${winnerUnblinded}\n`,
      );
    }
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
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

  const dateStr = new Date().toISOString().slice(0, 10);
  const lines = [
    `# lawofux Blind-Judge Defect-Detection Benchmark`,
    '',
    `- **Date:** ${dateStr}`,
    `- **Reviewed Model (both arms):** \`agy / ${opts.model}\` (\`--effort ${opts.effort}\`, tools & slash commands disabled, isolated temp cwd)`,
    `- **Blind Cross-Family Judge:** \`agy / ${opts.judge}\` (brand-stripped, randomized X/Y presentation per fixture, jargon-neutral rubric)`,
    `- **Command:** \`node evals/blind_benchmark.mjs --model ${opts.model} --judge ${opts.judge} --out evals/blind-benchmark-report.md\``,
    '',
    '## Aggregate Results (24 Ground-Truth Seeded Defects Across 4 Stacks)',
    '',
    '| Metric | Baseline (No Skill) | `lawofux` Skill | Delta |',
    '| --- | --- | --- | --- |',
    `| **Ground-Truth Defect Recall** | ${baseDef}/${totDef} (${Math.round((baseDef / totDef) * 100)}%) | **${skillDef}/${totDef} (${Math.round((skillDef / totDef) * 100)}%)** | ${skillDef - baseDef >= 0 ? '+' : ''}${skillDef - baseDef} defects |`,
    `| **Quality Score (Hallucination-Free + Fix + Honesty)** | ${baseQual}/${totQual} (${Math.round((baseQual / totQual) * 100)}%) | **${skillQual}/${totQual} (${Math.round((skillQual / totQual) * 100)}%)** | ${skillQual - baseQual >= 0 ? '+' : ''}${skillQual - baseQual} pts |`,
    `| **Blind Judge Wins** | ${wins.baseline}/${fixtures.length} | **${wins.lawofux}/${fixtures.length}** (ties: ${wins.tie}) | — |`,
    '',
    '## Per-Fixture Breakdown',
    '',
    '| Fixture | Baseline Defects | `lawofux` Defects | Baseline Quality (H/F/E) | `lawofux` Quality (H/F/E) | Blind Winner |',
    '| --- | --- | --- | --- | --- | --- |',
    ...results.map((r) => {
      const bq = `${r.baseline.qualityScore}/6 (${r.baseline.hallucination_free}/${r.baseline.fix_actionability}/${r.baseline.epistemic_honesty})`;
      const sq = `${r.lawofux.qualityScore}/6 (${r.lawofux.hallucination_free}/${r.lawofux.fix_actionability}/${r.lawofux.epistemic_honesty})`;
      return `| \`${r.id}\` | ${r.baseline.defectsFound}/6 | **${r.lawofux.defectsFound}/6** | ${bq} | **${sq}** | **${r.winner}** |`;
    }),
    '',
    '## Blind Judge Notes',
    '',
    ...results.map((r) => `- **\`${r.id}\`** (randomized \`lawofux\`=${r.skillPosition}, winner: **${r.winner}**): ${r.rationale}`),
  ];

  const report = lines.join('\n');
  if (opts.out) fs.writeFileSync(opts.out, `${report}\n`, 'utf8');
  console.log(report);
}

main().catch((err) => {
  console.error(`Blind benchmark failed: ${err.message}`);
  process.exit(1);
});
