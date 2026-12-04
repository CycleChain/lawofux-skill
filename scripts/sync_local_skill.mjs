#!/usr/bin/env node
/**
 * Syncs the curated runtime payload of the lawofux skill into a local skills
 * directory and verifies byte parity, hygiene (.DS_Store), and relative Markdown links.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_DEST = path.join(os.homedir(), '.gemini', 'config', 'skills', 'lawofux');
const ALLOW_FILES = ['SKILL.md', 'assets/icon.svg', 'scripts/dom_ux_probe.js', 'scripts/ui_vision_probe.py'];
const ALLOW_DIRS = ['agents', 'references', 'extensions', 'examples'];
// Repo-only authoring validator linked from extensions/{README,_template}.md; omitted from installed mirrors.
const REPO_ONLY_LINKS = new Set(['scripts/validate_skill.mjs']);
const SKIP_NAMES = new Set(['.DS_Store', '__pycache__', '.pytest_cache']);
const USAGE = 'Usage: node scripts/sync_local_skill.mjs [--dest <dir>] [--check] [-h|--help]';

let values;
try {
  ({ values } = parseArgs({
    options: {
      dest: { type: 'string' },
      check: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  }));
} catch (err) {
  console.error(`${err.message}\n${USAGE}`);
  process.exit(1);
}

if (values.help) {
  console.log(`${USAGE}\n\nDefault --dest: ${DEFAULT_DEST}`);
  process.exit(0);
}

const dest = path.resolve(values.dest || DEFAULT_DEST);
const toPosix = (p) => p.split(path.sep).join('/');

function walk(dir, skipJunk = false, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipJunk && SKIP_NAMES.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, skipJunk, out);
    else out.push(full);
  }
  return out;
}

function collectPayload() {
  const files = [...ALLOW_FILES];
  for (const dir of ALLOW_DIRS) {
    for (const full of walk(path.join(ROOT, dir), true)) {
      files.push(toPosix(path.relative(ROOT, full)));
    }
  }
  return files.sort();
}

function cleanStaleJunk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name === '.DS_Store' || (entry.isDirectory() && entry.name === '__pycache__')) {
      fs.rmSync(full, { recursive: true, force: true });
    } else if (entry.isDirectory()) {
      cleanStaleJunk(full);
    }
  }
}

function stripFencedCode(md) {
  let fence = null;
  return md.split(/\r?\n/).map((line) => {
    const open = line.match(/^\s*(`{3,}|~{3,})/);
    if (!fence && open) { fence = open[1][0].repeat(open[1].length); return ''; }
    if (fence && new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`).test(line)) { fence = null; return ''; }
    return fence ? '' : line;
  }).join('\n');
}

function verifyDest(payload) {
  const errors = [];
  if (!fs.existsSync(dest)) return { errors: [`Destination directory does not exist: ${dest}`], linksChecked: 0 };

  for (const relPath of payload) {
    const dstPath = path.join(dest, relPath);
    if (!fs.existsSync(dstPath)) errors.push(`Missing file: ${relPath}`);
    else if (!fs.readFileSync(path.join(ROOT, relPath)).equals(fs.readFileSync(dstPath))) {
      errors.push(`Content mismatch: ${relPath}`);
    }
  }

  const destFiles = walk(dest);
  for (const f of destFiles) {
    if (path.basename(f) === '.DS_Store') errors.push(`Forbidden .DS_Store: ${toPosix(path.relative(dest, f))}`);
  }

  let linksChecked = 0;
  for (const mdPath of destFiles.filter((f) => f.toLowerCase().endsWith('.md'))) {
    const lines = stripFencedCode(fs.readFileSync(mdPath, 'utf8')).split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/`[^`]*`/g, '');
      for (const match of line.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
        let target = match[1].trim();
        if (!target) continue;
        target = target.startsWith('<') && target.includes('>')
          ? target.slice(1, target.indexOf('>')).trim()
          : target.split(/\s+/)[0];
        if (/^(?:https?:|mailto:|tel:|data:|#)/i.test(target)) continue;
        const filePart = target.split('#')[0];
        if (!filePart) continue;
        let decoded;
        try { decoded = decodeURIComponent(filePart); } catch {
          errors.push(`Malformed URI "${target}" at ${toPosix(path.relative(dest, mdPath))}:${i + 1}`);
          continue;
        }
        const resolved = path.resolve(path.dirname(mdPath), decoded);
        const relTarget = toPosix(path.relative(dest, resolved));
        if (REPO_ONLY_LINKS.has(relTarget)) continue;
        linksChecked += 1;
        if (relTarget.startsWith('..') || path.isAbsolute(relTarget) || !fs.existsSync(resolved)) {
          errors.push(`Broken relative link "${target}" at ${toPosix(path.relative(dest, mdPath))}:${i + 1}`);
        }
      }
    }
  }
  return { errors, linksChecked };
}

const payload = collectPayload();
if (!values.check) {
  if (dest === ROOT) {
    console.error('Refusing to sync into repository root.');
    process.exit(1);
  }
  fs.mkdirSync(dest, { recursive: true });
  cleanStaleJunk(dest);
  for (const relPath of payload) {
    const srcPath = path.join(ROOT, relPath);
    const dstPath = path.join(dest, relPath);
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    fs.copyFileSync(srcPath, dstPath);
    fs.chmodSync(dstPath, fs.statSync(srcPath).mode);
  }
}

const { errors, linksChecked } = verifyDest(payload);
if (errors.length > 0) {
  console.error(`Skill sync ${values.check ? 'check ' : ''}FAILED (${errors.length} error${errors.length === 1 ? '' : 's'}):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(
  values.check
    ? `Verified ${payload.length} files in ${dest}; ${linksChecked} relative links, 0 .DS_Store.`
    : `Synced ${payload.length} files to ${dest}; verified ${linksChecked} relative links, 0 .DS_Store.`,
);
