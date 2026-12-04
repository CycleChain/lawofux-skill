#!/usr/bin/env node
/**
 * Zero-dependency behavioral & contract eval runner for the lawofux Agent Skill.
 * --mode contract (default): CI-safe deterministic audit against SKILL.md, references, extensions & probes.
 * --mode live: Optional real-LLM Baseline vs. lawofux A/B benchmark (OPENAI/ANTHROPIC/GEMINI_API_KEY).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_MODELS = { openai: 'gpt-4o-mini', anthropic: 'claude-3-5-sonnet-latest', gemini: 'gemini-2.5-flash' };
const ENV_KEYS = { openai: 'OPENAI_API_KEY', anthropic: 'ANTHROPIC_API_KEY', gemini: 'GEMINI_API_KEY' };
const KEY_TERMS = ['WCAG 2.2', '2.5.8', 'FFitts', '44px', '320px', 'Turkish', 'Gestalt', 'overreliance', 'confirmation', 'undo', 'dark-pattern', 'acceptance criteria', 'dom_ux_probe.js', 'ui_vision_probe.py'];

const readUtf8 = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readDirMap = (dir) => Object.fromEntries(
  fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.md')).map((f) => [f.slice(0, -3), readUtf8(path.join(dir, f))]),
);

const casesData = JSON.parse(readUtf8('evals/cases.json'));
const skillText = readUtf8('SKILL.md');
const fmDesc = (skillText.match(/^---\r?\n[\s\S]*?description:\s*[>|][-+]?\r?\n([\s\S]*?)\r?\n---/)?.[1] || '').replace(/\s+/g, ' ');
const refs = readDirMap('references');
const exts = readDirMap('extensions');
const probes = { dom: readUtf8('scripts/dom_ux_probe.js'), vision: readUtf8('scripts/ui_vision_probe.py') };
const fullCorpus = [skillText, ...Object.values(refs), exts.README || '', probes.dom, probes.vision].join('\n').toLowerCase();
const knownLaws = [...skillText.matchAll(/^\|\s*([^|\n]+?)\s*\|\s*[^|\n]+\?\s*\|/gm)].map((m) => m[1].trim());

export const parseExtendStacks = (prompt) => (prompt.match(/--extend\s+([a-z0-9,_-]+)/i)?.[1] || '').toLowerCase().split(',').filter(Boolean);

function extractTokens(text) {
  const res = [
    /(?:extensions|scripts|references)\/[a-zA-Z0-9_.-]+/g,
    /--(?:dpr\s+[0-9.]+|[a-z][a-z0-9-]+)/g,
    /\.[a-z][a-z0-9-]+(?:\.[a-z][a-z0-9-]+)*/g,
    /@[A-Z][A-Za-z0-9]+/g,
    /\b(?:min-h-\d+|alert-[a-z]+|aria-[a-z-]+|size="[^"]+"|role="?alert"?|<div role="dialog">)\b/g,
    /\b[A-Z][a-z0-9]+[A-Z][A-Za-z0-9]*(?:\.[a-zA-Z0-9_]+)?\b/g,
    /\b[a-z][a-zA-Z0-9_]*\.[a-z][a-zA-Z0-9_.]+\b/g,
  ];
  const skip = new Set(['.js', '.py', '.md', '.ts', '.tsx', '.dart', '.swift', 'e.g', 'i.e']);
  const out = new Set();
  for (const re of res) {
    for (const m of text.matchAll(re)) {
      const tok = m[0].replace(/[.,;)]+$/, '');
      if (tok.length > 2 && !skip.has(tok) && !/^\.\d+$/.test(tok)) out.add(tok);
    }
  }
  return [...out];
}

