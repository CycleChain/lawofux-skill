import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseColor,
  compositeOver,
  relativeLuminance,
  contrastRatio,
  evaluateTargetSpacing,
  runDomUxProbe,
} from './dom_ux_probe.js';

describe('parseColor & compositeOver', () => {
  it('parses hex and rgb/rgba formats cleanly', () => {
    assert.deepEqual(parseColor('#000'), { r: 0, g: 0, b: 0, a: 1 });
    assert.deepEqual(parseColor('#ffffff'), { r: 255, g: 255, b: 255, a: 1 });
    assert.deepEqual(parseColor('rgb(118, 118, 118)'), { r: 118, g: 118, b: 118, a: 1 });
    assert.deepEqual(parseColor('rgba(0, 0, 0, 0.5)'), { r: 0, g: 0, b: 0, a: 0.5 });
    assert.deepEqual(parseColor('rgb(255 0 128 / 50%)'), { r: 255, g: 0, b: 128, a: 0.5 });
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
});

describe('runDomUxProbe guard & mock DOM contract', () => {
  it('throws cleanly when called without document/window in Node', () => {
    assert.throws(() => runDomUxProbe(undefined, undefined), /requires browser document and window/);
  });

  it('returns measured, heuristicWarnings, and unverified sections on a minimal mock DOM', () => {
    const makeEl = (tag, { attrs = {}, rect, style, text = '', parent = null } = {}) => ({
      nodeType: 1,
      tagName: tag.toUpperCase(),
      id: attrs.id || '',
      className: attrs.class || '',
      textContent: text,
      childNodes: text ? [{ nodeType: 3, nodeValue: text }] : [],
      parentElement: parent,
      muted: Boolean(attrs.muted),
      hasAttribute: (name) => Object.prototype.hasOwnProperty.call(attrs, name),
      getAttribute: (name) => (Object.prototype.hasOwnProperty.call(attrs, name) ? String(attrs[name]) : null),
      getBoundingClientRect: () => rect,
      closest: () => null,
      _style: style,
    });

    const inputEl = makeEl('input', {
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

    const imgEl = makeEl('img', {
      attrs: { src: 'hero.png' },
      rect: { left: 0, top: 40, width: 100, height: 50 },
      style: { display: 'block', visibility: 'visible' },
    });

    const videoEl = makeEl('video', {
      attrs: { autoplay: '' },
      rect: { left: 0, top: 100, width: 200, height: 100 },
      style: { display: 'block', visibility: 'visible' },
    });

    const doc = {
      documentElement: { scrollWidth: 360 },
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
});
