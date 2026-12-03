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

  const INTERACTIVE_SELECTOR = [
    'a[href]',
    'button',
    'input:not([type="hidden"])',
    'select',
    'textarea',
    '[role="button"]',
    '[role="link"]',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');

  const FORM_CONTROL_SELECTOR = [
    'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"])',
    'select',
    'textarea',
  ].join(', ');

  const IGNORED_TEXT_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'TITLE']);
  const WHITE = { r: 255, g: 255, b: 255, a: 1 };
  const EPSILON = 1e-9;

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

  /**
   * Parse CSS hex (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`) or `rgb()`/`rgba()` color strings.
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

    const fnMatch = s.match(/^rgba?\(([^)]+)\)$/);
    if (!fnMatch) return null;

    const inner = fnMatch[1].trim();
    let rgbTokens;
    let alphaToken = null;

    if (inner.includes(',')) {
      const parts = inner.split(',').map((p) => p.trim()).filter(Boolean);
      if (parts.length !== 3 && parts.length !== 4) return null;
      rgbTokens = parts.slice(0, 3);
      if (parts.length === 4) alphaToken = parts[3];
    } else {
      const slashParts = inner.split('/').map((p) => p.trim());
      if (slashParts.length > 2) return null;
      rgbTokens = slashParts[0].split(/\s+/).filter(Boolean);
      if (rgbTokens.length !== 3) return null;
      if (slashParts.length === 2) {
        if (!slashParts[1]) return null;
        alphaToken = slashParts[1];
      }
    }

    const r = parseChannel(rgbTokens[0]);
    const g = parseChannel(rgbTokens[1]);
    const b = parseChannel(rgbTokens[2]);
    if (r === null || g === null || b === null) return null;

    const a = alphaToken === null ? 1 : parseAlpha(alphaToken);
    if (a === null) return null;

    return { r, g, b, a };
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
   * Evaluate WCAG 2.2 SC 2.5.8 Target Size (Minimum, default 24px) with spacing exception
   * plus SC 2.5.5 Target Size (Enhanced, 44px) advisory counts.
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
        inline: item.inline,
      });
    }

    const aaFailures = [];
    const aaSpacingPassed = [];
    const aaaAdvisory = [];

    for (let i = 0; i < visible.length; i++) {
      const a = visible[i];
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
        ...(a.inline ? { inline: true } : {}),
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
      minSize,
      aaFailures,
      aaSpacingPassed,
      aaaAdvisoryCount: aaaAdvisory.length,
      aaaAdvisory,
    };
  }

  function describeElement(el) {
    const tag = (el.tagName || 'element').toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const className = typeof el.className === 'string' ? el.className.trim() : '';
    const classes = className
      ? '.' + className.split(/\s+/).slice(0, 2).join('.')
      : '';
    return `${tag}${id}${classes}`;
  }

  function isVisible(el, win) {
    if (!el || typeof el.getBoundingClientRect !== 'function') return false;
    const style = win.getComputedStyle(el);
    if (!style || style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function resolveBackground(el, win) {
    const layers = [];
    let node = el;
    let foundOpaque = false;

    while (node && node.nodeType === 1) {
      const style = win.getComputedStyle(node);
      const bg = style ? parseColor(style.backgroundColor) : null;
      if (bg && bg.a > 0) {
        layers.push(bg);
        if (bg.a >= 1) {
          foundOpaque = true;
          break;
        }
      }
      node = node.parentElement;
    }

    let base = foundOpaque ? layers.pop() : WHITE;
    for (let i = layers.length - 1; i >= 0; i--) {
      base = compositeOver(layers[i], base);
    }

    return { color: base, assumedWhiteBg: !foundOpaque };
  }

  function hasDirectText(el) {
    if (!el.childNodes) return false;
    for (const child of el.childNodes) {
      if (child.nodeType === 3 && child.nodeValue && child.nodeValue.trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  function parseFontWeight(raw) {
    if (raw === 'bold' || raw === 'bolder') return 700;
    const n = parseInt(raw, 10);
    return Number.isFinite(n) ? n : 400;
  }

  function hasAccessibleLabel(el, doc) {
    if (el.getAttribute('aria-label')?.trim()) return true;

    const labelledBy = el.getAttribute('aria-labelledby')?.trim();
    if (labelledBy) {
      const ids = labelledBy.split(/\s+/);
      for (const id of ids) {
        const target = typeof doc.getElementById === 'function' ? doc.getElementById(id) : null;
        if (target && target.textContent && target.textContent.trim()) return true;
      }
    }

    if (el.getAttribute('title')?.trim()) return true;
    if (el.labels && el.labels.length > 0) return true;
    if (typeof el.closest === 'function' && el.closest('label')) return true;

    if (el.id) {
      const labels = doc.querySelectorAll('label[for]');
      for (const label of labels) {
        if (label.getAttribute('for') === el.id && label.textContent?.trim()) return true;
      }
    }

    return false;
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

    const interactiveNodes = Array.from(scope.querySelectorAll(INTERACTIVE_SELECTOR));
    const targetRects = [];
    const focusOutlineSuppressed = [];

    for (const el of interactiveNodes) {
      if (!isVisible(el, win)) continue;
      const rect = el.getBoundingClientRect();
      const style = win.getComputedStyle(el);
      const selector = describeElement(el);

      targetRects.push({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        selector,
        inline: el.tagName === 'A' && style.display === 'inline',
      });

      // shortcut: checks default computed outlineStyle === 'none' without calling focus(),
      // so :focus-visible rings are not statically observable; upgrade to Playwright/CDP
      // focus-cycling when verifying runtime keyboard focus indicators.
      const noOutline = style.outlineStyle === 'none' && (!style.outlineWidth || style.outlineWidth === '0px');
      if (noOutline) {
        focusOutlineSuppressed.push({ selector });
      }
    }

    const targetSpacing = evaluateTargetSpacing(targetRects, 24);

    // Text contrast across visible text-bearing elements
    const contrastItems = [];
    let assumedWhiteBgCount = 0;
    const allElements = Array.from(scope.querySelectorAll('*'));
    for (const el of allElements) {
      if (IGNORED_TEXT_TAGS.has(el.tagName)) continue;
      if (!hasDirectText(el) || !isVisible(el, win)) continue;

      const style = win.getComputedStyle(el);
      const fg = parseColor(style.color);
      if (!fg) continue;

      const { color: bg, assumedWhiteBg } = resolveBackground(el, win);
      const raw = rawContrastRatio(fg, bg);
      if (raw === null) continue;

      const fontSize = parseFloat(style.fontSize) || 16;
      const fontWeight = parseFontWeight(style.fontWeight);
      const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const threshold = isLargeText ? 3.0 : 4.5;

      if (raw < threshold) {
        if (assumedWhiteBg) assumedWhiteBgCount += 1;
        contrastItems.push({
          selector: describeElement(el),
          text: el.textContent.trim().slice(0, 40),
          ratio: Math.round(raw * 100) / 100,
          threshold,
          isLargeText,
          assumedWhiteBg,
        });
      }
    }

    // Form controls missing accessible labels and placeholder-only inputs
    const unlabeledItems = [];
    let placeholderOnlyCount = 0;
    for (const el of scope.querySelectorAll(FORM_CONTROL_SELECTOR)) {
      if (!isVisible(el, win)) continue;
      if (!hasAccessibleLabel(el, doc)) {
        const placeholderOnly = Boolean(el.getAttribute('placeholder')?.trim());
        if (placeholderOnly) placeholderOnlyCount += 1;
        unlabeledItems.push({
          selector: describeElement(el),
          type: el.getAttribute('type') || el.tagName.toLowerCase(),
          placeholderOnly,
        });
      }
    }

    // Positive tabindex > 0
    const positiveTabindexItems = [];
    for (const el of scope.querySelectorAll('[tabindex]')) {
      if (!isVisible(el, win)) continue;
      const tabIndex = parseInt(el.getAttribute('tabindex'), 10);
      if (Number.isFinite(tabIndex) && tabIndex > 0) {
        positiveTabindexItems.push({ selector: describeElement(el), tabIndex });
      }
    }

    // Images missing alt attribute
    const missingAltItems = [];
    for (const img of scope.querySelectorAll('img')) {
      if (!isVisible(img, win)) continue;
      if (!img.hasAttribute('alt')) {
        missingAltItems.push({
          selector: describeElement(img),
          src: (img.getAttribute('src') || '').slice(0, 80),
        });
      }
    }

    // Horizontal overflow (e.g. WCAG 1.4.10 Reflow at 320px, or scoped container overflow)
    const isScoped = scope !== doc;
    const innerWidth = win.innerWidth ?? 0;
    const scrollWidth = isScoped
      ? (scope.scrollWidth ?? 0)
      : (doc.documentElement?.scrollWidth ?? 0);
    const availableWidth = isScoped ? (scope.clientWidth ?? innerWidth) : innerWidth;
    const overflowPx = Math.max(0, scrollWidth - availableWidth);

    // Auto-playing media without muted or controls
    const autoplayItems = [];
    for (const media of scope.querySelectorAll('video[autoplay], audio[autoplay]')) {
      const muted = Boolean(media.muted || media.hasAttribute('muted'));
      const controls = media.hasAttribute('controls');
      if (!muted || !controls) {
        autoplayItems.push({
          selector: describeElement(media),
          tag: media.tagName.toLowerCase(),
          muted,
          controls,
        });
      }
    }

    return {
      viewport: { width: innerWidth, height: win.innerHeight ?? 0 },
      measured: {
        targetSpacing,
        contrastFailures: {
          count: contrastItems.length,
          assumedWhiteBgCount,
          items: contrastItems,
        },
        unlabeledFormControls: {
          count: unlabeledItems.length,
          placeholderOnlyCount,
          items: unlabeledItems,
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
          ...(isScoped ? { clientWidth: availableWidth } : {}),
          overflowPx,
        },
        autoplayMedia: {
          count: autoplayItems.length,
          items: autoplayItems,
        },
      },
      heuristicWarnings: {
        focusOutlineSuppressed: {
          count: focusOutlineSuppressed.length,
          note: 'Static default style check only; verify runtime :focus / :focus-visible rings interactively.',
          items: focusOutlineSuppressed,
        },
      },
      unverified: [
        'Screen-reader announcements, ARIA live regions, and assistive technology behavior',
        'Keyboard focus-trap dynamics, skip-link flow, and runtime :focus-visible indicators',
        'Real touch accuracy, thumb-zone ergonomics, and motor error rates on physical devices',
        'User comprehension, mental-model fit, and copy clarity',
        'Task completion speed, retention, and conversion impact',
      ],
    };
  }

  const api = {
    parseColor,
    compositeOver,
    relativeLuminance,
    contrastRatio,
    evaluateTargetSpacing,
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
      compositeOver,
      relativeLuminance,
      contrastRatio,
      evaluateTargetSpacing,
      runDomUxProbe,
    };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
