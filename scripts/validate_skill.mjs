#!/usr/bin/env node
/**
 * Zero-dependency repository validator for the lawofux Agent Skill.
 * Validates SKILL.md frontmatter, agents/openai.yaml icons, hygiene (.DS_Store & personal paths),
 * relative Markdown links + Unicode heading anchors, and evals/cases.json schema.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const IGNORED_DIRS = new Set(['.git', '.a5c', 'graphify-out', 'node_modules', '__pycache__', '.pytest_cache']);
const BINARY_EXTS = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf', '.woff', '.woff2', '.zip']);

// Constructed dynamically so this validator file never embeds literal personal path prefixes.
const PERSONAL_PATH_RE = new RegExp(
  '(?:^|[^\\w])(?:/(?:' + 'U' + 'sers|' + 'ho' + 'me)/|[A-Za-z]:\\\\' + 'U' + 'sers\\\\)',
  'g',
);

const errors = [];
const fail = (msg) => errors.push(msg);

function rel(filePath) {
  return path.relative(ROOT, filePath).split(path.sep).join('/');
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      walkFiles(path.join(dir, entry.name), out);
    } else {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function stripFencedCode(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let fence = null;

  for (const line of lines) {
    const openMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (!fence && openMatch) {
      fence = openMatch[1][0].repeat(openMatch[1].length);
      kept.push('');
      continue;
    }
    if (fence && new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`).test(line)) {
      fence = null;
      kept.push('');
      continue;
    }
    kept.push(fence ? '' : line);
  }
  return kept.join('\n');
}

function slugifyHeading(text) {
  const plain = text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim();

  return plain
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

const headingCache = new Map();
function getHeadingAnchors(mdPath) {
  if (headingCache.has(mdPath)) return headingCache.get(mdPath);

  const raw = fs.readFileSync(mdPath, 'utf8');
  const clean = stripFencedCode(raw);
  const slugs = new Set();
  const counts = new Map();

  for (const line of clean.split(/\r?\n/)) {
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);
    if (match) {
      const base = slugifyHeading(match[1]);
      if (!base) continue;
      const seen = counts.get(base) || 0;
      counts.set(base, seen + 1);
      slugs.add(seen === 0 ? base : `${base}-${seen}`);
    }

    for (const htmlAnchor of line.matchAll(/<a\s+[^>]*(?:id|name)=["']([^"']+)["']/gi)) {
      slugs.add(htmlAnchor[1].normalize('NFC'));
    }
  }

  headingCache.set(mdPath, slugs);
  return slugs;
}

// 1. Validate SKILL.md YAML frontmatter
function validateSkillFrontmatter() {
  const skillPath = path.join(ROOT, 'SKILL.md');
  if (!fs.existsSync(skillPath)) {
    fail('Missing SKILL.md');
    return;
  }
  const content = fs.readFileSync(skillPath, 'utf8');
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    fail('SKILL.md is missing valid YAML frontmatter delimited by ---');
    return;
  }
  const fm = match[1];
  if (!/^name:\s*lawofux\s*$/m.test(fm)) {
    fail('SKILL.md frontmatter must declare `name: lawofux`');
  }
  const descMatch = fm.match(/^description:\s*(.*)$/m);
  if (!descMatch) {
    fail('SKILL.md frontmatter must declare `description:`');
  } else {
    const inlineVal = descMatch[1].trim();
    const isBlockScalar = /^[>|][-+]?$/.test(inlineVal);
    if (isBlockScalar) {
      const afterDesc = fm.slice(descMatch.index + descMatch[0].length);
      const hasBody = /^\r?\n[ \t]+\S/m.test(afterDesc);
      if (!hasBody) fail('SKILL.md frontmatter `description:` block scalar is empty');
    } else if (!inlineVal) {
      fail('SKILL.md frontmatter `description:` is empty');
    }
  }
}

// 2. Validate agents/openai.yaml icon paths
function validateOpenAiYaml() {
  const yamlPath = path.join(ROOT, 'agents', 'openai.yaml');
  if (!fs.existsSync(yamlPath)) {
    fail('Missing agents/openai.yaml');
    return;
  }
  const content = fs.readFileSync(yamlPath, 'utf8');
  const iconMatches = [...content.matchAll(/^\s*(icon_[a-z0-9_]+):\s*(.+?)\s*$/gm)];
  if (iconMatches.length === 0) {
    fail('agents/openai.yaml declares no icon_* paths');
    return;
  }
  for (const [, key, rawVal] of iconMatches) {
    const iconRel = rawVal.replace(/^['"]|['"]$/g, '').trim();
    const iconAbs = path.resolve(ROOT, iconRel);
    if (!fs.existsSync(iconAbs)) {
      fail(`agents/openai.yaml ${key} target does not exist: ${iconRel}`);
    }
  }
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 3. Validate workspace hygiene (.DS_Store and personal path leaks)
function validateHygiene(allFiles) {
  const currentUser = process.env.USER || process.env.USERNAME || '';
  const isMachineHandle = /^(?:0x[0-9a-f]{4,}|(?=.*[a-z])(?=.*\d)[a-z0-9._-]{6,})$/i.test(currentUser);
  const handleRe = isMachineHandle ? new RegExp(`\\b${escapeRegExp(currentUser)}\\b`) : null;

  for (const filePath of allFiles) {
    const name = path.basename(filePath);
    if (name === '.DS_Store') {
      fail(`Forbidden .DS_Store file found: ${rel(filePath)}`);
      continue;
    }

    const ext = path.extname(filePath).toLowerCase();
    if (BINARY_EXTS.has(ext)) continue;

    const text = fs.readFileSync(filePath, 'utf8');
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      PERSONAL_PATH_RE.lastIndex = 0;
      if (PERSONAL_PATH_RE.test(line)) {
        fail(`Personal path prefix found in ${rel(filePath)}:${i + 1}`);
      }
      if (handleRe && handleRe.test(line)) {
        fail(`Personal username handle found in ${rel(filePath)}:${i + 1}`);
      }
    }
  }
}

// 4. Validate relative Markdown links and heading anchors
function validateMarkdownLinks(allFiles) {
  const mdFiles = allFiles.filter((f) => f.toLowerCase().endsWith('.md'));
  let linksChecked = 0;

  for (const mdPath of mdFiles) {
    const raw = fs.readFileSync(mdPath, 'utf8');
    const withoutFences = stripFencedCode(raw);
    const lines = withoutFences.split(/\r?\n/);

    for (let i = 0; i < lines.length; i++) {
      // Strip inline code spans so example links in backticks are ignored
      const line = lines[i].replace(/`[^`]*`/g, '');
      const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;

      for (const match of line.matchAll(linkRe)) {
        let target = match[1].trim();
        if (!target) continue;

        if (target.startsWith('<') && target.includes('>')) {
          target = target.slice(1, target.indexOf('>')).trim();
        } else {
          target = target.split(/\s+/)[0];
        }

        if (/^(?:https?:|mailto:|tel:|data:)/i.test(target)) continue;
        linksChecked += 1;

        const hashIdx = target.indexOf('#');
        const filePart = hashIdx === -1 ? target : target.slice(0, hashIdx);
        const anchorPart = hashIdx === -1 ? '' : target.slice(hashIdx + 1);

        let decodedFilePart = filePart;
        try {
          decodedFilePart = decodeURIComponent(filePart);
        } catch {
          fail(`Malformed URI encoding in link "${target}" at ${rel(mdPath)}:${i + 1}`);
          continue;
        }

        const resolvedTarget = decodedFilePart
          ? path.resolve(path.dirname(mdPath), decodedFilePart)
          : mdPath;

        if (!fs.existsSync(resolvedTarget)) {
          fail(`Broken relative link "${target}" at ${rel(mdPath)}:${i + 1}`);
          continue;
        }

        if (anchorPart && resolvedTarget.toLowerCase().endsWith('.md')) {
          let decodedAnchor = anchorPart;
          try {
            decodedAnchor = decodeURIComponent(anchorPart).normalize('NFC');
          } catch {
            fail(`Malformed anchor encoding "#${anchorPart}" at ${rel(mdPath)}:${i + 1}`);
            continue;
          }

          const anchors = getHeadingAnchors(resolvedTarget);
          if (!anchors.has(decodedAnchor)) {
            fail(
              `Missing heading anchor "#${decodedAnchor}" in ${rel(resolvedTarget)} (referenced from ${rel(mdPath)}:${i + 1})`,
            );
          }
        }
      }
    }
  }

  return { mdFiles: mdFiles.length, linksChecked };
}

// 5. Validate evals/cases.json
const VALID_EVAL_TYPES = new Set(['should_trigger', 'should_not_trigger', 'epistemic_guardrail']);

function validateEvalCases() {
  const casesPath = path.join(ROOT, 'evals', 'cases.json');
  if (!fs.existsSync(casesPath)) {
    fail('Missing evals/cases.json');
    return 0;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
  } catch (err) {
    fail(`Invalid JSON in evals/cases.json: ${err.message}`);
    return 0;
  }

  if (!data || !Array.isArray(data.cases) || data.cases.length === 0) {
    fail('evals/cases.json must contain a non-empty `cases` array');
    return 0;
  }

  const seenIds = new Set();
  for (let i = 0; i < data.cases.length; i++) {
    const c = data.cases[i];
    if (!c || typeof c !== 'object') {
      fail(`evals/cases.json cases[${i}] must be an object`);
      continue;
    }
    for (const field of ['id', 'type', 'prompt']) {
      if (typeof c[field] !== 'string' || !c[field].trim()) {
        fail(`evals/cases.json cases[${i}] is missing non-empty string field "${field}"`);
      }
    }
    if (typeof c.type === 'string' && c.type.trim() && !VALID_EVAL_TYPES.has(c.type)) {
      fail(
        `evals/cases.json cases[${i}] has invalid type "${c.type}" (expected one of: ${[...VALID_EVAL_TYPES].join(', ')})`,
      );
    }
    if (!c.expected || typeof c.expected !== 'object' || Array.isArray(c.expected)) {
      fail(`evals/cases.json cases[${i}] field "expected" must be an object`);
    } else if (typeof c.expected.trigger !== 'boolean') {
      fail(`evals/cases.json cases[${i}] field "expected.trigger" must be a boolean`);
    }
    if (typeof c.id === 'string' && c.id.trim()) {
      if (seenIds.has(c.id)) {
        fail(`Duplicate eval case id "${c.id}" in evals/cases.json`);
      }
      seenIds.add(c.id);
    }
  }

  return data.cases.length;
}

// 6. Validate extensions/*.md adapters have required non-empty sections and index links
const REQUIRED_EXTENSION_SECTIONS = [
  'detection',
  'component--token-rules',
  'framework-pitfalls',
  'verification',
];

function getH2SectionContentMap(mdPath) {
  const lines = fs.readFileSync(mdPath, 'utf8').split(/\r?\n/);
  const hasContent = new Map();
  let currentSlug = null;
  let fence = null;

  for (const line of lines) {
    const openMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (!fence && openMatch) {
      fence = openMatch[1][0].repeat(openMatch[1].length);
      if (currentSlug !== null) hasContent.set(currentSlug, true);
      continue;
    }
    if (fence && new RegExp(`^\\s*${fence[0]}{${fence.length},}\\s*$`).test(line)) {
      fence = null;
      continue;
    }
    if (!fence) {
      const h2 = line.match(/^##\s+(.+?)\s*#*\s*$/);
      if (h2) {
        currentSlug = slugifyHeading(h2[1]);
        if (currentSlug && !hasContent.has(currentSlug)) {
          hasContent.set(currentSlug, false);
        }
        continue;
      }
    }
    if (currentSlug !== null && line.trim().length > 0) {
      hasContent.set(currentSlug, true);
    }
  }

  return hasContent;
}

function validateExtensions() {
  const extDir = path.join(ROOT, 'extensions');
  if (!fs.existsSync(extDir)) return 0;

  const extReadmePath = path.join(extDir, 'README.md');
  const extReadmeText = fs.existsSync(extReadmePath)
    ? stripFencedCode(fs.readFileSync(extReadmePath, 'utf8'))
    : '';
  const skillPath = path.join(ROOT, 'SKILL.md');
  const skillText = fs.existsSync(skillPath)
    ? stripFencedCode(fs.readFileSync(skillPath, 'utf8'))
    : '';

  let adapterCount = 0;
  for (const entry of fs.readdirSync(extDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    if (entry.name === 'README.md') continue;
    const extPath = path.join(extDir, entry.name);
    const anchors = getHeadingAnchors(extPath);
    const isTemplate = entry.name === '_template.md';
    const h2Content = isTemplate ? null : getH2SectionContentMap(extPath);

    for (const req of REQUIRED_EXTENSION_SECTIONS) {
      if (!anchors.has(req)) {
        fail(`Extension ${rel(extPath)} is missing required heading anchor "#${req}"`);
      } else if (!isTemplate && !h2Content.get(req)) {
        fail(`Extension ${rel(extPath)} has empty required H2 section "#${req}"`);
      }
    }

    if (!isTemplate) {
      adapterCount += 1;
      const extLinkRe = new RegExp(`\\]\\(${escapeRegExp(entry.name)}(?:[#\\s][^)]*)?\\)`);
      if (!extLinkRe.test(extReadmeText)) {
        fail(`Extension ${rel(extPath)} is not linked in extensions/README.md as (${entry.name})`);
      }
      const skillLinkRe = new RegExp(`\\]\\(extensions/${escapeRegExp(entry.name)}(?:[#\\s][^)]*)?\\)`);
      if (!skillLinkRe.test(skillText)) {
        fail(`Extension ${rel(extPath)} is not linked in SKILL.md as (extensions/${entry.name})`);
      }
    }
  }
  return adapterCount;
}

// 7. Validate every file in examples/components/ is referenced in examples/README.md
function validateExamplesCatalog() {
  const componentsDir = path.join(ROOT, 'examples', 'components');
  const examplesReadmePath = path.join(ROOT, 'examples', 'README.md');
  if (!fs.existsSync(componentsDir)) {
    fail('Missing examples/components/ directory');
    return 0;
  }

  const readmeText = fs.existsSync(examplesReadmePath)
    ? stripFencedCode(fs.readFileSync(examplesReadmePath, 'utf8'))
    : '';
  if (!readmeText) {
    fail('Missing or empty examples/README.md');
  }

  let componentCount = 0;
  for (const entry of fs.readdirSync(componentsDir, { withFileTypes: true })) {
    if (!entry.isFile() || entry.name.startsWith('.')) continue;
    componentCount += 1;
    const linkRe = new RegExp(`\\]\\(components/${escapeRegExp(entry.name)}(?:[#\\s][^)]*)?\\)`);
    if (!linkRe.test(readmeText)) {
      fail(
        `Example component examples/components/${entry.name} is not linked in examples/README.md as (components/${entry.name})`,
      );
    }
  }
  if (componentCount === 0) {
    fail('examples/components/ must contain at least one component example');
  }
  return componentCount;
}

const allFiles = walkFiles(ROOT);
validateSkillFrontmatter();
validateOpenAiYaml();
validateHygiene(allFiles);
const { mdFiles, linksChecked } = validateMarkdownLinks(allFiles);
const evalCount = validateEvalCases();
const extensionCount = validateExtensions();
const componentCount = validateExamplesCatalog();

if (errors.length > 0) {
  console.error(`Skill validation FAILED (${errors.length} error${errors.length === 1 ? '' : 's'}):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Skill validation PASSED: ${allFiles.length} files, ${mdFiles} markdown docs, ${linksChecked} relative links, ${evalCount} eval cases, ${extensionCount} extensions, ${componentCount} components.`,
);
