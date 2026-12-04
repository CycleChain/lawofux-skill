import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
  parseColor,
  resolveBrowserColor,
  compositeOver,
  relativeLuminance,
  contrastRatio,
  evaluateTargetSpacing,
  inspectFocusOutlineSuppression,
  queryAllDeep,
  runDomUxProbe,
} from './dom_ux_probe.js';

function makeEl(
  tag,
  {
    attrs = {},
    rect = { left: 0, top: 0, width: 44, height: 44 },
    style = { display: 'block', visibility: 'visible' },
    text = '',
    parent = null,
    parentNode = null,
    childNodes = null,
    labels = null,
    closestFn = null,
    disabled = false,
    shadowRoot = null,
    rootNode = null,
    open = false,
    onpaste = undefined,
    contentDocument = undefined,
    contentDocumentThrows = false,
    querySelectorAllFn = null,
  } = {},
) {
  const el = {
    nodeType: 1,
    tagName: tag,
    id: attrs.id || '',
    className: attrs.class || '',
    textContent: text,
    childNodes: childNodes ?? (text ? [{ nodeType: 3, nodeValue: text }] : []),
    parentElement: parent,
    parentNode: parentNode ?? parent,
    muted: Boolean(attrs.muted),
    disabled: Boolean(disabled || Object.prototype.hasOwnProperty.call(attrs, 'disabled')),
    open: Boolean(open || Object.prototype.hasOwnProperty.call(attrs, 'open')),
    onpaste,
    labels,
    shadowRoot,
    hasAttribute: (name) => Object.prototype.hasOwnProperty.call(attrs, name),
    getAttribute: (name) => (Object.prototype.hasOwnProperty.call(attrs, name) ? String(attrs[name]) : null),
    getBoundingClientRect: () => rect,
    closest: closestFn || (() => null),
    getRootNode: () => rootNode || null,
    _style: style,
  };
  if (querySelectorAllFn) {
    el.querySelectorAll = querySelectorAllFn;
  }
  if (contentDocumentThrows) {
    Object.defineProperty(el, 'contentDocument', {
      get() {
        throw new DOMException('Blocked cross-origin frame', 'SecurityError');
      },
    });
  } else if (contentDocument !== undefined) {
    el.contentDocument = contentDocument;
  }
  return el;
}

