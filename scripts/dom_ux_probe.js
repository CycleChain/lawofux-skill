/**
 * Zero-dependency DOM UX & Accessibility Probe.
 *
 * Dual-mode UMD/IIFE bundle (no package.json required):
 * - Classic browser `<script src="dom_ux_probe.js">`, DevTools console paste, or
 *   Playwright/ego-browser `page.evaluate(...)` (attaches `globalThis.DomUxProbe`
 *   and `globalThis.runDomUxProbe`).
 * - Node 20/22 ESM (`import { ... } from './dom_ux_probe.js'`) or CommonJS (`require`).
 */
(function (globalScope) {
  'use strict';

  const SCHEMA_VERSION = '1.0';
  const EVIDENCE_MEASURED = 'dom-runtime-measurement';
  const EVIDENCE_HEURISTIC = 'dom-heuristic-warning';

  const INTERACTIVE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button',
    'summary',
    'input:not([type="hidden"])',
    'select',
    'textarea',
    '[role="button"]',
    '[role="link"]',
    '[role="checkbox"]',
    '[role="radio"]',
    '[role="switch"]',
    '[role="tab"]',
    '[role="menuitem"]',
    '[role="option"]',
    '[role="combobox"]',
    '[role="slider"]',
    '[contenteditable="true"]',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  const FORM_CONTROL_SELECTOR = [
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"])',
    'select',
    'textarea',
  ].join(', ');

  const IGNORED_TEXT_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'TITLE', 'DESC']);
  const INLINE_WRAPPER_TAGS = new Set(['SPAN', 'EM', 'STRONG', 'SMALL', 'CITE', 'B', 'I', 'CODE', 'MARK', 'ABBR']);
  const NON_AUTH_INPUT_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'image', 'checkbox', 'radio', 'range', 'color', 'file']);
  const AUTH_AUTOCOMPLETE_RE = /\b(?:current-password|new-password|one-time-code|username)\b/i;
  const AUTH_FIELD_RE = /(?:pass(?:word|code)?|otp|totp|2fa|mfa|pin|auth|login|email|user(?:name)?)/i;
  const BG_IMAGE_RE = /(?:url|gradient)\s*\(/i;
  const ZERO_LEN_RE = /^0(?:\.0+)?(?:[a-z%]+)?$/i;

  const WHITE = { r: 255, g: 255, b: 255, a: 1 };
  const TRANSPARENT = { r: 0, g: 0, b: 0, a: 0 };
  const EPSILON = 1e-9;
  const canvasCache = new WeakMap();

  function tagUpper(el) {
    return typeof el?.tagName === 'string' ? el.tagName.toUpperCase() : '';
  }

  function snapChannel(v) {
    const clamped = Math.min(255, Math.max(0, v));
    const rounded = Math.round(clamped);
    const out = Math.abs(clamped - rounded) < 1e-6 ? rounded : clamped;
    return out === 0 ? 0 : out;
  }

  function parseChannel(token) {
    const isPct = token.endsWith('%');
    const num = Number(isPct ? token.slice(0, -1) : token);
    if (!Number.isFinite(num)) return null;
    const val = isPct ? (num / 100) * 255 : num;
    if (val < 0 || val > 255) return null;
    return val;
  }

  function parseAlpha(token) {
    const isPct = token.endsWith('%');
    const num = Number(isPct ? token.slice(0, -1) : token);
    if (!Number.isFinite(num)) return null;
    const val = isPct ? num / 100 : num;
    if (val < 0 || val > 1) return null;
    return val;
  }

  function parseHue(token) {
    const m = token.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(deg|rad|grad|turn)?$/i);
    if (!m) return null;
    const num = Number(m[1]);
    if (!Number.isFinite(num)) return null;
    const unit = (m[2] || 'deg').toLowerCase();
    let deg = num;
    if (unit === 'rad') deg = num * (180 / Math.PI);
    else if (unit === 'grad') deg = num * 0.9;
    else if (unit === 'turn') deg = num * 360;
    return ((deg % 360) + 360) % 360;
  }

  function parsePercentOrHundred(token, requirePct) {
    const isPct = token.endsWith('%');
    if (requirePct && !isPct) return null;
    const num = Number(isPct ? token.slice(0, -1) : token);
    if (!Number.isFinite(num) || num < 0 || num > 100) return null;
    return num / 100;
  }

  function splitColorArgs(inner) {
    if (inner.includes(',')) {
      if (inner.includes('/')) return null;
      const parts = inner.split(',').map((p) => p.trim());
      if ((parts.length !== 3 && parts.length !== 4) || parts.some((p) => !p)) return null;
      return { channels: parts.slice(0, 3), alpha: parts.length === 4 ? parts[3] : null, comma: true };
    }
    const slashParts = inner.split('/').map((p) => p.trim());
    if (slashParts.length > 2) return null;
    const channels = slashParts[0].split(/\s+/).filter(Boolean);
    if (channels.length !== 3) return null;
    if (slashParts.length === 2) {
      if (!slashParts[1] || /\s/.test(slashParts[1])) return null;
      return { channels, alpha: slashParts[1], comma: false };
    }
    return { channels, alpha: null, comma: false };
  }

  /**
   * Parse CSS hex (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`), `rgb()`/`rgba()`,
   * and `hsl()`/`hsla()` (CSS Color 3 comma and Color 4 space/slash syntax).
   * Returns `{ r, g, b, a }` or `null` for unparseable/transparent keyword values.
   */
  function parseColor(str) {
    if (typeof str !== 'string') return null;
    const s = str.trim().toLowerCase();
    if (!s || s === 'transparent') return null;

    if (s.startsWith('#')) {
      const hex = s.slice(1);
      if (!/^[0-9a-f]+$/.test(hex)) return null;
      if (hex.length === 3 || hex.length === 4) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
        return { r, g, b, a };
      }
      if (hex.length === 6 || hex.length === 8) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
        return { r, g, b, a };
      }
      return null;
    }

    const rgbMatch = s.match(/^rgba?\(([^)]+)\)$/);
    if (rgbMatch) {
      const args = splitColorArgs(rgbMatch[1].trim());
      if (!args) return null;
      const r = parseChannel(args.channels[0]);
      const g = parseChannel(args.channels[1]);
      const b = parseChannel(args.channels[2]);
      if (r === null || g === null || b === null) return null;
      const a = args.alpha === null ? 1 : parseAlpha(args.alpha);
      if (a === null) return null;
      return { r, g, b, a };
    }

    const hslMatch = s.match(/^hsla?\(([^)]+)\)$/);
    if (hslMatch) {
      const args = splitColorArgs(hslMatch[1].trim());
      if (!args) return null;
      const h = parseHue(args.channels[0]);
      const sat = parsePercentOrHundred(args.channels[1], args.comma);
      const lit = parsePercentOrHundred(args.channels[2], args.comma);
      if (h === null || sat === null || lit === null) return null;
      const a = args.alpha === null ? 1 : parseAlpha(args.alpha);
      if (a === null) return null;

      const c = (1 - Math.abs(2 * lit - 1)) * sat;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = lit - c / 2;
      let r1 = 0;
      let g1 = 0;
      let b1 = 0;
      if (h < 60) [r1, g1, b1] = [c, x, 0];
      else if (h < 120) [r1, g1, b1] = [x, c, 0];
      else if (h < 180) [r1, g1, b1] = [0, c, x];
      else if (h < 240) [r1, g1, b1] = [0, x, c];
      else if (h < 300) [r1, g1, b1] = [x, 0, c];
      else [r1, g1, b1] = [c, 0, x];

      return {
        r: snapChannel((r1 + m) * 255),
        g: snapChannel((g1 + m) * 255),
        b: snapChannel((b1 + m) * 255),
        a,
      };
    }

    return null;
  }

  /**
   * Browser-only lazy 1x1 canvas fallback normalizing any browser-supported CSS Color 4
   * expression (`oklch()`, `oklab()`, `color(srgb ...)`, `color(display-p3 ...)`, `color-mix()`)
   * into `[r, g, b, a]`, or `null` if unavailable or invalid.
   */
  function resolveBrowserColor(str, doc = globalThis.document) {
    if (typeof str !== 'string') return null;
    const trimmed = str.trim();
    if (!trimmed || trimmed.toLowerCase() === 'transparent') return null;
    if (!doc || typeof doc.createElement !== 'function') return null;

    let entry = canvasCache.get(doc);
    if (entry === undefined) {
      let ctx = null;
      try {
        const canvas = doc.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        ctx = canvas.getContext('2d', { willReadFrequently: true });
      } catch {
        ctx = null;
      }
      entry = ctx ? { ctx, colors: new Map() } : null;
      canvasCache.set(doc, entry);
    }
    if (!entry) return null;

    if (entry.colors.has(trimmed)) {
      const cached = entry.colors.get(trimmed);
      return cached ? cached.slice() : null;
    }

    const { ctx, colors } = entry;
    let result = null;
    try {
      // Two-sentinel probe detects whether the browser accepted the CSS color value.
      ctx.fillStyle = '#010203';
      const sentinelA = ctx.fillStyle;
      ctx.fillStyle = trimmed;
      let accepted = ctx.fillStyle !== sentinelA;
      if (!accepted) {
        ctx.fillStyle = '#040506';
        const sentinelB = ctx.fillStyle;
        ctx.fillStyle = trimmed;
        accepted = ctx.fillStyle !== sentinelB;
      }
      if (accepted) {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        const a = d[3] === 255 ? 1 : Math.round((d[3] / 255) * 1000) / 1000;
        result = [d[0], d[1], d[2], a];
      }
    } catch {
      result = null;
    }

    if (colors.size < 512) colors.set(trimmed, result);
    return result ? result.slice() : null;
  }

  function resolveColor(str, doc) {
    const parsed = parseColor(str);
    if (parsed) return parsed;
    const rgba = resolveBrowserColor(str, doc);
    return rgba ? { r: rgba[0], g: rgba[1], b: rgba[2], a: rgba[3] } : null;
  }

  function isTransparentKeyword(str) {
    return typeof str !== 'string' || !str.trim() || str.trim().toLowerCase() === 'transparent';
  }

  /**
   * Alpha-composite foreground color over background color (Porter-Duff source-over).
   */
  function compositeOver(fg, bg) {
    const fa = fg.a ?? 1;
    const ba = bg.a ?? 1;
    const outA = fa + ba * (1 - fa);
    if (outA === 0) return { r: 0, g: 0, b: 0, a: 0 };
    return {
      r: (fg.r * fa + bg.r * ba * (1 - fa)) / outA,
      g: (fg.g * fa + bg.g * ba * (1 - fa)) / outA,
      b: (fg.b * fa + bg.b * ba * (1 - fa)) / outA,
      a: outA,
    };
  }

  /**
   * WCAG 2.2 sRGB relative luminance (threshold 0.04045).
   */
  function relativeLuminance({ r, g, b }) {
    const linearize = (channel) => {
      const s = channel / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  }

  function rawContrastRatio(fg, bg) {
    const fgColor = typeof fg === 'string' ? parseColor(fg) : fg;
    const bgColor = typeof bg === 'string' ? parseColor(bg) : bg;
    if (!fgColor || !bgColor) return null;
    if ((bgColor.a ?? 1) <= 0) return null;

    const effectiveFg = (fgColor.a ?? 1) < 1 ? compositeOver(fgColor, bgColor) : fgColor;
    const l1 = relativeLuminance(effectiveFg);
    const l2 = relativeLuminance(bgColor);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * WCAG 2.2 contrast ratio `(L1 + 0.05) / (L2 + 0.05)`, rounded to 2 decimal places.
   */
  function contrastRatio(fg, bg) {
    const raw = rawContrastRatio(fg, bg);
    return raw === null ? null : Math.round(raw * 100) / 100;
  }

  /**
   * Evaluate WCAG 2.2 SC 2.5.8 Target Size (Minimum, default 24px) with spacing
   * and inline exceptions plus SC 2.5.5 Target Size (Enhanced, 44px) advisory counts.
   */
  function evaluateTargetSpacing(rects, minSize = 24) {
    const radius = minSize / 2;
    const radiusSq = radius * radius;
    const diameterSq = minSize * minSize;
    const visible = [];
    let skippedHidden = 0;

    for (let i = 0; i < rects.length; i++) {
      const item = rects[i];
      if (!item || !(item.width > 0 && item.height > 0)) {
        skippedHidden += 1;
        continue;
      }
      const left = item.left ?? item.x ?? 0;
      const top = item.top ?? item.y ?? 0;
      const right = left + item.width;
      const bottom = top + item.height;
      const undersizedAA = item.width < minSize || item.height < minSize;
      const undersizedAAA = item.width < 44 || item.height < 44;

      visible.push({
        index: i,
        left,
        top,
        right,
        bottom,
        width: item.width,
        height: item.height,
        cx: left + item.width / 2,
        cy: top + item.height / 2,
        undersizedAA,
        undersizedAAA,
        selector: item.selector,
        id: item.id,
        inline: Boolean(item.inline),
      });
    }

    const aaFailures = [];
    const aaSpacingPassed = [];
    const aaaAdvisory = [];
    let inlineSkippedCount = 0;

    for (let i = 0; i < visible.length; i++) {
      const a = visible[i];
      // WCAG 2.2 SC 2.5.8 / SC 2.5.5 Inline Exception: text-constrained inline links are exempt.
      if (a.inline) {
        inlineSkippedCount += 1;
        continue;
      }

      if (a.undersizedAAA) {
        aaaAdvisory.push({
          index: a.index,
          width: Math.round(a.width * 100) / 100,
          height: Math.round(a.height * 100) / 100,
          ...(a.selector ? { selector: a.selector } : {}),
          ...(a.id ? { id: a.id } : {}),
        });
      }

      if (!a.undersizedAA) continue;

      const collisions = [];
      for (let j = 0; j < visible.length; j++) {
        if (i === j) continue;
        const b = visible[j];

        // Circle centered on A vs bounding box of B
        const nearestX = Math.max(b.left, Math.min(a.cx, b.right));
        const nearestY = Math.max(b.top, Math.min(a.cy, b.bottom));
        const boxDx = a.cx - nearestX;
        const boxDy = a.cy - nearestY;
        const hitsBox = boxDx * boxDx + boxDy * boxDy < radiusSq - EPSILON;

        // Circle centered on A vs circle centered on undersized B
        let hitsCircle = false;
        if (b.undersizedAA) {
          const dx = a.cx - b.cx;
          const dy = a.cy - b.cy;
          hitsCircle = dx * dx + dy * dy < diameterSq - EPSILON;
        }

        if (hitsBox || hitsCircle) {
          collisions.push(b.selector ?? b.id ?? b.index);
        }
      }

      const summary = {
        index: a.index,
        width: Math.round(a.width * 100) / 100,
        height: Math.round(a.height * 100) / 100,
        ...(a.selector ? { selector: a.selector } : {}),
        ...(a.id ? { id: a.id } : {}),
      };

      if (collisions.length > 0) {
        aaFailures.push({ ...summary, collidingWith: collisions });
      } else {
        aaSpacingPassed.push(summary);
      }
    }

    return {
      totalChecked: visible.length,
      skippedHidden,
      inlineSkippedCount,
      minSize,
      aaFailures,
      aaSpacingPassed,
      aaaAdvisoryCount: aaaAdvisory.length,
      aaaAdvisory,
    };
  }

  function describeElement(el) {
    const tag = (tagUpper(el) || 'ELEMENT').toLowerCase();
    const id = el?.id ? `#${el.id}` : '';
    const className = typeof el?.className === 'string' ? el.className.trim() : '';
    const classes = className
      ? '.' + className.split(/\s+/).slice(0, 2).join('.')
      : '';
    return `${tag}${id}${classes}`;
  }

  function roundBbox(rect) {
    if (!rect || !(rect.width > 0 && rect.height > 0)) return undefined;
    const r1 = (n) => Math.round((n ?? 0) * 10) / 10;
    return {
      x: r1(rect.left ?? rect.x ?? 0),
      y: r1(rect.top ?? rect.y ?? 0),
      width: r1(rect.width),
      height: r1(rect.height),
    };
  }

  function getParentElement(node) {
    if (!node) return null;
    if (node.assignedSlot && node.assignedSlot !== node) return node.assignedSlot;
    if (node.parentElement && node.parentElement !== node) return node.parentElement;
    if (node.parentNode && node.parentNode.host && node.parentNode.host !== node) {
      return node.parentNode.host;
    }
    if (typeof node.getRootNode === 'function') {
      const root = node.getRootNode();
      if (root && root !== node && root.host && root.host !== node) return root.host;
    }
    return null;
  }

  function collectRoots(root) {
    const roots = [];
    const visited = new Set();

    function walk(scope) {
      if (!scope || visited.has(scope) || typeof scope.querySelectorAll !== 'function') return;
      visited.add(scope);
      roots.push(scope);
      if (scope.shadowRoot) walk(scope.shadowRoot);
      for (const el of scope.querySelectorAll('*')) {
        if (el && el.shadowRoot) walk(el.shadowRoot);
      }
    }

    walk(root);
    return roots;
  }

  function queryFromRoots(roots, selector) {
    const out = [];
    const seen = new Set();
    for (const scope of roots) {
      for (const el of scope.querySelectorAll(selector)) {
        if (!seen.has(el)) {
          seen.add(el);
          out.push(el);
        }
      }
    }
    return out;
  }

  /**
   * Recursively query `root` and all open `el.shadowRoot` subtrees.
   */
  function queryAllDeep(root, selector) {
    return queryFromRoots(collectRoots(root), selector);
  }

  function isSrOnlyClipped(rect, style) {
    if (rect.width > 1 || rect.height > 1) return false;
    const overflow = `${style.overflow || ''} ${style.overflowX || ''} ${style.overflowY || ''}`.toLowerCase();
    if (overflow.includes('hidden') || overflow.includes('clip')) return true;
    const clip = (style.clip || '').trim().toLowerCase();
    if (clip && clip !== 'auto' && clip !== 'none') return true;
    const clipPath = (style.clipPath || '').trim().toLowerCase();
    if (clipPath && clipPath !== 'none') return true;
    return false;
  }

  function parseOpacity(raw) {
    if (raw === undefined || raw === null || raw === '') return 1;
    const n = parseFloat(raw);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 1;
  }

  function isVisible(el, win) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false;
    const style = win.getComputedStyle(el);
    if (!style || style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') {
      return false;
    }
    if (parseOpacity(style.opacity) <= 0) return false;
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return false;
    if (isSrOnlyClipped(rect, style)) return false;

    const visited = new Set([el]);
    let ancestor = getParentElement(el);
    while (ancestor && ancestor.nodeType === 1 && !visited.has(ancestor)) {
      visited.add(ancestor);
      const aStyle = win.getComputedStyle(ancestor);
      if (aStyle) {
        if (aStyle.display === 'none' || aStyle.visibility === 'hidden' || aStyle.visibility === 'collapse') {
          return false;
        }
        if (parseOpacity(aStyle.opacity) <= 0) return false;
        if (typeof ancestor.getBoundingClientRect === 'function') {
          const aRect = ancestor.getBoundingClientRect();
          if (aRect.width > 0 && aRect.height > 0 && isSrOnlyClipped(aRect, aStyle)) {
            return false;
          }
        }
      }
      ancestor = getParentElement(ancestor);
    }

    return true;
  }

  function isDisabled(el) {
    if (!el) return false;
    if (el.disabled === true) return true;
    if (el.getAttribute?.('aria-disabled') === 'true') return true;
    try {
      if (typeof el.matches === 'function' && el.matches(':disabled')) return true;
    } catch {
      // Ignore unsupported pseudo-class in non-standard DOM shims.
    }
    return false;
  }

  function hasDirectText(el) {
    if (!el || !el.childNodes) return false;
    for (const child of el.childNodes) {
      if (child.nodeType === 3 && child.nodeValue && child.nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function isInlineTextLink(el, style) {
    if (tagUpper(el) !== 'A' || style.display !== 'inline') return false;
    const parent = getParentElement(el);
    if (!parent) return true;
    if (hasDirectText(parent)) return true;
    if (INLINE_WRAPPER_TAGS.has(tagUpper(parent))) {
      const grand = getParentElement(parent);
      if (grand && hasDirectText(grand)) return true;
    }
    return false;
  }

  function getEffectiveHitRect(el, win) {
    const base = el.getBoundingClientRect();
    let left = base.left;
    let top = base.top;
    let right = base.left + base.width;
    let bottom = base.top + base.height;

    const tag = tagUpper(el);
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      const labels = [];
      if (el.labels && el.labels.length > 0) {
        for (const lbl of el.labels) labels.push(lbl);
      }
      const wrapped = typeof el.closest === 'function' ? el.closest('label') : null;
      if (wrapped && !labels.includes(wrapped)) labels.push(wrapped);

      for (const lbl of labels) {
        if (!isVisible(lbl, win)) continue;
        const lr = lbl.getBoundingClientRect();
        left = Math.min(left, lr.left);
        top = Math.min(top, lr.top);
        right = Math.max(right, lr.left + lr.width);
        bottom = Math.max(bottom, lr.top + lr.height);
      }
    }

    return { left, top, width: right - left, height: bottom - top };
  }

  function compositeChainColors(chain, fg) {
    function evalAt(idx, backdrop) {
      const { bg, opacity } = chain[idx];
      if (opacity >= 1) {
        const nextBg = bg ? compositeOver(bg, backdrop) : backdrop;
        if (idx === chain.length - 1) {
          return { bg: nextBg, fg: compositeOver(fg, nextBg) };
        }
        return evalAt(idx + 1, nextBg);
      }
      const localBg = bg ? compositeOver(bg, TRANSPARENT) : TRANSPARENT;
      const inner = idx === chain.length - 1
        ? { bg: localBg, fg: compositeOver(fg, localBg) }
        : evalAt(idx + 1, localBg);
      return {
        bg: compositeOver({ ...inner.bg, a: inner.bg.a * opacity }, backdrop),
        fg: compositeOver({ ...inner.fg, a: inner.fg.a * opacity }, backdrop),
      };
    }
    return evalAt(0, WHITE);
  }

  function resolveElementColors(el, fg, win, doc) {
    const nodesBottomUp = [];
    const visited = new Set();
    let node = el;
    while (node && node.nodeType === 1 && !visited.has(node)) {
      visited.add(node);
      nodesBottomUp.push(node);
      node = getParentElement(node);
    }

    const chain = [];
    let foundOpaque = false;
    let activeBgImage = null;
    let unparseableBg = false;

    // Walk root -> element so an opaque solid surface cleanly occludes ancestors behind it.
    for (let i = nodesBottomUp.length - 1; i >= 0; i--) {
      const style = win.getComputedStyle(nodesBottomUp[i]);
      const opacity = parseOpacity(style?.opacity);
      const rawBgImg = typeof style?.backgroundImage === 'string' ? style.backgroundImage : '';
      const hasBgImg = BG_IMAGE_RE.test(rawBgImg);

      let bg = null;
      let nodeUnparseable = false;
      const rawBg = style?.backgroundColor;
      if (!isTransparentKeyword(rawBg)) {
        const parsed = resolveColor(rawBg, doc);
        if (!parsed) {
          nodeUnparseable = true;
        } else if (parsed.a > 0) {
          bg = parsed;
        }
      }

      if (opacity >= 1 && bg && bg.a >= 1 && !hasBgImg && !nodeUnparseable) {
        foundOpaque = true;
        activeBgImage = null;
        unparseableBg = false;
      } else {
        if (hasBgImg) activeBgImage = rawBgImg.trim().slice(0, 120);
        if (nodeUnparseable) unparseableBg = true;
      }

      chain.push({ bg, opacity });
    }

    if (activeBgImage) {
      return { hasBackgroundImage: true, backgroundImage: activeBgImage };
    }
    if (unparseableBg) {
      return { unparseableBg: true };
    }

    const { bg, fg: effectiveFg } = compositeChainColors(chain, fg);
    return { fg: effectiveFg, bg, assumedWhiteBg: !foundOpaque };
  }

  function parseFontWeight(raw) {
    if (raw === 'bold' || raw === 'bolder') return 700;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : 400;
  }

  function getByIdInRoot(el, id, doc) {
    if (!id) return null;
    const root = typeof el?.getRootNode === 'function' ? el.getRootNode() : null;
    if (root && typeof root.getElementById === 'function') {
      const local = root.getElementById(id);
      if (local) return local;
    }
    return typeof doc?.getElementById === 'function' ? doc.getElementById(id) : null;
  }

  function hasValidLabelledBy(el, doc) {
    const labelledBy = el.getAttribute?.('aria-labelledby')?.trim();
    if (!labelledBy) return false;
    for (const id of labelledBy.split(/\s+/)) {
      const target = getByIdInRoot(el, id, doc);
      if (target && typeof target.textContent === 'string' && target.textContent.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function hasNonEmptyChildImgAlt(el) {
    if (typeof el.querySelectorAll === 'function') {
      for (const img of el.querySelectorAll('img[alt]')) {
        if (img.getAttribute?.('alt')?.trim()) return true;
      }
    }
    if (el.childNodes) {
      for (const child of el.childNodes) {
        if (child && child.nodeType === 1) {
          if (tagUpper(child) === 'IMG' && child.getAttribute?.('alt')?.trim()) return true;
          if (hasNonEmptyChildImgAlt(child)) return true;
        }
      }
    }
    return false;
  }

  function hasLabelContent(label) {
    if (!label) return false;
    if (typeof label.textContent === 'string' && label.textContent.trim().length > 0) return true;
    if (label.getAttribute?.('aria-label')?.trim()) return true;
    return hasNonEmptyChildImgAlt(label);
  }

  function hasAccessibleLabel(el, doc) {
    if (el.getAttribute?.('aria-label')?.trim()) return true;
    if (hasValidLabelledBy(el, doc)) return true;
    if (el.getAttribute?.('title')?.trim()) return true;

    if (el.labels && el.labels.length > 0) {
      for (const lbl of el.labels) {
        if (hasLabelContent(lbl)) return true;
      }
    }

    const wrappedLabel = typeof el.closest === 'function' ? el.closest('label') : null;
    if (wrappedLabel && hasLabelContent(wrappedLabel)) return true;

    if (el.id) {
      const localRoot = typeof el.getRootNode === 'function' ? el.getRootNode() : null;
      const searchRoots = localRoot && localRoot !== doc && typeof localRoot.querySelectorAll === 'function'
        ? [localRoot, doc]
        : [doc];
      for (const searchRoot of searchRoots) {
        if (typeof searchRoot?.querySelectorAll !== 'function') continue;
        for (const label of searchRoot.querySelectorAll('label[for]')) {
          if (label.getAttribute?.('for') === el.id && hasLabelContent(label)) return true;
        }
      }
    }

    return false;
  }

  function hasAccessibleName(el, doc) {
    if (el.getAttribute?.('aria-label')?.trim()) return true;
    if (hasValidLabelledBy(el, doc)) return true;
    if (typeof el.textContent === 'string' && el.textContent.trim().length > 0) return true;
    if (el.getAttribute?.('title')?.trim()) return true;
    return hasNonEmptyChildImgAlt(el);
  }

  function splitSelectorList(selectorText) {
    const out = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < selectorText.length; i++) {
      const ch = selectorText[i];
      if (ch === '(' || ch === '[') depth += 1;
      else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
      else if (ch === ',' && depth === 0) {
        const part = selectorText.slice(start, i).trim();
        if (part) out.push(part);
        start = i + 1;
      }
    }
    const tail = selectorText.slice(start).trim();
    if (tail) out.push(tail);
    return out;
  }

  function getCssProp(style, prop, camel) {
    if (!style) return '';
    const raw = typeof style.getPropertyValue === 'function'
      ? style.getPropertyValue(prop)
      : undefined;
    const val = raw !== undefined && raw !== '' ? raw : style[camel];
    return typeof val === 'string' ? val.trim().toLowerCase() : '';
  }

  function isActiveReplacement(val) {
    return Boolean(
      val &&
      val !== 'none' &&
      val !== 'transparent' &&
      val !== 'initial' &&
      val !== 'unset' &&
      val !== 'inherit' &&
      !ZERO_LEN_RE.test(val)
    );
  }

  /**
   * Inspect readable document (and optional ShadowRoot) stylesheets for `:focus` or
   * `:focus-visible` rules that suppress outlines without providing a visible replacement.
   */
  function inspectFocusOutlineSuppression(doc, extraRoots = []) {
    const items = [];
    const seenSelectors = new Set();
    const seenSheets = new Set();
    let unreadableSheets = 0;

    const sheetSources = [];
    if (doc?.styleSheets) sheetSources.push(doc.styleSheets);
    if (doc?.adoptedStyleSheets) sheetSources.push(doc.adoptedStyleSheets);
    for (const root of extraRoots) {
      if (root && root !== doc) {
        if (root.styleSheets) sheetSources.push(root.styleSheets);
        if (root.adoptedStyleSheets) sheetSources.push(root.adoptedStyleSheets);
      }
    }

    function walkRules(ruleList) {
      if (!ruleList) return;
      for (let i = 0; i < ruleList.length; i++) {
        const rule = ruleList[i];
        if (!rule) continue;
        if (rule.selectorText && rule.style) {
          const selectors = splitSelectorList(rule.selectorText);
          const matchingFocusSelectors = selectors.filter((sel) => {
            if (!/:focus(?:-visible)?(?![\w-])/i.test(sel)) return false;
            // Skip mouse-only `:focus:not(:focus-visible)` suppression paired with keyboard rings.
            if (/:focus\s*:not\(\s*:focus-visible\s*\)/i.test(sel)) return false;
            return true;
          });

          if (matchingFocusSelectors.length > 0) {
            const outline = getCssProp(rule.style, 'outline', 'outline');
            const outlineStyle = getCssProp(rule.style, 'outline-style', 'outlineStyle');
            const outlineWidth = getCssProp(rule.style, 'outline-width', 'outlineWidth');
            const suppressesOutline =
              /\bnone\b/i.test(outline) ||
              /^0(?:\.0+)?(?:[a-z%]+)?(?:\s|$)/i.test(outline) ||
              outlineStyle === 'none' ||
              ZERO_LEN_RE.test(outlineWidth);

            if (suppressesOutline) {
              const boxShadow = getCssProp(rule.style, 'box-shadow', 'boxShadow');
              const borderColor =
                getCssProp(rule.style, 'border-color', 'borderColor') ||
                getCssProp(rule.style, 'border-top-color', 'borderTopColor') ||
                getCssProp(rule.style, 'border', 'border');
              const bgColor =
                getCssProp(rule.style, 'background-color', 'backgroundColor') ||
                getCssProp(rule.style, 'background', 'background');
              const hasNonZeroOutline =
                Boolean(outlineWidth && outlineStyle !== 'none' && isActiveReplacement(outlineWidth));

              const hasReplacement =
                isActiveReplacement(boxShadow) ||
                isActiveReplacement(borderColor) ||
                isActiveReplacement(bgColor) ||
                hasNonZeroOutline;

              if (!hasReplacement) {
                for (const sel of matchingFocusSelectors) {
                  if (!seenSelectors.has(sel)) {
                    seenSelectors.add(sel);
                    items.push({ selector: sel });
                  }
                }
              }
            }
          }
        }
        if (rule.cssRules) {
          walkRules(rule.cssRules);
        }
      }
    }

    for (const source of sheetSources) {
      for (let i = 0; i < source.length; i++) {
        const sheet = source[i];
        if (!sheet || seenSheets.has(sheet)) continue;
        seenSheets.add(sheet);
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          unreadableSheets += 1;
          continue;
        }
        walkRules(rules);
      }
    }

    return { items, unreadableSheets };
  }

  /**
   * Run measurable DOM UX & WCAG 2.2 checks against a live document/window,
   * optionally scoped to a subtree container `root`.
   */
  function runDomUxProbe(doc = globalThis.document, win = globalThis.window, root = doc) {
    if (!doc || !win) {
      throw new Error('runDomUxProbe requires browser document and window objects.');
    }

    const scope = root ?? doc;
    if (typeof scope.querySelectorAll !== 'function') {
      throw new Error('runDomUxProbe root must support querySelectorAll.');
    }

    const roots = collectRoots(scope);
    const interactiveNodes = queryFromRoots(roots, INTERACTIVE_SELECTOR);
    const targetRects = [];
    const namelessItems = [];

    for (const el of interactiveNodes) {
      if (isDisabled(el) || !isVisible(el, win)) continue;
      const rect = getEffectiveHitRect(el, win);
      const style = win.getComputedStyle(el);
      const selector = describeElement(el);
      const tag = tagUpper(el);

      targetRects.push({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        selector,
        inline: isInlineTextLink(el, style),
      });

      const isNameChecked =
        tag === 'BUTTON' ||
        (tag === 'A' && Boolean(el.hasAttribute?.('href'))) ||
        el.getAttribute?.('role') === 'button';
      if (isNameChecked && !hasAccessibleName(el, doc)) {
        namelessItems.push({
          selector,
          tag: tag.toLowerCase(),
          ...(el.getAttribute?.('role') ? { role: el.getAttribute('role') } : {}),
          bbox: roundBbox(rect),
        });
      }
    }

    const targetSpacing = evaluateTargetSpacing(targetRects, 24);
    const focusInspection = inspectFocusOutlineSuppression(doc, roots);

    // Walk all elements across light + open Shadow DOM once for contrast, structural checks, iframes, paste, dialogs
    const contrastItems = [];
    const contrastOverBgImageItems = [];
    const pasteBlockedItems = [];
    const unlabeledDialogItems = [];
    const duplicateIds = [];
    let assumedWhiteBgCount = 0;
    let unparseableColorCount = 0;
    let unreadableIframes = 0;
    let closedShadowHostCount = 0;
    const seenAll = new Set();

    for (const treeRoot of roots) {
      const idCounts = new Map();
      const treeElements = treeRoot.querySelectorAll('*');

      for (const el of treeElements) {
        if (!el) continue;
        const idVal = (el.getAttribute?.('id') ?? el.id ?? '').trim();
        if (idVal) idCounts.set(idVal, (idCounts.get(idVal) || 0) + 1);

        if (seenAll.has(el)) continue;
        seenAll.add(el);

        const tag = tagUpper(el);

        // Custom elements without an open shadowRoot may host closed Shadow DOM trees
        if (tag.includes('-') && !el.shadowRoot && isVisible(el, win)) {
          closedShadowHostCount += 1;
        }

        // Cross-origin or unreadable <iframe> honesty check
        if (tag === 'IFRAME' && isVisible(el, win)) {
          let readable = false;
          try {
            readable = Boolean(el.contentDocument && el.contentDocument.documentElement);
          } catch {
            readable = false;
          }
          if (!readable) unreadableIframes += 1;
        }

        // WCAG 2.2 SC 3.3.8: onpaste blocking on password / auth inputs
        if (tag === 'INPUT' && isVisible(el, win)) {
          const type = (el.getAttribute?.('type') || 'text').toLowerCase();
          const hasOnpaste = Boolean(el.hasAttribute?.('onpaste') || typeof el.onpaste === 'function');
          if (hasOnpaste && !NON_AUTH_INPUT_TYPES.has(type)) {
            const autocomplete = el.getAttribute?.('autocomplete') || '';
            const fieldHint = `${el.getAttribute?.('name') || ''} ${idVal}`;
            const isAuth = type === 'password' || AUTH_AUTOCOMPLETE_RE.test(autocomplete) || AUTH_FIELD_RE.test(fieldHint);
            if (isAuth) {
              pasteBlockedItems.push({
                selector: describeElement(el),
                type,
                ...(autocomplete ? { autocomplete } : {}),
                bbox: roundBbox(el.getBoundingClientRect()),
              });
            }
          }
        }

        // W3C APG: open modal dialogs must have aria-label or valid aria-labelledby
        const role = (el.getAttribute?.('role') || '').toLowerCase();
        const isOpenDialog =
          (tag === 'DIALOG' && Boolean(el.open === true || el.hasAttribute?.('open'))) ||
          ((role === 'dialog' || role === 'alertdialog') && el.getAttribute?.('aria-modal') === 'true');
        if (isOpenDialog && isVisible(el, win)) {
          const hasDialogName = Boolean(el.getAttribute?.('aria-label')?.trim()) || hasValidLabelledBy(el, doc);
          if (!hasDialogName) {
            unlabeledDialogItems.push({
              selector: describeElement(el),
              role: role || 'dialog',
              bbox: roundBbox(el.getBoundingClientRect()),
            });
          }
        }

        // Text contrast across visible text-bearing elements
        if (IGNORED_TEXT_TAGS.has(tag)) continue;
        if (!hasDirectText(el) || !isVisible(el, win)) continue;

        const style = win.getComputedStyle(el);
        const rawFg = style?.color;
        if (isTransparentKeyword(rawFg)) continue;
        const fg = resolveColor(rawFg, doc);
        if (!fg) {
          unparseableColorCount += 1;
          continue;
        }

        const resolved = resolveElementColors(el, fg, win, doc);
        if (resolved.hasBackgroundImage) {
          contrastOverBgImageItems.push({
            selector: describeElement(el),
            text: el.textContent.trim().slice(0, 40),
            backgroundKind: /gradient\s*\(/i.test(resolved.backgroundImage) ? 'gradient' : 'image',
            backgroundImage: resolved.backgroundImage,
            bbox: roundBbox(el.getBoundingClientRect()),
          });
          continue;
        }
        if (resolved.unparseableBg) {
          unparseableColorCount += 1;
          continue;
        }

        const raw = rawContrastRatio(resolved.fg, resolved.bg);
        if (raw === null) continue;

        const fontSize = parseFloat(style.fontSize) || 16;
        const fontWeight = parseFontWeight(style.fontWeight);
        const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
        const threshold = isLargeText ? 3.0 : 4.5;

        if (raw < threshold) {
          if (resolved.assumedWhiteBg) assumedWhiteBgCount += 1;
          contrastItems.push({
            selector: describeElement(el),
            text: el.textContent.trim().slice(0, 40),
            ratio: Math.round(raw * 100) / 100,
            threshold,
            isLargeText,
            assumedWhiteBg: resolved.assumedWhiteBg,
            bbox: roundBbox(el.getBoundingClientRect()),
          });
        }
      }

      for (const [id, count] of idCounts.entries()) {
        if (count > 1) duplicateIds.push({ id, count });
      }
    }

    // Form controls missing accessible labels and placeholder-only inputs
    const unlabeledItems = [];
    let placeholderOnlyCount = 0;
    for (const el of queryFromRoots(roots, FORM_CONTROL_SELECTOR)) {
      if (!isVisible(el, win)) continue;
      if (!hasAccessibleLabel(el, doc)) {
        const placeholderOnly = Boolean(el.getAttribute?.('placeholder')?.trim());
        if (placeholderOnly) placeholderOnlyCount += 1;
        unlabeledItems.push({
          selector: describeElement(el),
          type: el.getAttribute?.('type') || tagUpper(el).toLowerCase(),
          placeholderOnly,
          bbox: roundBbox(el.getBoundingClientRect()),
        });
      }
    }

    // Positive tabindex > 0
    const positiveTabindexItems = [];
    for (const el of queryFromRoots(roots, '[tabindex]')) {
      if (!isVisible(el, win)) continue;
      const tabIndex = parseInt(el.getAttribute?.('tabindex'), 10);
      if (Number.isFinite(tabIndex) && tabIndex > 0) {
        positiveTabindexItems.push({
          selector: describeElement(el),
          tabIndex,
          bbox: roundBbox(el.getBoundingClientRect()),
        });
      }
    }

    // Images missing alt attribute
    const missingAltItems = [];
    for (const img of queryFromRoots(roots, 'img')) {
      if (!isVisible(img, win)) continue;
      if (!img.hasAttribute?.('alt')) {
        missingAltItems.push({
          selector: describeElement(img),
          src: (img.getAttribute?.('src') || '').slice(0, 80),
          bbox: roundBbox(img.getBoundingClientRect()),
        });
      }
    }

    // Horizontal overflow (WCAG 1.4.10 Reflow; accounts for classic scrollbars via clientWidth)
    const isScoped = scope !== doc;
    const innerWidth = win.innerWidth ?? 0;
    const scrollWidth = isScoped
      ? (scope.scrollWidth ?? 0)
      : (doc.documentElement?.scrollWidth ?? 0);
    const availableWidth = isScoped
      ? (scope.clientWidth ?? innerWidth)
      : (doc.documentElement?.clientWidth || innerWidth);
    const overflowPx = Math.max(0, scrollWidth - availableWidth);

    // Auto-playing media without muted or controls
    const autoplayItems = [];
    for (const media of queryFromRoots(roots, 'video[autoplay], audio[autoplay]')) {
      const muted = Boolean(media.muted || media.hasAttribute?.('muted'));
      const controls = Boolean(media.hasAttribute?.('controls'));
      if (!muted || !controls) {
        autoplayItems.push({
          selector: describeElement(media),
          tag: tagUpper(media).toLowerCase(),
          muted,
          controls,
          bbox: typeof media.getBoundingClientRect === 'function' ? roundBbox(media.getBoundingClientRect()) : undefined,
        });
      }
    }

    // Missing <html lang> (unscoped document mode only)
    const htmlLang = (doc.documentElement?.getAttribute?.('lang') ?? doc.documentElement?.lang ?? '').trim();
    const missingHtmlLang = !isScoped && Boolean(doc.documentElement) && htmlLang.length === 0;
    const structuralItems = [
      ...(missingHtmlLang ? [{ type: 'missing-html-lang', selector: 'html' }] : []),
      ...duplicateIds.map((d) => ({ type: 'duplicate-id', id: d.id, count: d.count })),
    ];

    // Normalized findings[] schema aligned with ui_vision_probe.py
    const findings = [];
    const pushFinding = ({ severity, rule, evidenceLevel, target, measured, threshold, bbox }) => {
      const id = `F${findings.length + 1}`;
      findings.push({
        id,
        severity,
        rule,
        evidenceLevel,
        target,
        measured,
        threshold,
        ...(bbox ? { bbox } : {}),
      });
    };

    for (const f of targetSpacing.aaFailures) {
      const srcRect = targetRects[f.index];
      pushFinding({
        severity: 'high',
        rule: 'wcag-2.5.8-target-size',
        evidenceLevel: EVIDENCE_MEASURED,
        target: f.selector || f.id || `target[${f.index}]`,
        measured: { width: f.width, height: f.height, collidingWith: f.collidingWith },
        threshold: { minSizePx: targetSpacing.minSize },
        bbox: roundBbox(srcRect),
      });
    }
    for (const c of contrastItems) {
      pushFinding({
        severity: c.ratio < 3.0 ? 'high' : 'medium',
        rule: 'wcag-1.4.3-contrast',
        evidenceLevel: EVIDENCE_MEASURED,
        target: c.selector,
        measured: { contrastRatio: c.ratio, isLargeText: c.isLargeText, assumedWhiteBg: c.assumedWhiteBg },
        threshold: { minContrastRatio: c.threshold },
        bbox: c.bbox,
      });
    }
    for (const u of unlabeledItems) {
      pushFinding({
        severity: 'high',
        rule: 'wcag-3.3.2-form-label',
        evidenceLevel: EVIDENCE_MEASURED,
        target: u.selector,
        measured: { type: u.type, placeholderOnly: u.placeholderOnly },
        threshold: { accessibleLabelRequired: true },
        bbox: u.bbox,
      });
    }
    for (const n of namelessItems) {
      pushFinding({
        severity: 'high',
        rule: 'wcag-4.1.2-accessible-name',
        evidenceLevel: EVIDENCE_MEASURED,
        target: n.selector,
        measured: { tag: n.tag, ...(n.role ? { role: n.role } : {}) },
        threshold: { accessibleNameRequired: true },
        bbox: n.bbox,
      });
    }
    for (const t of positiveTabindexItems) {
      pushFinding({
        severity: 'medium',
        rule: 'wcag-2.4.3-focus-order',
        evidenceLevel: EVIDENCE_MEASURED,
        target: t.selector,
        measured: { tabIndex: t.tabIndex },
        threshold: { maxTabIndex: 0 },
        bbox: t.bbox,
      });
    }
    for (const img of missingAltItems) {
      pushFinding({
        severity: 'high',
        rule: 'wcag-1.1.1-non-text-content',
        evidenceLevel: EVIDENCE_MEASURED,
        target: img.selector,
        measured: { hasAlt: false, src: img.src },
        threshold: { altAttributeRequired: true },
        bbox: img.bbox,
      });
    }
    if (overflowPx > 0) {
      pushFinding({
        severity: 'high',
        rule: 'wcag-1.4.10-reflow',
        evidenceLevel: EVIDENCE_MEASURED,
        target: isScoped ? describeElement(scope) : 'document',
        measured: { scrollWidth, availableWidth, overflowPx },
        threshold: { maxOverflowPx: 0 },
      });
    }
    for (const m of autoplayItems) {
      pushFinding({
        severity: 'medium',
        rule: 'wcag-1.4.2-audio-control',
        evidenceLevel: EVIDENCE_MEASURED,
        target: m.selector,
        measured: { tag: m.tag, muted: m.muted, controls: m.controls },
        threshold: { muted: true, controls: true },
        bbox: m.bbox,
      });
    }
    for (const p of pasteBlockedItems) {
      pushFinding({
        severity: 'high',
        rule: 'wcag-3.3.8-accessible-authentication',
        evidenceLevel: EVIDENCE_HEURISTIC,
        target: p.selector,
        measured: { type: p.type, onpasteBlocked: true },
        threshold: { allowPaste: true },
        bbox: p.bbox,
      });
    }
    for (const d of unlabeledDialogItems) {
      pushFinding({
        severity: 'high',
        rule: 'apg-dialog-accessible-name',
        evidenceLevel: EVIDENCE_HEURISTIC,
        target: d.selector,
        measured: { role: d.role, accessibleName: false },
        threshold: { ariaLabelOrLabelledByRequired: true },
        bbox: d.bbox,
      });
    }
    for (const item of contrastOverBgImageItems) {
      pushFinding({
        severity: 'medium',
        rule: 'wcag-1.4.3-contrast-bg-image',
        evidenceLevel: EVIDENCE_HEURISTIC,
        target: item.selector,
        measured: { backgroundKind: item.backgroundKind, backgroundImage: item.backgroundImage },
        threshold: { visualPixelContrastVerificationRequired: true },
        bbox: item.bbox,
      });
    }

    const unverified = [
      'Screen-reader announcements, ARIA live regions, and assistive technology behavior',
      'Keyboard focus-trap dynamics, skip-link flow, and runtime :focus-visible indicators',
      'Real touch accuracy, thumb-zone ergonomics, and motor error rates on physical devices',
      'User comprehension, mental-model fit, and copy clarity',
      'Task completion speed, retention, and conversion impact',
    ];
    if (focusInspection.unreadableSheets > 0) {
      unverified.push(
        `${focusInspection.unreadableSheets} cross-origin stylesheet(s) could not be read for :focus outline suppression (SecurityError)`,
      );
    }
    if (unreadableIframes > 0) {
      unverified.push(
        `${unreadableIframes} cross-origin or unreadable <iframe> element(s) could not be inspected`,
      );
    }
    if (unparseableColorCount > 0) {
      unverified.push(
        `${unparseableColorCount} element color(s) could not be parsed for WCAG contrast calculation`,
      );
    }
    if (contrastOverBgImageItems.length > 0) {
      unverified.push(
        `${contrastOverBgImageItems.length} text element(s) over CSS gradient or background-image could not be verified for exact WCAG contrast via DOM colors alone`,
      );
    }
    if (closedShadowHostCount > 0) {
      unverified.push(
        `${closedShadowHostCount} custom element(s) without an open shadowRoot may contain closed Shadow DOM trees (and CSS ::before/::after pseudo-element backgrounds) that cannot be inspected from JS`,
      );
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      evidenceLevel: EVIDENCE_MEASURED,
      viewport: { width: innerWidth, height: win.innerHeight ?? 0 },
      measured: {
        targetSpacing,
        contrastFailures: {
          count: contrastItems.length,
          assumedWhiteBgCount,
          items: contrastItems,
        },
        unparseableColorCount,
        closedShadowHostCount,
        unlabeledFormControls: {
          count: unlabeledItems.length,
          placeholderOnlyCount,
          items: unlabeledItems,
        },
        namelessInteractiveControls: {
          count: namelessItems.length,
          items: namelessItems,
        },
        positiveTabindex: {
          count: positiveTabindexItems.length,
          items: positiveTabindexItems,
        },
        imagesMissingAlt: {
          count: missingAltItems.length,
          items: missingAltItems,
        },
        horizontalOverflow: {
          hasOverflow: overflowPx > 0,
          scrollWidth,
          innerWidth,
          ...(isScoped || doc.documentElement?.clientWidth ? { clientWidth: availableWidth } : {}),
          overflowPx,
        },
        autoplayMedia: {
          count: autoplayItems.length,
          items: autoplayItems,
        },
      },
      heuristicWarnings: {
        focusOutlineSuppressed: {
          count: focusInspection.items.length,
          note: 'Static stylesheet inspection of :focus / :focus-visible rules; verify runtime focus rings interactively.',
          items: focusInspection.items,
        },
        contrastOverBackgroundImage: {
          count: contrastOverBgImageItems.length,
          note: 'Text sits over a CSS background-image or gradient; verify contrast visually against rendered pixels.',
          items: contrastOverBgImageItems,
        },
        pasteBlockedAuthFields: {
          count: pasteBlockedItems.length,
          note: 'WCAG 2.2 SC 3.3.8: blocking paste on password/auth fields breaks password managers; also check runtime JS paste listeners.',
          items: pasteBlockedItems,
        },
        unlabeledOpenDialogs: {
          count: unlabeledDialogItems.length,
          note: 'W3C APG: open modal dialogs require a non-empty aria-label or valid aria-labelledby reference.',
          items: unlabeledDialogItems,
        },
        structuralIssues: {
          count: structuralItems.length,
          missingHtmlLang,
          duplicateIds,
          items: structuralItems,
        },
      },
      findings,
      unverified,
    };
  }

  const api = {
    parseColor,
    resolveBrowserColor,
    compositeOver,
    relativeLuminance,
    contrastRatio,
    evaluateTargetSpacing,
    inspectFocusOutlineSuppression,
    queryAllDeep,
    runDomUxProbe,
  };

  if (globalScope && globalScope.window) {
    globalScope.DomUxProbe = api;
    globalScope.runDomUxProbe = api.runDomUxProbe;
    if (globalScope.window !== globalScope) {
      globalScope.window.DomUxProbe = api;
      globalScope.window.runDomUxProbe = api.runDomUxProbe;
    }
  }

  if (typeof module === 'object' && module && module.exports) {
    module.exports = {
      parseColor,
      resolveBrowserColor,
      compositeOver,
      relativeLuminance,
      contrastRatio,
      evaluateTargetSpacing,
      inspectFocusOutlineSuppression,
      queryAllDeep,
      runDomUxProbe,
    };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