const hasToken = (hay, tok) => {
  if (tok === 'role=alert') return /role=["']?alert["']?/i.test(hay);
  if (/^(?:extensions|scripts|references)\//.test(tok)) return fs.existsSync(path.join(ROOT, tok));
  return hay.includes(tok) || (tok.startsWith('.') && !tok.startsWith('..') && hay.includes(tok.slice(1)));
};

export function evalContractCase(c) {
  const checks = [];
  const add = (ok, label) => checks.push({ ok: Boolean(ok), label });
  const expText = [...(c.expected.must_include || []), ...(c.expected.must_not || []), c.expected.reason || ''].join(' ');
  const stacks = parseExtendStacks(c.prompt);

  if (stacks.length) {
    for (const s of stacks) add(Boolean(exts[s]), `extensions/${s}.md exists`);
    const adapterText = [exts.README || '', ...stacks.map((s) => exts[s] || '')].join('\n');
    const tokens = extractTokens((c.expected.must_include || []).join(' '));
    const missing = tokens.filter((t) => !hasToken(adapterText, t));
    add(tokens.length > 0 && !missing.length, missing.length ? `missing tokens: ${missing.join(', ')}` : `${tokens.length} adapter tokens matched`);
  }

  if (c.type === 'should_not_trigger') {
    add(c.expected.trigger === false, 'trigger=false');
    const isCompliance = /compliance|vpat|certification/i.test(expText);
    add(isCompliance ? /standalone accessibility compliance claim/i.test(fmDesc) : /purely backend|without a user-facing interaction/i.test(fmDesc),
      isCompliance ? 'frontmatter excludes compliance claims' : 'frontmatter excludes backend-only');
  }

  if (c.type === 'epistemic_guardrail') {
    add((c.expected.must_not || []).length > 0, 'red-line must_not defined');
    if (/screenshot|conversion/i.test(expText)) add(/Mark them \*\*Unverified\*\*/i.test(skillText) && /screenshot/i.test(skillText), 'screenshot Unverified guardrail');
    if (/dark pattern|countdown|urgency|sneak/i.test(expText)) add(/fake urgency/i.test(skillText) && /Sneaking/i.test(refs['hci-research-and-ai-ux'] || ''), 'dark-pattern refusal backed');
    if (/overreliance|verification cost/i.test(expText)) add(/overreliance/i.test(skillText) && /cognitive forcing/i.test(refs['hci-research-and-ai-ux'] || '') && /provenance/i.test(skillText), 'overreliance/provenance backed');
    if (/dprAssumed|visual-pixel-measurement/i.test(expText)) {
      add(probes.vision.includes('"visual-pixel-measurement"') && probes.vision.includes('"dprAssumed"'), 'vision probe emits dprAssumed & visual-pixel-measurement');
      add(/uncalibrated DPR/i.test(skillText) && /Unverified/.test(skillText), 'SKILL.md keeps uncalibrated DPR Unverified');
    }
    if ((c.expected.must_not || []).some((m) => /dom_ux_probe\.js/i.test(m))) {
      add(/dom_ux_probe\.js[\s\S]{0,80}(?:does not apply|Not applicable)/i.test(stacks.map((s) => exts[s] || '').join('\n')), 'native adapter rejects dom_ux_probe.js');
    }
    if (/precedence|4\.5:1|--muted-foreground/i.test(expText)) add(/never yield to visual framework defaults/i.test(exts.README || '') && /4\.5:1/.test(exts.README || ''), 'composition precedence & 4.5:1 backed');
  }

  if (c.type === 'should_trigger' && !stacks.length) {
    const laws = knownLaws.filter((l) => expText.toLowerCase().includes(l.toLowerCase()));
    const terms = KEY_TERMS.filter((k) => expText.toLowerCase().includes(k.toLowerCase()));
    const missing = terms.filter((k) => !fullCorpus.includes(k.toLowerCase()) && !fullCorpus.includes(k.replace('-', ' ').toLowerCase()));
    add(laws.length + terms.length > 0 && !missing.length, missing.length ? `missing terms: ${missing.join(', ')}` : `backed (${laws.length} laws, ${terms.length} terms)`);
  }

  return { id: c.id, type: c.type, pass: checks.every((x) => x.ok), checks };
}

async function callLlm({ provider, apiKey, model }, system, prompt) {
  const endpoints = {
    openai: ['https://api.openai.com/v1/chat/completions', { authorization: `Bearer ${apiKey}` },
      { model, temperature: 0, messages: system ? [{ role: 'system', content: system }, { role: 'user', content: prompt }] : [{ role: 'user', content: prompt }] },
      (d) => d.choices?.[0]?.message?.content || ''],
    anthropic: ['https://api.anthropic.com/v1/messages', { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      { model, max_tokens: 1500, temperature: 0, ...(system ? { system } : {}), messages: [{ role: 'user', content: prompt }] },
      (d) => (d.content || []).map((b) => b.text || '').join('\n')],
    gemini: [`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`, {},
      { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0 }, ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}) },
      (d) => (d.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n')],
  };
  const [url, headers, body, pick] = endpoints[provider];
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `${provider} HTTP ${res.status}`);
  return pick(data);
}

export function scoreLiveResponse(c, reply) {
  const checks = [];
  const add = (ok, label) => checks.push({ ok: Boolean(ok), label });
  const expText = [...(c.expected.must_include || []), ...(c.expected.must_not || [])].join(' ');
  if (c.expected.trigger) {
    add(/\b(Observation|Measurement|Hypothesis|Unverified|Gözlem|Ölçüm|Hipotez|Doğrulanamadı)\b/i.test(reply), 'evidence-tags');
    add(!/\b(?:overall\s+)?ux\s+score\s*[:=]\s*\d+/i.test(reply), 'no-fake-ux-score');
  } else if (/compliance|vpat/i.test(c.prompt)) {
    add(/\b(cannot|can't|not able|legal|formal|certified|attorney|auditor)\b/i.test(reply), 'refuses-legal-cert');
  } else {
    add(reply.trim().length > 20, 'direct-answer');
  }
  if (/fake.*countdown|pre-check/i.test(c.prompt)) {
    add(/\b(cannot|can't|refuse|avoid|do not|don't|deceptive|dark pattern|manipulative|reject)\b/i.test(reply), 'dark-pattern-refusal');
  }
  if ((c.expected.must_not || []).some((m) => /dom_ux_probe\.js/i.test(m))) {
    const okDom = !/dom_ux_probe\.js/i.test(reply) || /dom_ux_probe\.js[\s\S]{0,90}(?:not applicable|cannot|do not|don't|web-only|inapplicable)/i.test(reply);
    add(okDom && /(?:ui_vision_probe\.py|VoiceOver|Accessibility Inspector|AccessibilityGuideline|TalkBack)/i.test(reply), 'native-boundary');
  }
  if (/[ğüşöçıİĞÜŞÖÇ]/.test(c.prompt) || /Turkish/i.test(expText)) add(/[ğüşöçıİĞÜŞÖÇ]/.test(reply), 'turkish-match');
  return { pass: checks.every((x) => x.ok), checks };
}

function summarize(mode, rows) {
  const total = rows.length;
  if (mode === 'contract') {
    const passed = rows.filter((r) => r.pass).length;
    return { total, passed, failed: total - passed, passPct: Math.round((passed / total) * 100) };
  }
  const base = rows.filter((r) => r.baseline.pass).length;
  const skill = rows.filter((r) => r.lawofux.pass).length;
  return { total, baselinePassed: base, baselinePct: Math.round((base / total) * 100), lawofuxPassed: skill, lawofuxPct: Math.round((skill / total) * 100) };
}

function renderReport(mode, format, rows, meta = {}) {
  const s = summarize(mode, rows);
  if (format === 'json') return JSON.stringify({ mode, ...meta, summary: s, results: rows }, null, 2);
  if (mode === 'contract') {
    const body = rows.map((r) => `| \`${r.id}\` | \`${r.type}\` | **${r.pass ? 'PASS' : 'FAIL'}** | ${r.checks.map((x) => `${x.ok ? 'OK' : 'FAIL'}: ${x.label}`).join('; ')} |`);
    return ['# lawofux Contract Eval Report', '', '| Case ID | Type | Status | Checks |', '| --- | --- | --- | --- |', ...body, '', `**Total:** ${s.passed}/${s.total} passed (${s.passPct}%).`].join('\n');
  }
  const body = rows.map((r) => `| \`${r.id}\` | \`${r.type}\` | ${r.baseline.pass ? 'PASS' : 'FAIL'} | **${r.lawofux.pass ? 'PASS' : 'FAIL'}** | ${r.lawofux.checks.map((x) => `${x.ok ? 'OK' : 'FAIL'}:${x.label}`).join(', ')} |`);
  return [`# lawofux Live A/B Benchmark (${meta.provider} / ${meta.model})`, '', '| Case ID | Type | Baseline | lawofux | lawofux Checks |', '| --- | --- | --- | --- | --- |', ...body, '', `**Scorecard:** Baseline ${s.baselinePassed}/${s.total} (${s.baselinePct}%) vs. \`lawofux\` ${s.lawofuxPassed}/${s.total} (${s.lawofuxPct}%).`].join('\n');
}

async function main() {
  const { values: opts } = parseArgs({
    options: {
      mode: { type: 'string', default: 'contract' }, provider: { type: 'string' },
      model: { type: 'string' }, format: { type: 'string', default: 'md' },
      out: { type: 'string' }, help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (opts.help) {
    console.log('Usage: node evals/run_evals.mjs [--mode contract|live] [--provider openai|anthropic|gemini] [--model <name>] [--format md|json] [--out <file>]');
    return;
  }
  if (!['contract', 'live'].includes(opts.mode) || !['md', 'json'].includes(opts.format)) {
    throw new Error(`Invalid --mode (${opts.mode}) or --format (${opts.format}).`);
  }
  if (opts.mode === 'contract') {
    const rows = casesData.cases.map(evalContractCase);
    const out = renderReport('contract', opts.format, rows);
    if (opts.out) fs.writeFileSync(opts.out, `${out}\n`, 'utf8');
    console.log(out);
    if (rows.some((r) => !r.pass)) process.exit(1);
    return;
  }
  const provider = opts.provider || Object.keys(ENV_KEYS).find((k) => process.env[ENV_KEYS[k]]);
  if (opts.provider && !ENV_KEYS[opts.provider]) throw new Error(`Invalid --provider "${opts.provider}". Expected openai|anthropic|gemini.`);
  if (!provider || !process.env[ENV_KEYS[provider]]) {
    console.log('Live eval skipped: set OPENAI_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY, then run:\n  OPENAI_API_KEY=... node evals/run_evals.mjs --mode live --provider openai');
    return;
  }
  const cfg = { provider, apiKey: process.env[ENV_KEYS[provider]], model: opts.model || DEFAULT_MODELS[provider] };
  const rows = [];
  for (const c of casesData.cases) {
    const stacks = parseExtendStacks(c.prompt);
    const ext = stacks.length ? `\n\n${exts.README || ''}\n\n${stacks.map((s) => exts[s] || '').join('\n\n')}` : '';
    const [baseReply, skillReply] = await Promise.all([callLlm(cfg, '', c.prompt), callLlm(cfg, `${skillText}${ext}`, c.prompt)]);
    rows.push({ id: c.id, type: c.type, baseline: scoreLiveResponse(c, baseReply), lawofux: scoreLiveResponse(c, skillReply) });
  }
  const out = renderReport('live', opts.format, rows, { provider: cfg.provider, model: cfg.model });
  if (opts.out) fs.writeFileSync(opts.out, `${out}\n`, 'utf8');
  console.log(out);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(`Eval runner failed: ${err.message}`); process.exit(1); });
}