describe('parseColor & compositeOver', () => {
  it('parses hex and rgb/rgba formats cleanly', () => {
    assert.deepEqual(parseColor('#000'), { r: 0, g: 0, b: 0, a: 1 });
    assert.deepEqual(parseColor('#ffffff'), { r: 255, g: 255, b: 255, a: 1 });
    assert.deepEqual(parseColor('rgb(118, 118, 118)'), { r: 118, g: 118, b: 118, a: 1 });
    assert.deepEqual(parseColor('rgba(0, 0, 0, 0.5)'), { r: 0, g: 0, b: 0, a: 0.5 });
    assert.deepEqual(parseColor('rgb(255 0 128 / 50%)'), { r: 255, g: 0, b: 128, a: 0.5 });
  });

  it('parses hsl() and hsla() in CSS Color 3 comma and Color 4 space/slash syntax', () => {
    assert.deepEqual(parseColor('hsl(0, 100%, 50%)'), { r: 255, g: 0, b: 0, a: 1 });
    assert.deepEqual(parseColor('hsl(120, 100%, 50%)'), { r: 0, g: 255, b: 0, a: 1 });
    assert.deepEqual(parseColor('hsla(240, 100%, 50%, 0.5)'), { r: 0, g: 0, b: 255, a: 0.5 });
    assert.deepEqual(parseColor('hsl(120 100% 50% / 50%)'), { r: 0, g: 255, b: 0, a: 0.5 });
    assert.deepEqual(parseColor('hsla(0.5turn 100% 50% / 0.25)'), { r: 0, g: 255, b: 255, a: 0.25 });
    assert.deepEqual(parseColor('hsl(200grad, 100%, 50%)'), { r: 0, g: 255, b: 255, a: 1 });
    assert.deepEqual(parseColor('hsl(3.141592653589793rad 100% 50%)'), { r: 0, g: 255, b: 255, a: 1 });
    assert.deepEqual(parseColor('hsl(-120, 100%, 50%)'), { r: 0, g: 0, b: 255, a: 1 });
    assert.deepEqual(parseColor('hsl(480deg 100 50)'), { r: 0, g: 255, b: 0, a: 1 });
    assert.deepEqual(parseColor('hsl(0, 0%, 50%)'), { r: 127.5, g: 127.5, b: 127.5, a: 1 });
    assert.equal(contrastRatio('hsl(0 0% 0%)', 'hsl(0 0% 100%)'), 21);

    assert.equal(parseColor('hsl(120px, 50%, 50%)'), null);
    assert.equal(parseColor('hsl(120, 150%, 50%)'), null);
    assert.equal(parseColor('hsl(120, 50%, -10%)'), null);
    assert.equal(parseColor('hsl(120, 50, 50)'), null);
    assert.equal(parseColor('hsl(120 50% 50%, 0.5)'), null);
    assert.equal(parseColor('hsl(120 50% 50% / )'), null);
  });

  it('returns null for invalid or transparent keyword inputs', () => {
    assert.equal(parseColor('transparent'), null);
    assert.equal(parseColor('not-a-color'), null);
    assert.equal(parseColor('#12'), null);
    assert.equal(parseColor('#gggggg'), null);
    assert.equal(parseColor('rgb(300, 0, 0)'), null);
    assert.equal(parseColor('rgba(0, 0, 0, 1.5)'), null);
    assert.equal(parseColor(''), null);
    assert.equal(parseColor(null), null);
  });

  it('alpha-composites translucent foreground over opaque background', () => {
    const blended = compositeOver({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255, a: 1 });
    assert.deepEqual(blended, { r: 127.5, g: 127.5, b: 127.5, a: 1 });
  });

  it('resolves CSS Color 4 strings via lazy 1x1 canvas helper and counts unparseable colors in mock DOM', () => {
    const known = new Map([
      ['oklch(0.62 0.15 240)', [0, 143, 214, 255]],
      ['color(display-p3 0.8 0.2 0.2 / 0.5)', [222, 24, 41, 128]],
      ['#010203', [1, 2, 3, 255]],
      ['#040506', [4, 5, 6, 255]],
    ]);
    let createCanvasCalls = 0;
    const mockCanvasDoc = {
      createElement(tag) {
        assert.equal(tag, 'canvas');
        createCanvasCalls += 1;
        let current = '#000000';
        return {
          width: 0,
          height: 0,
          getContext() {
            return {
              get fillStyle() {
                return current;
              },
              set fillStyle(val) {
                if (known.has(val)) current = val;
              },
              clearRect() {},
              fillRect() {},
              getImageData() {
                return { data: new Uint8ClampedArray(known.get(current) || [0, 0, 0, 0]) };
              },
            };
          },
        };
      },
    };

    assert.deepEqual(resolveBrowserColor('oklch(0.62 0.15 240)', mockCanvasDoc), [0, 143, 214, 1]);
    assert.deepEqual(resolveBrowserColor('color(display-p3 0.8 0.2 0.2 / 0.5)', mockCanvasDoc), [222, 24, 41, 0.502]);
    assert.equal(resolveBrowserColor('not-a-color', mockCanvasDoc), null);
    assert.equal(resolveBrowserColor('transparent', mockCanvasDoc), null);
    // Lazy 1x1 canvas is cached per document
    assert.equal(createCanvasCalls, 1);

    // Without canvas support (Node mock DOM), oklch() increments measured.unparseableColorCount
    const oklchFg = makeEl('P', {
      style: { display: 'block', visibility: 'visible', color: 'oklch(0.65 0.15 240)', backgroundColor: '#ffffff', fontSize: '16px' },
      text: 'Modern token fg',
    });
    const oklchBg = makeEl('P', {
      style: { display: 'block', visibility: 'visible', color: '#ffffff', backgroundColor: 'oklch(0.2 0.04 240)', fontSize: '16px' },
      text: 'Modern token bg',
    });
    const doc = {
      documentElement: { scrollWidth: 320, lang: 'en' },
      querySelectorAll(sel) {
        return sel === '*' ? [oklchFg, oklchBg] : [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };
    const report = runDomUxProbe(doc, win);
    assert.equal(report.measured.unparseableColorCount, 2);
    assert.equal(report.measured.contrastFailures.count, 0);
    assert.ok(report.unverified.some((u) => u.includes('2 element color(s) could not be parsed')));
  });
});

describe('relativeLuminance & contrastRatio (WCAG 2.2)', () => {
  it('computes exact WCAG 2.2 luminance endpoints and 0.04045 threshold', () => {
    assert.equal(relativeLuminance({ r: 0, g: 0, b: 0 }), 0);
    assert.equal(relativeLuminance({ r: 255, g: 255, b: 255 }), 1);
    // Channel value 10 -> 10/255 = 0.039215... <= 0.04045 uses linear branch s / 12.92
    const expectedLow = (10 / 255) / 12.92;
    assert.ok(Math.abs(relativeLuminance({ r: 10, g: 10, b: 10 }) - expectedLow) < 1e-12);
  });

  it('matches WCAG contrast extremes and AA 4.5:1 boundary', () => {
    assert.equal(contrastRatio('#000000', '#ffffff'), 21);
    assert.equal(contrastRatio('#ffffff', '#ffffff'), 1);

    const passBoundary = contrastRatio('#767676', '#ffffff');
    const failBoundary = contrastRatio('#777777', '#ffffff');
    assert.ok(passBoundary >= 4.5, `expected #767676 on #fff >= 4.5, got ${passBoundary}`);
    assert.ok(failBoundary < 4.5, `expected #777777 on #fff < 4.5, got ${failBoundary}`);
  });

  it('handles alpha compositing for rgba(0, 0, 0, 0.5) on white', () => {
    const ratio = contrastRatio('rgba(0, 0, 0, 0.5)', '#ffffff');
    assert.equal(ratio, 3.98);
  });

  it('returns null when either color is invalid', () => {
    assert.equal(contrastRatio('invalid', '#ffffff'), null);
    assert.equal(contrastRatio('#000000', 'transparent'), null);
  });
});

describe('evaluateTargetSpacing (WCAG 2.2 SC 2.5.8 & 2.5.5)', () => {
  it('passes 24x24 targets for AA while flagging AAA <44px advisory', () => {
    const res = evaluateTargetSpacing([
      { left: 0, top: 0, width: 24, height: 24, id: 'btn-a' },
      { left: 24, top: 0, width: 44, height: 44, id: 'btn-b' },
    ]);
    assert.equal(res.totalChecked, 2);
    assert.equal(res.aaFailures.length, 0);
    assert.equal(res.aaSpacingPassed.length, 0);
    assert.equal(res.aaaAdvisoryCount, 1);
  });

  it('passes 16x16 targets spaced >=24px center-to-center via AA spacing exception', () => {
    const res = evaluateTargetSpacing([
      { left: 0, top: 0, width: 16, height: 16, id: 'icon-1' },
      { left: 24, top: 0, width: 16, height: 16, id: 'icon-2' },
    ]);
    assert.equal(res.aaFailures.length, 0);
    assert.equal(res.aaSpacingPassed.length, 2);
    assert.equal(res.aaaAdvisoryCount, 2);
  });

  it('fails adjacent 16x16 targets separated by only 4px', () => {
    const res = evaluateTargetSpacing([
      { left: 0, top: 0, width: 16, height: 16, id: 'tight-1' },
      { left: 20, top: 0, width: 16, height: 16, id: 'tight-2' },
    ]);
    assert.equal(res.aaFailures.length, 2);
    assert.equal(res.aaSpacingPassed.length, 0);
    assert.equal(res.aaaAdvisoryCount, 2);
  });

  it('fails undersized target whose 24px circle intersects an adjacent standard target box', () => {
    const res = evaluateTargetSpacing([
      { left: 0, top: 0, width: 16, height: 16, id: 'small' },
      { left: 18, top: 0, width: 32, height: 32, id: 'large' },
    ]);
    assert.equal(res.aaFailures.length, 1);
    assert.equal(res.aaFailures[0].id, 'small');
  });

  it('skips zero-size hidden rects cleanly without false collisions', () => {
    const res = evaluateTargetSpacing([
      { left: 0, top: 0, width: 0, height: 0, id: 'hidden-1' },
      { left: 2, top: 2, width: 16, height: 0, id: 'hidden-2' },
      { left: 0, top: 0, width: 16, height: 16, id: 'visible-only' },
    ]);
    assert.equal(res.skippedHidden, 2);
    assert.equal(res.totalChecked, 1);
    assert.equal(res.aaFailures.length, 0);
    assert.equal(res.aaSpacingPassed.length, 1);
  });

  it('exempts inline prose links from AA/AAA failures under SC 2.5.8 and reports inlineSkippedCount', () => {
    const res = evaluateTargetSpacing([
      { left: 0, top: 0, width: 48, height: 18, id: 'inline-1', inline: true },
      { left: 52, top: 0, width: 48, height: 18, id: 'inline-2', inline: true },
      { left: 0, top: 40, width: 16, height: 16, id: 'tight-a' },
      { left: 20, top: 40, width: 16, height: 16, id: 'tight-b' },
    ]);
    assert.equal(res.inlineSkippedCount, 2);
    assert.equal(res.aaFailures.length, 2);
    assert.deepEqual(res.aaFailures.map((f) => f.id), ['tight-a', 'tight-b']);
    assert.equal(res.aaaAdvisoryCount, 2);
  });
});

describe('runDomUxProbe guard & mock DOM contract', () => {
  it('throws cleanly when called without document/window in Node', () => {
    assert.throws(() => runDomUxProbe(undefined, undefined), /requires browser document and window/);
  });

  it('returns measured, heuristicWarnings, and unverified sections on a minimal mock DOM', () => {
    const inputEl = makeEl('INPUT', {
      attrs: { type: 'email', placeholder: 'Email', tabindex: '2' },
      rect: { left: 0, top: 0, width: 16, height: 16 },
      style: {
        display: 'block',
        visibility: 'visible',
        outlineStyle: 'none',
        outlineWidth: '0px',
        color: '#777777',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        fontSize: '14px',
        fontWeight: '400',
      },
      text: 'Low contrast text',
    });

    const imgEl = makeEl('IMG', {
      attrs: { src: 'hero.png' },
      rect: { left: 0, top: 40, width: 100, height: 50 },
      style: { display: 'block', visibility: 'visible' },
    });

    const videoEl = makeEl('VIDEO', {
      attrs: { autoplay: '' },
      rect: { left: 0, top: 100, width: 200, height: 100 },
      style: { display: 'block', visibility: 'visible' },
    });

    const doc = {
      documentElement: { scrollWidth: 360, lang: 'en' },
      styleSheets: [
        {
          cssRules: [
            { selectorText: 'input:focus', style: { outline: 'none' } },
          ],
        },
      ],
      querySelectorAll(selector) {
        if (selector.includes('a[href]')) return [inputEl];
        if (selector === '*') return [inputEl, imgEl, videoEl];
        if (selector.includes('select')) return [inputEl];
        if (selector === '[tabindex]') return [inputEl];
        if (selector === 'img') return [imgEl];
        if (selector.includes('video[autoplay]')) return [videoEl];
        return [];
      },
    };

    const win = {
      innerWidth: 320,
      innerHeight: 640,
      getComputedStyle: (el) => el._style,
    };

    const report = runDomUxProbe(doc, win);
    assert.equal(report.schemaVersion, '1.0');
    assert.equal(report.evidenceLevel, 'dom-runtime-measurement');
    assert.deepEqual(report.viewport, { width: 320, height: 640 });
    assert.equal(report.measured.contrastFailures.count, 1);
    assert.equal(report.measured.contrastFailures.assumedWhiteBgCount, 1);
    assert.equal(report.measured.unlabeledFormControls.count, 1);
    assert.equal(report.measured.unlabeledFormControls.placeholderOnlyCount, 1);
    assert.equal(report.measured.positiveTabindex.count, 1);
    assert.equal(report.measured.imagesMissingAlt.count, 1);
    assert.equal(report.measured.horizontalOverflow.hasOverflow, true);
    assert.equal(report.measured.horizontalOverflow.overflowPx, 40);
    assert.equal(report.measured.autoplayMedia.count, 1);
    assert.equal(report.heuristicWarnings.focusOutlineSuppressed.count, 1);
    assert.ok(Array.isArray(report.unverified) && report.unverified.length >= 4);
  });

  it('scopes queries and horizontal overflow to an explicit root container', () => {
    const outsideInput = makeEl('INPUT', {
      attrs: { type: 'text', placeholder: 'Outside', tabindex: '5' },
      rect: { left: 0, top: 0, width: 16, height: 16 },
      style: {
        display: 'block',
        visibility: 'visible',
        outlineStyle: 'none',
        outlineWidth: '0px',
        color: '#888888',
        backgroundColor: '#ffffff',
        fontSize: '14px',
        fontWeight: '400',
      },
      text: 'Outside failure',
    });
    const outsideImg = makeEl('IMG', {
      attrs: { src: 'outside.png' },
      rect: { left: 0, top: 30, width: 50, height: 50 },
      style: { display: 'block', visibility: 'visible' },
    });
    const outsideVideo = makeEl('VIDEO', {
      attrs: { autoplay: '' },
      rect: { left: 0, top: 90, width: 100, height: 50 },
      style: { display: 'block', visibility: 'visible' },
    });

    const docLabel = makeEl('LABEL', {
      attrs: { for: 'scoped-email' },
      rect: { left: 0, top: 0, width: 80, height: 20 },
      style: { display: 'block', visibility: 'visible' },
      text: 'Email address',
    });
    const scopedInput = makeEl('INPUT', {
      attrs: { id: 'scoped-email', type: 'email' },
      rect: { left: 0, top: 20, width: 44, height: 44 },
      style: {
        display: 'block',
        visibility: 'visible',
        outlineStyle: 'solid',
        outlineWidth: '2px',
        color: '#000000',
        backgroundColor: '#ffffff',
        fontSize: '16px',
        fontWeight: '400',
      },
    });
    const scopedText = makeEl('P', {
      rect: { left: 0, top: 70, width: 200, height: 20 },
      style: {
        display: 'block',
        visibility: 'visible',
        color: '#777777',
        backgroundColor: '#ffffff',
        fontSize: '14px',
        fontWeight: '400',
      },
      text: 'Scoped low contrast',
    });

    const doc = {
      documentElement: { scrollWidth: 1024 },
      querySelectorAll(selector) {
        if (selector === 'label[for]') return [docLabel];
        if (selector.includes('a[href]')) return [outsideInput, scopedInput];
        if (selector === '*') return [outsideInput, outsideImg, outsideVideo, scopedInput, scopedText];
        if (selector.includes('select')) return [outsideInput, scopedInput];
        if (selector === '[tabindex]') return [outsideInput];
        if (selector === 'img') return [outsideImg];
        if (selector.includes('video[autoplay]')) return [outsideVideo];
        return [];
      },
    };

    const makeRoot = (scrollWidth, clientWidth) => ({
      scrollWidth,
      clientWidth,
      querySelectorAll(selector) {
        if (selector.includes('a[href]')) return [scopedInput];
        if (selector === '*') return [scopedInput, scopedText];
        if (selector.includes('select')) return [scopedInput];
        return [];
      },
    });

    const win = {
      innerWidth: 1024,
      innerHeight: 768,
      getComputedStyle: (el) => el._style,
    };

    const overflowingReport = runDomUxProbe(doc, win, makeRoot(420, 320));
    assert.equal(overflowingReport.measured.targetSpacing.totalChecked, 1);
    assert.equal(overflowingReport.measured.contrastFailures.count, 1);
    assert.equal(overflowingReport.measured.contrastFailures.items[0].text, 'Scoped low contrast');
    assert.equal(overflowingReport.measured.unlabeledFormControls.count, 0);
    assert.equal(overflowingReport.measured.positiveTabindex.count, 0);
    assert.equal(overflowingReport.measured.imagesMissingAlt.count, 0);
    assert.equal(overflowingReport.measured.autoplayMedia.count, 0);
    assert.equal(overflowingReport.heuristicWarnings.focusOutlineSuppressed.count, 0);
    assert.equal(overflowingReport.heuristicWarnings.structuralIssues.missingHtmlLang, false);
    assert.equal(overflowingReport.measured.horizontalOverflow.hasOverflow, true);
    assert.equal(overflowingReport.measured.horizontalOverflow.scrollWidth, 420);
    assert.equal(overflowingReport.measured.horizontalOverflow.clientWidth, 320);
    assert.equal(overflowingReport.measured.horizontalOverflow.overflowPx, 100);

    // Non-overflowing container stays clean even when document itself overflows the viewport
    doc.documentElement.scrollWidth = 1400;
    const cleanRootReport = runDomUxProbe(doc, win, makeRoot(300, 320));
    assert.equal(cleanRootReport.measured.horizontalOverflow.hasOverflow, false);
    assert.equal(cleanRootReport.measured.horizontalOverflow.overflowPx, 0);
  });

  it('loads as a classic browser <script> via UMD/IIFE without type="module"', () => {
    const code = fs.readFileSync(new URL('./dom_ux_probe.js', import.meta.url), 'utf8');
    const buttonEl = makeEl('BUTTON', {
      attrs: { id: 'cta' },
      rect: { left: 0, top: 0, width: 44, height: 44 },
      style: {
        display: 'inline-block',
        visibility: 'visible',
        outlineStyle: 'solid',
        outlineWidth: '2px',
        color: '#000000',
        backgroundColor: '#ffffff',
        fontSize: '16px',
        fontWeight: '600',
      },
      text: 'Continue',
    });

    const doc = {
      documentElement: { scrollWidth: 320, lang: 'en' },
      querySelectorAll(selector) {
        if (selector.includes('a[href]')) return [buttonEl];
        if (selector === '*') return [buttonEl];
        return [];
      },
    };
    const win = {
      innerWidth: 320,
      innerHeight: 640,
      getComputedStyle: (el) => el._style,
    };
    const sandbox = { window: win, document: doc };
    sandbox.globalThis = sandbox;

    vm.runInNewContext(code, sandbox, { filename: 'dom_ux_probe.js' });
    // Re-running in the same VM context must not fail (DevTools paste / repeated injection)
    vm.runInContext(code, sandbox, { filename: 'dom_ux_probe.js' });

    assert.equal(typeof win.runDomUxProbe, 'function');
    assert.equal(typeof sandbox.runDomUxProbe, 'function');
    assert.equal(typeof win.DomUxProbe, 'object');
    assert.equal(typeof sandbox.DomUxProbe, 'object');
    assert.equal(win.DomUxProbe.runDomUxProbe, win.runDomUxProbe);
    assert.equal(win.DomUxProbe.contrastRatio('#000000', '#ffffff'), 21);
    for (const key of [
      'parseColor',
      'resolveBrowserColor',
      'compositeOver',
      'relativeLuminance',
      'contrastRatio',
      'evaluateTargetSpacing',
      'inspectFocusOutlineSuppression',
      'queryAllDeep',
      'runDomUxProbe',
    ]) {
      assert.equal(typeof win.DomUxProbe[key], 'function');
    }

    const report = win.runDomUxProbe();
    assert.equal(report.viewport.width, 320);
    assert.equal(report.viewport.height, 640);
    assert.equal(report.measured.targetSpacing.totalChecked, 1);
    assert.equal(report.measured.contrastFailures.count, 0);
    assert.equal(report.measured.horizontalOverflow.hasOverflow, false);
  });
});

describe('real-page DOM accuracy, Shadow DOM, stylesheets & unified findings', () => {
  it('excludes lowercase SVG and title elements from text contrast checks', () => {
    const svgEl = makeEl('svg', {
      style: { display: 'inline-block', visibility: 'visible', color: '#cccccc', backgroundColor: '#ffffff' },
      text: 'SVG fallback text',
    });
    const svgTitle = makeEl('title', {
      parent: svgEl,
      style: { display: 'inline', visibility: 'visible', color: '#cccccc', backgroundColor: '#ffffff' },
      text: 'Low contrast svg title',
    });
    const doc = {
      documentElement: { scrollWidth: 320, lang: 'en' },
      querySelectorAll(sel) {
        return sel === '*' ? [svgEl, svgTitle] : [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };
    const report = runDomUxProbe(doc, win);
    assert.equal(report.measured.contrastFailures.count, 0);
  });

  it('computes union hit rect for <label>-wrapped and el.labels checkboxes and skips disabled targets', () => {
    const labelA = makeEl('LABEL', {
      rect: { left: 0, top: 0, width: 220, height: 44 },
      style: { display: 'flex', visibility: 'visible' },
      text: 'Enable notifications',
    });
    const checkboxA = makeEl('INPUT', {
      attrs: { type: 'checkbox', id: 'chk-a' },
      rect: { left: 8, top: 12, width: 20, height: 20 },
      style: { display: 'inline-block', visibility: 'visible' },
      closestFn: (sel) => (sel === 'label' ? labelA : null),
    });

    const labelB = makeEl('LABEL', {
      rect: { left: 0, top: 48, width: 220, height: 44 },
      style: { display: 'flex', visibility: 'visible' },
      text: 'Agree to terms',
    });
    const checkboxB = makeEl('INPUT', {
      attrs: { type: 'checkbox', id: 'chk-b' },
      rect: { left: 8, top: 60, width: 20, height: 20 },
      style: { display: 'inline-block', visibility: 'visible' },
      labels: [labelB],
    });

    const disabledTinyBtn = makeEl('BUTTON', {
      attrs: { 'aria-disabled': 'true' },
      rect: { left: 10, top: 14, width: 12, height: 12 },
      style: { display: 'inline-block', visibility: 'visible' },
      text: 'Disabled',
    });
    const nativeDisabledBtn = makeEl('BUTTON', {
      disabled: true,
      rect: { left: 10, top: 14, width: 12, height: 12 },
      style: { display: 'inline-block', visibility: 'visible' },
      text: 'Native disabled',
    });

    const doc = {
      documentElement: { scrollWidth: 320, lang: 'en' },
      querySelectorAll(sel) {
        if (sel.includes('a[href]')) return [checkboxA, checkboxB, disabledTinyBtn, nativeDisabledBtn];
        if (sel === '*') return [labelA, checkboxA, labelB, checkboxB, disabledTinyBtn, nativeDisabledBtn];
        if (sel.includes('select')) return [checkboxA, checkboxB];
        return [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };
    const report = runDomUxProbe(doc, win);
    assert.equal(report.measured.targetSpacing.totalChecked, 2);
    assert.equal(report.measured.targetSpacing.aaFailures.length, 0);
    assert.equal(report.measured.targetSpacing.aaaAdvisoryCount, 0);
    assert.equal(report.measured.unlabeledFormControls.count, 0);
  });

  it('rejects whitespace-only <label> and flags nameless icon-only buttons/links', () => {
    const emptyLabel = makeEl('LABEL', {
      rect: { left: 0, top: 0, width: 120, height: 44 },
      style: { display: 'block', visibility: 'visible' },
      text: '   \n\t  ',
    });
    const inputInEmptyLabel = makeEl('INPUT', {
      attrs: { type: 'text', id: 'empty-lbl-input' },
      rect: { left: 0, top: 0, width: 120, height: 44 },
      style: { display: 'block', visibility: 'visible' },
      labels: [emptyLabel],
      closestFn: (sel) => (sel === 'label' ? emptyLabel : null),
    });

    const namelessBtn = makeEl('BUTTON', {
      attrs: { id: 'icon-only' },
      rect: { left: 0, top: 60, width: 44, height: 44 },
      style: { display: 'inline-flex', visibility: 'visible' },
      text: '   ',
    });
    const namelessLink = makeEl('A', {
      attrs: { href: '/settings', id: 'icon-link' },
      rect: { left: 60, top: 60, width: 44, height: 44 },
      style: { display: 'inline-flex', visibility: 'visible' },
      text: '',
    });
    const imgAlt = makeEl('IMG', { attrs: { alt: 'Home' } });
    const namedByImgBtn = makeEl('BUTTON', {
      attrs: { id: 'img-btn' },
      rect: { left: 120, top: 60, width: 44, height: 44 },
      style: { display: 'inline-flex', visibility: 'visible' },
      childNodes: [imgAlt],
    });
    const namedByAriaBtn = makeEl('DIV', {
      attrs: { role: 'button', 'aria-label': 'Close modal', id: 'aria-btn' },
      rect: { left: 180, top: 60, width: 44, height: 44 },
      style: { display: 'inline-flex', visibility: 'visible' },
    });

    const doc = {
      documentElement: { scrollWidth: 320, lang: 'en' },
      querySelectorAll(sel) {
        if (sel.includes('a[href]')) return [inputInEmptyLabel, namelessBtn, namelessLink, namedByImgBtn, namedByAriaBtn];
        if (sel === '*') return [emptyLabel, inputInEmptyLabel, namelessBtn, namelessLink, namedByImgBtn, namedByAriaBtn];
        if (sel.includes('select')) return [inputInEmptyLabel];
        return [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };
    const report = runDomUxProbe(doc, win);

    assert.equal(report.measured.unlabeledFormControls.count, 1);
    assert.equal(report.measured.namelessInteractiveControls.count, 2);
    assert.deepEqual(
      report.measured.namelessInteractiveControls.items.map((x) => x.selector),
      ['button#icon-only', 'a#icon-link'],
    );
    const nameFindings = report.findings.filter((f) => f.rule === 'wcag-4.1.2-accessible-name');
    assert.equal(nameFindings.length, 2);
  });

  it('excludes opacity:0, visibility:collapse, .sr-only, composites ancestor opacity, and flags backgroundImage', () => {
    const body = makeEl('BODY', {
      rect: { left: 0, top: 0, width: 800, height: 600 },
      style: { display: 'block', visibility: 'visible', backgroundColor: '#ffffff', opacity: '1' },
    });
    const hiddenOpacity = makeEl('P', {
      parent: body,
      style: { display: 'block', visibility: 'visible', opacity: '0', color: '#cccccc' },
      text: 'Invisible opacity 0',
    });
    const hiddenCollapse = makeEl('P', {
      parent: body,
      style: { display: 'block', visibility: 'collapse', color: '#cccccc' },
      text: 'Collapsed text',
    });
    const srOnly = makeEl('SPAN', {
      parent: body,
      rect: { left: 0, top: 0, width: 1, height: 1 },
      style: { display: 'block', visibility: 'visible', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', color: '#cccccc' },
      text: 'Screen reader only',
    });
    const fadedAncestor = makeEl('DIV', {
      parent: body,
      rect: { left: 0, top: 20, width: 300, height: 40 },
      style: { display: 'block', visibility: 'visible', opacity: '0.5', backgroundColor: 'transparent' },
    });
    const fadedText = makeEl('P', {
      parent: fadedAncestor,
      rect: { left: 0, top: 20, width: 300, height: 24 },
      style: { display: 'block', visibility: 'visible', color: '#000000', backgroundColor: 'transparent', fontSize: '16px' },
      text: 'Black text faded by parent opacity',
    });
    const gradientHero = makeEl('DIV', {
      parent: body,
      rect: { left: 0, top: 80, width: 400, height: 120 },
      style: { display: 'block', visibility: 'visible', backgroundImage: 'linear-gradient(90deg, #111, #333)' },
    });
    const heroText = makeEl('P', {
      parent: gradientHero,
      rect: { left: 10, top: 90, width: 200, height: 24 },
      style: { display: 'block', visibility: 'visible', color: '#ffffff', backgroundColor: 'transparent', fontSize: '16px' },
      text: 'White text on gradient',
    });

    const doc = {
      documentElement: { scrollWidth: 800, clientWidth: 800, lang: 'en' },
      querySelectorAll(sel) {
        return sel === '*' ? [body, hiddenOpacity, hiddenCollapse, srOnly, fadedAncestor, fadedText, gradientHero, heroText] : [];
      },
    };
    const win = { innerWidth: 800, innerHeight: 600, getComputedStyle: (el) => el._style };
    const report = runDomUxProbe(doc, win);

    assert.equal(report.measured.contrastFailures.count, 1);
    assert.equal(report.measured.contrastFailures.items[0].text, 'Black text faded by parent opacity');
    assert.equal(report.measured.contrastFailures.items[0].ratio, 3.98);
    assert.equal(report.heuristicWarnings.contrastOverBackgroundImage.count, 1);
    assert.equal(report.heuristicWarnings.contrastOverBackgroundImage.items[0].text, 'White text on gradient');
  });

  it('walks open Shadow DOM, hops ShadowRoot.host for backgrounds, and reports cross-origin iframes', () => {
    const darkHost = makeEl('MY-CARD', {
      attrs: { id: 'card-1' },
      rect: { left: 0, top: 0, width: 320, height: 160 },
      style: { display: 'block', visibility: 'visible', backgroundColor: '#111827' },
    });
    const shadowRoot = {
      host: darkHost,
      querySelectorAll(sel) {
        if (sel.includes('a[href]')) return [shadowBtn];
        if (sel === '*') return [shadowText, shadowBtn];
        return [];
      },
    };
    const shadowText = makeEl('P', {
      parent: null,
      parentNode: shadowRoot,
      rootNode: shadowRoot,
      rect: { left: 10, top: 10, width: 200, height: 24 },
      style: { display: 'block', visibility: 'visible', color: '#ffffff', backgroundColor: 'transparent', fontSize: '16px' },
      text: 'White text over dark shadow host',
    });
    const shadowBtn = makeEl('BUTTON', {
      attrs: { id: 'shadow-icon' },
      parent: null,
      parentNode: shadowRoot,
      rootNode: shadowRoot,
      rect: { left: 10, top: 50, width: 44, height: 44 },
      style: { display: 'inline-flex', visibility: 'visible' },
      text: '',
    });
    darkHost.shadowRoot = shadowRoot;

    const crossOriginIframe = makeEl('IFRAME', {
      attrs: { src: 'https://payments.example/embed' },
      rect: { left: 0, top: 200, width: 320, height: 200 },
      style: { display: 'block', visibility: 'visible' },
      contentDocumentThrows: true,
    });

    const doc = {
      documentElement: { scrollWidth: 320, clientWidth: 320, lang: 'en' },
      querySelectorAll(sel) {
        if (sel.includes('a[href]')) return [];
        if (sel === '*') return [darkHost, crossOriginIframe];
        return [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };

    assert.equal(queryAllDeep(doc, '*').length, 4);
    const report = runDomUxProbe(doc, win);
    // White text inside ShadowRoot resolves darkHost #111827 -> high contrast (0 failures!)
    assert.equal(report.measured.contrastFailures.count, 0);
    // Shadow button was discovered inside ShadowRoot and caught as nameless
    assert.equal(report.measured.targetSpacing.totalChecked, 1);
    assert.equal(report.measured.namelessInteractiveControls.count, 1);
    assert.equal(report.measured.namelessInteractiveControls.items[0].selector, 'button#shadow-icon');
    // Unreadable cross-origin iframe recorded in unverified[]
    assert.ok(report.unverified.some((u) => u.includes('1 cross-origin or unreadable <iframe>')));
  });

  it('detects :focus/:focus-visible outline suppression in stylesheets without resting-state false positives', () => {
    const crossOriginSheet = {
      get cssRules() {
        throw new DOMException('Cannot access cross-origin stylesheet', 'SecurityError');
      },
    };
    const readableSheet = {
      cssRules: [
        // Safe :focus-visible outline
        { selectorText: 'button:focus-visible', style: { outline: '3px solid #1d4ed8' } },
        // Safe replacement via box-shadow
        { selectorText: 'a:focus', style: { outline: 'none', boxShadow: '0 0 0 3px #1d4ed8' } },
        // Safe replacement via border-color
        { selectorText: 'input:focus', style: { outlineStyle: 'none', borderColor: '#1d4ed8' } },
        // Safe mouse-only suppression
        { selectorText: 'button:focus:not(:focus-visible)', style: { outline: 'none' } },
        // Unreplaced suppression (should flag)
        { selectorText: '.bad-btn:focus', style: { outline: 'none', boxShadow: 'none' } },
        // Nested @media rule with zero outline-width (should flag)
        {
          cssRules: [
            { selectorText: '.card a:focus-visible', style: { outlineWidth: '0px' } },
          ],
        },
      ],
    };

    const restingBtn = makeEl('BUTTON', {
      attrs: { id: 'resting' },
      rect: { left: 0, top: 0, width: 80, height: 44 },
      // Resting unfocused button naturally has outlineStyle: 'none' -> must NOT trigger false positive
      style: { display: 'inline-flex', visibility: 'visible', outlineStyle: 'none', outlineWidth: '0px' },
      text: 'Save',
    });

    const doc = {
      documentElement: { scrollWidth: 320, clientWidth: 320, lang: 'en' },
      styleSheets: [crossOriginSheet, readableSheet],
      querySelectorAll(sel) {
        if (sel.includes('a[href]')) return [restingBtn];
        if (sel === '*') return [restingBtn];
        return [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };

    const inspected = inspectFocusOutlineSuppression(doc);
    assert.equal(inspected.unreadableSheets, 1);
    assert.deepEqual(
      inspected.items.map((i) => i.selector),
      ['.bad-btn:focus', '.card a:focus-visible'],
    );

    const report = runDomUxProbe(doc, win);
    assert.equal(report.heuristicWarnings.focusOutlineSuppressed.count, 2);
    assert.ok(report.unverified.some((u) => u.includes('1 cross-origin stylesheet(s)')));
  });

  it('detects scrollbar-induced unscoped overflow, onpaste auth blocking, unlabeled open dialogs, structural issues & unified findings[]', () => {
    const pwInput = makeEl('INPUT', {
      attrs: { id: 'dup-id', type: 'password', 'aria-label': 'Password', onpaste: 'return false' },
      rect: { left: 0, top: 0, width: 200, height: 44 },
      style: { display: 'block', visibility: 'visible' },
    });
    const dupNode = makeEl('DIV', {
      attrs: { id: 'dup-id' },
      rect: { left: 0, top: 50, width: 100, height: 20 },
      style: { display: 'block', visibility: 'visible' },
    });
    const unlabeledDialog = makeEl('DIALOG', {
      attrs: { id: 'confirm-dlg', open: '' },
      open: true,
      rect: { left: 20, top: 20, width: 300, height: 180 },
      style: { display: 'block', visibility: 'visible' },
    });
    const labeledDialog = makeEl('DIV', {
      attrs: { id: 'ok-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' },
      rect: { left: 20, top: 220, width: 300, height: 180 },
      style: { display: 'block', visibility: 'visible' },
    });

    const doc = {
      // Classic 15px scrollbar: scrollWidth === innerWidth (1280) exceeds clientWidth (1265) by 15px
      documentElement: { scrollWidth: 1280, clientWidth: 1265, lang: '' },
      querySelectorAll(sel) {
        if (sel.includes('a[href]')) return [pwInput];
        if (sel === '*') return [pwInput, dupNode, unlabeledDialog, labeledDialog];
        if (sel.includes('select')) return [pwInput];
        return [];
      },
    };
    const win = { innerWidth: 1280, innerHeight: 800, getComputedStyle: (el) => el._style };

    const report = runDomUxProbe(doc, win);
    assert.equal(report.schemaVersion, '1.0');
    assert.equal(report.evidenceLevel, 'dom-runtime-measurement');
    assert.equal(report.measured.horizontalOverflow.hasOverflow, true);
    assert.equal(report.measured.horizontalOverflow.overflowPx, 15);
    assert.equal(report.measured.horizontalOverflow.clientWidth, 1265);
    assert.equal(report.heuristicWarnings.pasteBlockedAuthFields.count, 1);
    assert.equal(report.heuristicWarnings.unlabeledOpenDialogs.count, 1);
    assert.equal(report.heuristicWarnings.unlabeledOpenDialogs.items[0].selector, 'dialog#confirm-dlg');
    assert.equal(report.heuristicWarnings.structuralIssues.missingHtmlLang, true);
    assert.deepEqual(report.heuristicWarnings.structuralIssues.duplicateIds, [{ id: 'dup-id', count: 2 }]);

    const rules = report.findings.map((f) => f.rule);
    assert.ok(rules.includes('wcag-1.4.10-reflow'));
    assert.ok(rules.includes('wcag-3.3.8-accessible-authentication'));
    assert.ok(rules.includes('apg-dialog-accessible-name'));
    for (const f of report.findings) {
      assert.match(f.id, /^F\d+$/);
      assert.ok(f.severity === 'high' || f.severity === 'medium' || f.severity === 'low');
      assert.ok(typeof f.rule === 'string' && f.rule.length > 0);
      assert.ok(f.evidenceLevel === 'dom-runtime-measurement' || f.evidenceLevel === 'dom-heuristic-warning');
      assert.ok(typeof f.target === 'string' && f.target.length > 0);
      assert.ok(f.measured && typeof f.measured === 'object');
      assert.ok(f.threshold && typeof f.threshold === 'object');
    }
  });

  it('classifies gradient background-image contrast warnings, emits heuristic finding, and notes count in unverified[]', () => {
    const banner = makeEl('DIV', {
      attrs: { id: 'hero-grad' },
      rect: { left: 0, top: 0, width: 640, height: 180 },
      style: { display: 'block', visibility: 'visible', backgroundImage: 'linear-gradient(90deg, #111, #eee)' },
    });
    const headline = makeEl('H1', {
      attrs: { id: 'hero-title' },
      parent: banner,
      rect: { left: 24, top: 48, width: 320, height: 32 },
      style: { display: 'block', visibility: 'visible', color: '#ffffff', backgroundColor: 'transparent', fontSize: '28px' },
      text: 'Gradient Banner Headline',
    });

    const doc = {
      documentElement: { scrollWidth: 640, clientWidth: 640, lang: 'en' },
      querySelectorAll(sel) {
        return sel === '*' ? [banner, headline] : [];
      },
    };
    const win = { innerWidth: 640, innerHeight: 480, getComputedStyle: (el) => el._style };

    const report = runDomUxProbe(doc, win);
    assert.equal(report.measured.contrastFailures.count, 0);
    assert.equal(report.heuristicWarnings.contrastOverBackgroundImage.count, 1);
    const bgItem = report.heuristicWarnings.contrastOverBackgroundImage.items[0];
    assert.equal(bgItem.backgroundKind, 'gradient');
    assert.equal(bgItem.backgroundImage, 'linear-gradient(90deg, #111, #eee)');

    const bgFindings = report.findings.filter((f) => f.rule === 'wcag-1.4.3-contrast-bg-image');
    assert.equal(bgFindings.length, 1);
    assert.equal(bgFindings[0].severity, 'medium');
    assert.equal(bgFindings[0].evidenceLevel, 'dom-heuristic-warning');
    assert.equal(bgFindings[0].target, 'h1#hero-title');
    assert.deepEqual(bgFindings[0].measured, {
      backgroundKind: 'gradient',
      backgroundImage: 'linear-gradient(90deg, #111, #eee)',
    });
    assert.deepEqual(bgFindings[0].threshold, { visualPixelContrastVerificationRequired: true });
    assert.deepEqual(bgFindings[0].bbox, { x: 24, y: 48, width: 320, height: 32 });
    assert.ok(
      report.unverified.some((u) =>
        u.includes('1 text element(s) over CSS gradient or background-image'),
      ),
    );
  });

  it('counts visible custom elements without open shadowRoot and notes closed Shadow DOM boundary in unverified[]', () => {
    const closedCard = makeEl('X-CLOSED-CARD', {
      attrs: { id: 'card-closed' },
      rect: { left: 0, top: 0, width: 300, height: 120 },
      style: { display: 'block', visibility: 'visible' },
      shadowRoot: null,
    });
    const hiddenClosedCard = makeEl('X-HIDDEN-CARD', {
      attrs: { id: 'card-hidden' },
      rect: { left: 0, top: 0, width: 0, height: 0 },
      style: { display: 'none', visibility: 'visible' },
      shadowRoot: null,
    });

    const doc = {
      documentElement: { scrollWidth: 320, clientWidth: 320, lang: 'en' },
      querySelectorAll(sel) {
        return sel === '*' ? [closedCard, hiddenClosedCard] : [];
      },
    };
    const win = { innerWidth: 320, innerHeight: 640, getComputedStyle: (el) => el._style };

    const report = runDomUxProbe(doc, win);
    assert.equal(report.measured.closedShadowHostCount, 1);
    assert.ok(
      report.unverified.some(
        (u) =>
          u.includes('1 custom element(s) without an open shadowRoot') &&
          u.includes('closed Shadow DOM') &&
          u.includes('::before/::after'),
      ),
    );
  });
});
