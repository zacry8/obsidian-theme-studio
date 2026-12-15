/* Obsidian Theme Studio — Built by scripts/build.mjs (zero dependencies) */
'use strict';
const __otsModules = {};
const __otsCache = {};
function __otsRequire(id) {
  if (id === 'obsidian') return require('obsidian');
  const key = id.replace(/^\.\//, '');
  if (__otsCache[key]) return __otsCache[key].exports;
  const fn = __otsModules[key];
  if (!fn) throw new Error('Theme Studio module not found: ' + id);
  const mod = { exports: {} };
  __otsCache[key] = mod;
  fn(__otsRequire, mod, mod.exports);
  return mod.exports;
}

__otsModules["color.js"] = function(require, module, exports) {
'use strict';

function clamp(n, min, max) {
  const num = Number(n);
  return Number.isFinite(num) ? Math.min(max, Math.max(min, num)) : min;
}

function normalizeHex(value) {
  const raw = String(value ?? '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(raw)) {
    return `#${raw.split('').map((c) => c + c).join('')}`.toLowerCase();
  }
  if (/^[0-9a-f]{6}$/i.test(raw)) {
    return `#${raw}`.toLowerCase();
  }
  if (/^[0-9a-f]{8}$/i.test(raw)) {
    return `#${raw.slice(0, 6)}`.toLowerCase();
  }
  return null;
}

function rgbToHex(r, g, b) {
  const toHex = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex) {
  const clean = normalizeHex(hex);
  if (!clean) return null;
  return [
    parseInt(clean.slice(1, 3), 16),
    parseInt(clean.slice(3, 5), 16),
    parseInt(clean.slice(5, 7), 16)
  ];
}

function rgbToHsl(r255, g255, b255) {
  const r = clamp(r255, 0, 255) / 255;
  const g = clamp(g255, 0, 255) / 255;
  const b = clamp(b255, 0, 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hexToHsl(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) throw new Error(`Invalid hex color: ${hex}`);
  return rgbToHsl(rgb[0], rgb[1], rgb[2]);
}

function hslToRgb(h, s, l) {
  const hn = (((Number(h) || 0) % 360) + 360) % 360 / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return [v, v, v];
  }

  const hue2rgb = (p, q, t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return [
    Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, hn) * 255),
    Math.round(hue2rgb(p, q, hn - 1 / 3) * 255)
  ];
}

function hslToHex(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

// HSV drives the picker's 2D field: x = saturation, y = value (both 0-100)
function hexToHsv(hex) {
  const rgb = hexToRgb(hex) || [0, 0, 0];
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  return {
    h: rgbToHsl(rgb[0], rgb[1], rgb[2]).h,
    s: max ? ((max - min) / max) * 100 : 0,
    v: (max / 255) * 100
  };
}

function hsvToHex(h, s, v) {
  const vn = clamp(v, 0, 100) / 100;
  const sn = clamp(s, 0, 100) / 100;
  const hn = ((((Number(h) || 0) % 360) + 360) % 360) / 60;
  const channel = (offset) => {
    const k = (offset + hn) % 6;
    return 255 * vn * (1 - sn * Math.max(0, Math.min(k, 4 - k, 1)));
  };
  return rgbToHex(channel(5), channel(3), channel(1));
}

function parseAlpha(raw) {
  if (raw == null || raw === '') return 1;
  const s = String(raw).trim();
  if (s.endsWith('%')) return clamp(parseFloat(s) / 100, 0, 1);
  return clamp(parseFloat(s), 0, 1);
}

function parseCssColor(input) {
  const raw = String(input ?? '').trim();
  if (!raw || raw === 'transparent' || raw === 'none' || raw === 'inherit' || raw === 'initial' || raw === 'unset') {
    return null;
  }

  if (raw.startsWith('#')) {
    const hexBody = raw.slice(1);
    let alpha = 1;
    if (/^[0-9a-f]{4}$/i.test(hexBody)) {
      const r = parseInt(hexBody[0] + hexBody[0], 16);
      const g = parseInt(hexBody[1] + hexBody[1], 16);
      const b = parseInt(hexBody[2] + hexBody[2], 16);
      alpha = parseInt(hexBody[3] + hexBody[3], 16) / 255;
      const hex = rgbToHex(r, g, b);
      const hsl = rgbToHsl(r, g, b);
      return { r, g, b, a: alpha, hex, hsl };
    }
    if (/^[0-9a-f]{8}$/i.test(hexBody)) {
      alpha = parseInt(hexBody.slice(6, 8), 16) / 255;
    }
    const rgb = hexToRgb(raw);
    if (!rgb) return null;
    const hex = rgbToHex(rgb[0], rgb[1], rgb[2]);
    const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    return { r: rgb[0], g: rgb[1], b: rgb[2], a: alpha, hex, hsl };
  }

  const rgbMatch = raw.match(
    /^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (rgbMatch) {
    const parseCh = (v) => (v.endsWith('%') ? (parseFloat(v) / 100) * 255 : parseFloat(v));
    const r = clamp(Math.round(parseCh(rgbMatch[1])), 0, 255);
    const g = clamp(Math.round(parseCh(rgbMatch[2])), 0, 255);
    const b = clamp(Math.round(parseCh(rgbMatch[3])), 0, 255);
    const a = parseAlpha(rgbMatch[4]);
    const hex = rgbToHex(r, g, b);
    const hsl = rgbToHsl(r, g, b);
    return { r, g, b, a, hex, hsl };
  }

  const hslMatch = raw.match(
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
  );
  if (hslMatch) {
    const h = ((parseFloat(hslMatch[1]) % 360) + 360) % 360;
    const s = clamp(parseFloat(hslMatch[2]), 0, 100);
    const l = clamp(parseFloat(hslMatch[3]), 0, 100);
    const a = parseAlpha(hslMatch[4]);
    const [r, g, b] = hslToRgb(h, s, l);
    const hex = rgbToHex(r, g, b);
    return { r, g, b, a, hex, hsl: { h, s, l } };
  }

  return null;
}

function isLikelyColorValue(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return false;
  if (parseCssColor(s)) return true;
  return /^(?:color-mix|oklch|oklab|lch|lab|color|hwb)\(/.test(s);
}

function hslString(h, s, l, alpha) {
  const hr = Math.round(((Number(h) % 360) + 360) % 360);
  const sr = Math.round(clamp(s, 0, 100));
  const lr = Math.round(clamp(l, 0, 100));
  if (alpha === undefined || alpha >= 1) return `hsl(${hr}, ${sr}%, ${lr}%)`;
  return `hsla(${hr}, ${sr}%, ${lr}%, ${clamp(alpha, 0, 1).toFixed(2)})`;
}

module.exports = {
  clamp,
  normalizeHex,
  rgbToHex,
  hexToRgb,
  rgbToHsl,
  hexToHsl,
  hslToRgb,
  hslToHex,
  hexToHsv,
  hsvToHex,
  parseCssColor,
  isLikelyColorValue,
  hslString
};

};

__otsModules["contrast.js"] = function(require, module, exports) {
'use strict';

const { hslToRgb, hexToRgb, hslString, clamp } = require('./color.js');

// WCAG 2.2 AA thresholds (canonical Homme Made / Tabi contrast engine)
const AA_TEXT = 4.5;
const AA_UI = 3.0;
const MARGIN = 0.05;

// Brand inks kept as exact HSL so unadjusted results match Homme Made styleguide
const INK = { h: 24, s: 25, l: 23 };
const CREAM = { h: 42, s: 77, l: 93 };

function rgbUnit(r, g, b) {
  return [r / 255, g / 255, b / 255];
}

function hslUnit(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  return rgbUnit(r, g, b);
}

function hexUnit(hex) {
  const rgb = hexToRgb(hex);
  return rgb ? rgbUnit(rgb[0], rgb[1], rgb[2]) : [0.1, 0.1, 0.1];
}

function over(front, back, alpha) {
  const a = clamp(alpha, 0, 1);
  return front.map((v, i) => v * a + back[i] * (1 - a));
}

function luminance(unitRgb) {
  return unitRgb
    .map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
}

function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function worstRatio(fg, samples) {
  return Math.min(...samples.map((sample) => contrastRatio(fg, sample)));
}

function ensureContrast(start, samples, min = AA_TEXT) {
  const h = Math.round(start.h);
  const s = Math.round(start.s);
  const l0 = Math.round(clamp(start.l, 0, 100));
  const evaluate = (l) => {
    const color = hslUnit(h, s, l);
    return { rgb: color, hsl: { h, s, l }, ratio: worstRatio(color, samples) };
  };
  const first = evaluate(l0);
  if (first.ratio >= min + MARGIN) return first;

  const lighter = worstRatio([1, 1, 1], samples) >= worstRatio([0, 0, 0], samples);
  for (let l = l0; l >= 0 && l <= 100; l += lighter ? 1 : -1) {
    const candidate = evaluate(l);
    if (candidate.ratio >= min + MARGIN) return candidate;
  }
  return evaluate(lighter ? 100 : 0);
}

function readableInk(samples, min = AA_TEXT) {
  const results = [INK, CREAM].map((start) => {
    const res = ensureContrast(start, samples, min);
    return { ...res, drift: Math.abs(res.hsl.l - start.l), start };
  });
  const passing = results.filter((r) => r.ratio >= min + MARGIN);
  return (passing.length ? passing : results).sort((a, b) =>
    passing.length ? a.drift - b.drift || b.ratio - a.ratio : b.ratio - a.ratio
  )[0];
}

function mutedAlpha(textRgb, surfaces, min = AA_TEXT) {
  return (
    [0.72, 0.78, 0.84, 0.9, 0.96, 1].find((alpha) =>
      surfaces.every((surface) => contrastRatio(over(textRgb, surface, alpha), surface) >= min + MARGIN)
    ) ?? 1
  );
}

function computeSurfacePalette(state) {
  const isLight = state.glassLightness >= 52;
  const step = clamp(state.surfaceContrast ?? 4, 0, 16);
  const h = state.glassHue;
  const sh = state.linkSidebarHue ? state.glassHue : state.sidebarHue;
  const s = state.glassSaturation;
  const l = state.glassLightness;

  const primaryL = l;
  const primaryAltL = isLight ? clamp(l - step * 0.55, 2, 99) : clamp(l + step * 0.65, 2, 99);
  const secondaryL = isLight ? clamp(l - step, 2, 99) : clamp(l - step * 0.75, 2, 98);
  const secondaryAltL = isLight ? clamp(l - step * 1.45, 2, 99) : clamp(l - step * 1.1, 1, 98);
  const elevatedL = isLight ? clamp(l + step * 0.6, 2, 100) : clamp(l + step * 1.3, 4, 98);

  return {
    isLight,
    primary: { h, s, l: primaryL },
    primaryAlt: { h, s, l: primaryAltL },
    secondary: { h: sh, s, l: secondaryL },
    secondaryAlt: { h: sh, s, l: secondaryAltL },
    elevated: { h, s, l: elevatedL }
  };
}

function computeObsidianColors(state) {
  const palette = computeSurfacePalette(state);
  const primaryRgb = hslUnit(palette.primary.h, palette.primary.s, palette.primary.l);
  const secondaryRgb = hslUnit(palette.secondary.h, palette.secondary.s, palette.secondary.l);
  const elevatedRgb = hslUnit(palette.elevated.h, palette.elevated.s, palette.elevated.l);

  let surfaces = [primaryRgb, secondaryRgb, elevatedRgb];
  if (state.backgroundType === 'solid') {
    surfaces = [...surfaces, hexUnit(state.solidColor)];
  } else if (state.backgroundType === 'gradient') {
    surfaces = [...surfaces, hexUnit(state.gradientColor1), hexUnit(state.gradientColor2)];
  }

  const accentHsl = { h: state.accentHue, s: state.accentSaturation, l: state.accentLightness };
  const accentRgb = hslUnit(accentHsl.h, accentHsl.s, accentHsl.l);
  const text = readableInk(surfaces, AA_TEXT);
  const mAlpha = mutedAlpha(text.rgb, surfaces, AA_TEXT);
  const onAccent = readableInk([accentRgb], AA_TEXT);
  const accentText = ensureContrast(accentHsl, [primaryRgb, secondaryRgb], AA_UI);
  const focusRing = ensureContrast(accentHsl, [primaryRgb, secondaryRgb], AA_UI);
  const danger = ensureContrast(
    palette.isLight ? { h: 3, s: 65, l: 44 } : { h: 2, s: 82, l: 64 },
    [primaryRgb, secondaryRgb],
    AA_UI
  );

  const mutedRatio = Math.min(
    ...surfaces.map((surf) => contrastRatio(over(text.rgb, surf, mAlpha), surf))
  );

  return {
    isLight: palette.isLight,
    palette,
    textNormal: hslString(text.hsl.h, text.hsl.s, text.hsl.l),
    textMuted: hslString(text.hsl.h, text.hsl.s, text.hsl.l, mAlpha),
    textFaint: hslString(text.hsl.h, text.hsl.s, text.hsl.l, Math.max(0.45, mAlpha - 0.25)),
    textOnAccent: hslString(onAccent.hsl.h, onAccent.hsl.s, onAccent.hsl.l),
    textAccent: hslString(accentText.hsl.h, accentText.hsl.s, accentText.hsl.l),
    focusRing: hslString(focusRing.hsl.h, focusRing.hsl.s, focusRing.hsl.l),
    dangerColor: hslString(danger.hsl.h, danger.hsl.s, danger.hsl.l),
    ratios: {
      text: Number(text.ratio.toFixed(2)),
      muted: Number(mutedRatio.toFixed(2)),
      onAccent: Number(onAccent.ratio.toFixed(2)),
      accent: Number(accentText.ratio.toFixed(2)),
      focusRing: Number(focusRing.ratio.toFixed(2))
    },
    surfaces
  };
}

function checkManualText(state, which = 'Primary') {
  const { surfaces } = computeObsidianColors(state);
  const start = {
    h: state[`text${which}Hue`],
    s: state[`text${which}Saturation`],
    l: state[`text${which}Lightness`]
  };
  const ratio = worstRatio(hslUnit(start.h, start.s, start.l), surfaces);
  const candidate = ratio >= AA_TEXT ? null : ensureContrast(start, surfaces, AA_TEXT);
  const fixed = candidate && candidate.ratio >= AA_TEXT ? candidate.hsl : null;
  return {
    ratio: Number(ratio.toFixed(2)),
    pass: ratio >= AA_TEXT,
    fixed
  };
}

module.exports = {
  AA_TEXT,
  AA_UI,
  luminance,
  contrastRatio,
  worstRatio,
  ensureContrast,
  computeSurfacePalette,
  computeObsidianColors,
  checkManualText
};

};

__otsModules["icons.js"] = function(require, module, exports) {
'use strict';

const SVG_NS = 'http://www.w3.org/2000/svg';

// Pure 24x24 geometric Lucide-grade SVG path specs (uniform 1.7px stroke, currentColor)
const ICON_PATHS = {
  'chevron-right': [['path', { d: 'm9 18 6-6-6-6' }]],
  more: [
    ['circle', { cx: 5, cy: 12, r: 1 }],
    ['circle', { cx: 12, cy: 12, r: 1 }],
    ['circle', { cx: 19, cy: 12, r: 1 }]
  ],
  reset: [
    ['path', { d: 'M3 12a9 9 0 1 0 3-6.7L3 8' }],
    ['path', { d: 'M3 3v5h5' }]
  ],
  close: [
    ['path', { d: 'M18 6 6 18' }],
    ['path', { d: 'm6 6 12 12' }]
  ],
  grip: [
    ['circle', { cx: '9', cy: '6', r: '1.2', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '15', cy: '6', r: '1.2', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '9', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '15', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '9', cy: '18', r: '1.2', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '15', cy: '18', r: '1.2', fill: 'currentColor', stroke: 'none' }]
  ],
  resize: [
    ['path', { d: 'M15 3h6v6' }],
    ['path', { d: 'M9 21H3v-6' }],
    ['path', { d: 'M21 3 14 10' }],
    ['path', { d: 'M3 21 10 14' }]
  ],
  'arrow-br': [
    ['path', { d: 'M7 7 17 17' }],
    ['path', { d: 'M17 7v10H7' }]
  ],
  'arrow-down': [
    ['path', { d: 'M12 5v14' }],
    ['path', { d: 'm19 12-7 7-7-7' }]
  ],
  'arrow-right': [
    ['path', { d: 'M5 12h14' }],
    ['path', { d: 'm12 5 7 7-7 7' }]
  ],
  'arrow-tr': [
    ['path', { d: 'M7 17 17 7' }],
    ['path', { d: 'M7 7h10v10' }]
  ],
  // Status-bar emoji replacements (monochrome line icons)
  bell: [
    ['path', { d: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' }],
    ['path', { d: 'M10.3 21a1.94 1.94 0 0 0 3.4 0' }]
  ],
  anchor: [
    ['circle', { cx: '12', cy: '5', r: '2.5' }],
    ['line', { x1: '12', y1: '7.5', x2: '12', y2: '21' }],
    ['path', { d: 'M5 13H2a10 10 0 0 0 20 0h-3' }]
  ],
  refresh: [
    ['path', { d: 'M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8' }],
    ['path', { d: 'M3 3v5h5' }],
    ['path', { d: 'M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16' }],
    ['path', { d: 'M16 16h5v5' }]
  ],
  timer: [
    ['line', { x1: '10', y1: '2', x2: '14', y2: '2' }],
    ['line', { x1: '12', y1: '14', x2: '15', y2: '11' }],
    ['circle', { cx: '12', cy: '14', r: '8' }]
  ],
  file: [
    ['path', { d: 'M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z' }],
    ['path', { d: 'M14 2v4a2 2 0 0 0 2 2h4' }]
  ],
  zap: [['polygon', { points: '13 2 3 14 12 14 11 22 21 10 12 10 13 2' }]],
  cloud: [['path', { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z' }]],
  pin: [
    ['line', { x1: '12', y1: '17', x2: '12', y2: '22' }],
    ['path', { d: 'M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z' }]
  ],
  dot: [['circle', { cx: '12', cy: '12', r: '4' }]],
  palette: [
    ['circle', { cx: '13.5', cy: '6.5', r: '0.8', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '17.5', cy: '10.5', r: '0.8', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '8.5', cy: '7.5', r: '0.8', fill: 'currentColor', stroke: 'none' }],
    ['circle', { cx: '6.5', cy: '12.5', r: '0.8', fill: 'currentColor', stroke: 'none' }],
    ['path', { d: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z' }]
  ],
  eraser: [
    ['path', { d: 'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21' }],
    ['path', { d: 'M22 21H7' }],
    ['path', { d: 'm5 11 9 9' }]
  ],
  external: [
    ['path', { d: 'M15 3h6v6' }],
    ['path', { d: 'M10 14 21 3' }],
    ['path', { d: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' }]
  ],
  globe: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['path', { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20' }],
    ['path', { d: 'M2 12h20' }]
  ],
  play: [['polygon', { points: '6 3 20 12 6 21 6 3' }]],
  pause: [
    ['rect', { x: '6', y: '4', width: '4', height: '16', rx: '1' }],
    ['rect', { x: '14', y: '4', width: '4', height: '16', rx: '1' }]
  ],
  skip: [
    ['polygon', { points: '5 4 15 12 5 20 5 4' }],
    ['line', { x1: '19', y1: '5', x2: '19', y2: '19' }]
  ],
  volume: [
    ['polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }],
    ['path', { d: 'M15.54 8.46a5 5 0 0 1 0 7.07' }]
  ],
  'volume-x': [
    ['polygon', { points: '11 5 6 9 2 9 2 15 6 15 11 19 11 5' }],
    ['line', { x1: '22', y1: '9', x2: '16', y2: '15' }],
    ['line', { x1: '16', y1: '9', x2: '22', y2: '15' }]
  ],
  frame: [
    ['rect', { x: '3', y: '4', width: '18', height: '16', rx: '2' }],
    ['path', { d: 'M3 9h18' }]
  ]
};

// Map common status-bar emojis -> crisp monochrome SVG icon names
const EMOJI_ICON_MAP = {
  '🛎': 'bell',
  '🔔': 'bell',
  '🔕': 'bell',
  '⚓': 'anchor',
  '🔄': 'refresh',
  '🔁': 'refresh',
  '⏱': 'timer',
  '⏰': 'timer',
  '⏳': 'timer',
  '⏲': 'timer',
  '📝': 'file',
  '📄': 'file',
  '✏': 'file',
  '⚡': 'zap',
  '✨': 'zap',
  '☁': 'cloud',
  '📌': 'pin',
  '📍': 'pin'
};

const EMOJI_REGEX = /(\p{Extended_Pictographic}\uFE0F?)/gu;

function createSvgIcon(doc, name, size = 13, className = 'ots-svg-icon') {
  const shapes = ICON_PATHS[name] || ICON_PATHS.dot;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.75');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (className) svg.setAttribute('class', className);

  for (const [tag, attrs] of shapes) {
    const node = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    svg.appendChild(node);
  }
  return svg;
}

function mapEmojiToIconName(emojiStr) {
  const base = String(emojiStr || '').replace(/\uFE0F/g, '');
  return EMOJI_ICON_MAP[base] || 'dot';
}

module.exports = {
  ICON_PATHS,
  EMOJI_REGEX,
  createSvgIcon,
  mapEmojiToIconName
};

};

__otsModules["presets.js"] = function(require, module, exports) {
'use strict';

const { hexToHsl } = require('./color.js');

// Canonical Homme Made Studios surface defaults (shared with Tabi, Chatrbox, Mosaix, BRDR)
const SURFACE_DEFAULTS = Object.freeze({
  glassLightness: 14,
  glassOpacity: 88,
  bevelStrength: 22,
  buttonGlassOpacity: 58,
  surfaceContrast: 4
});

// Ethan Schoonover's 8 Solarized accents paired with accent-matched light/dark bases
const SOLARIZED_ACCENTS = Object.freeze({
  yellow: '#b58900',
  orange: '#cb4b16',
  red: '#dc322f',
  magenta: '#d33682',
  violet: '#6c71c4',
  blue: '#268bd2',
  cyan: '#2aa198',
  green: '#859900'
});

const SOLARIZED_BASES = Object.freeze({
  yellow: { light: '#f4edd8', dark: '#272216' },
  orange: { light: '#f4e7dc', dark: '#281d15' },
  red: { light: '#f2e3e1', dark: '#271717' },
  magenta: { light: '#f1e2ea', dark: '#261720' },
  violet: { light: '#e5e5f3', dark: '#191727' },
  blue: { light: '#e0ebf4', dark: '#152028' },
  cyan: { light: '#e0efed', dark: '#152826' },
  green: { light: '#ebf0de', dark: '#222715' }
});

function buildSolarizedPresets() {
  const out = {};
  for (const mode of ['light', 'dark']) {
    for (const [accent, hex] of Object.entries(SOLARIZED_ACCENTS)) {
      const aHsl = hexToHsl(hex);
      const gHsl = hexToHsl(SOLARIZED_BASES[accent][mode]);
      const title = (w) => w.charAt(0).toUpperCase() + w.slice(1);
      out[`solarized-${mode}-${accent}`] = {
        label: `Solarized ${title(mode)} · ${title(accent)}`,
        group: `solarized-${mode}`,
        isLight: mode === 'light',
        glassHue: Math.round(gHsl.h),
        glassSaturation: Math.round(gHsl.s),
        glassLightness: Math.round(gHsl.l),
        glassOpacity: mode === 'light' ? 92 : 88,
        accentHue: Math.round(aHsl.h),
        accentSaturation: Math.round(aHsl.s),
        accentLightness: Math.round(aHsl.l),
        dotColor: hex.toUpperCase(),
        swatch: hex.toUpperCase(),
        surfaceContrast: mode === 'light' ? 4 : 4
      };
    }
  }
  return out;
}

const HOMME_PRESETS = Object.freeze({
  espresso: {
    label: 'Espresso',
    group: 'homme',
    isLight: false,
    glassHue: 25,
    glassSaturation: 30,
    glassLightness: 12,
    glassOpacity: 88,
    accentHue: 18,
    accentSaturation: 73,
    accentLightness: 55,
    dotColor: '#E06A38',
    swatch: '#E06A38',
    surfaceContrast: 4
  },
  paper: {
    label: 'Kinari Paper',
    group: 'homme',
    isLight: true,
    glassHue: 38,
    glassSaturation: 38,
    glassLightness: 93,
    glassOpacity: 94,
    accentHue: 15,
    accentSaturation: 65,
    accentLightness: 46,
    dotColor: '#BD4D28',
    swatch: '#F3E4C6',
    surfaceContrast: 4
  },
  oxblood: {
    label: 'Oxblood',
    group: 'homme',
    isLight: false,
    glassHue: 20,
    glassSaturation: 46,
    glassLightness: 12,
    glassOpacity: 88,
    accentHue: 4,
    accentSaturation: 62,
    accentLightness: 50,
    dotColor: '#B5332B',
    swatch: '#B5332B',
    surfaceContrast: 4
  },
  marigold: {
    label: 'Marigold',
    group: 'homme',
    isLight: false,
    glassHue: 40,
    glassSaturation: 42,
    glassLightness: 13,
    glassOpacity: 88,
    accentHue: 42,
    accentSaturation: 87,
    accentLightness: 55,
    dotColor: '#F0B429',
    swatch: '#F0B429',
    surfaceContrast: 4
  },
  blue: {
    label: 'Slate Blue',
    group: 'homme',
    isLight: false,
    glassHue: 210,
    glassSaturation: 30,
    glassLightness: 13,
    glassOpacity: 88,
    accentHue: 209,
    accentSaturation: 46,
    accentLightness: 54,
    dotColor: '#4A78A8',
    swatch: '#4A78A8',
    surfaceContrast: 4
  },
  olive: {
    label: 'Olive',
    group: 'homme',
    isLight: false,
    glassHue: 78,
    glassSaturation: 26,
    glassLightness: 13,
    glassOpacity: 88,
    accentHue: 95,
    accentSaturation: 38,
    accentLightness: 48,
    dotColor: '#6F9B4B',
    swatch: '#6F9B4B',
    surfaceContrast: 4
  },
  lime: {
    label: 'Lime',
    group: 'homme',
    isLight: false,
    glassHue: 70,
    glassSaturation: 32,
    glassLightness: 12,
    glassOpacity: 88,
    accentHue: 72,
    accentSaturation: 70,
    accentLightness: 48,
    dotColor: '#C2E82C',
    swatch: '#C2E82C',
    surfaceContrast: 4
  }
});

const SOLARIZED_PRESETS = Object.freeze(buildSolarizedPresets());
const PRESETS = Object.freeze({ ...HOMME_PRESETS, ...SOLARIZED_PRESETS });

function isSolarized(name) {
  return typeof name === 'string' && name.startsWith('solarized-');
}

function applyPreset(state, presetKey) {
  const preset = PRESETS[presetKey];
  if (!preset) return state;
  return {
    ...state,
    customizationEnabled: true,
    enableSurfaceCustomization: true,
    activePreset: presetKey,
    activeCustomThemeId: null,
    glassHue: preset.glassHue,
    sidebarHue: preset.glassHue,
    linkSidebarHue: true,
    glassSaturation: preset.glassSaturation,
    glassLightness: preset.glassLightness,
    glassOpacity: preset.glassOpacity,
    surfaceContrast: preset.surfaceContrast ?? SURFACE_DEFAULTS.surfaceContrast,
    bevelStrength: SURFACE_DEFAULTS.bevelStrength,
    enableAccentCustomization: true,
    accentHue: preset.accentHue,
    accentSaturation: preset.accentSaturation,
    accentLightness: preset.accentLightness,
    dotColor: preset.dotColor
  };
}

module.exports = {
  SURFACE_DEFAULTS,
  SOLARIZED_ACCENTS,
  SOLARIZED_BASES,
  HOMME_PRESETS,
  SOLARIZED_PRESETS,
  PRESETS,
  isSolarized,
  applyPreset
};

};

__otsModules["token-catalog.js"] = function(require, module, exports) {
'use strict';

const CATEGORIES = [
  { id: 'surfaces', label: 'Surfaces & Canvas' },
  { id: 'accent', label: 'Accent & Interactive' },
  { id: 'text', label: 'Text & Selection' },
  { id: 'headings', label: 'Headings & Markdown' },
  { id: 'links-tags', label: 'Links & Tags' },
  { id: 'borders-geometry', label: 'Borders & Radii' },
  { id: 'typography', label: 'Typography & Layout' },
  { id: 'chrome-nav', label: 'Sidebar, Tabs & Chrome' },
  { id: 'code-callouts', label: 'Code & Callouts' },
  { id: 'other', label: 'Theme / Other Tokens' }
];

const CANONICAL_TOKENS = [
  // Surfaces & Canvas
  { name: '--background-primary', label: 'Primary Editor Surface', category: 'surfaces', kind: 'color' },
  { name: '--background-primary-alt', label: 'Primary Alternate Surface', category: 'surfaces', kind: 'color' },
  { name: '--background-secondary', label: 'Secondary / Sidebar Surface', category: 'surfaces', kind: 'color' },
  { name: '--background-secondary-alt', label: 'Secondary Alternate / Titlebar', category: 'surfaces', kind: 'color' },
  { name: '--background-modifier-hover', label: 'Hover Fill', category: 'surfaces', kind: 'color' },
  { name: '--background-modifier-active-hover', label: 'Active Hover Fill', category: 'surfaces', kind: 'color' },
  { name: '--background-modifier-form-field', label: 'Form Input Fill', category: 'surfaces', kind: 'color' },
  { name: '--background-modifier-cover', label: 'Modal Backdrop Scrim', category: 'surfaces', kind: 'color' },
  { name: '--modal-background', label: 'Modal Surface', category: 'surfaces', kind: 'color' },
  { name: '--prompt-background', label: 'Quick Switcher / Command Palette', category: 'surfaces', kind: 'color' },

  // Accent & Interactive
  { name: '--accent-h', label: 'Accent Hue (deg)', category: 'accent', kind: 'number' },
  { name: '--accent-s', label: 'Accent Saturation (%)', category: 'accent', kind: 'text' },
  { name: '--accent-l', label: 'Accent Lightness (%)', category: 'accent', kind: 'text' },
  { name: '--color-accent', label: 'Accent Color', category: 'accent', kind: 'color' },
  { name: '--color-accent-1', label: 'Accent Step 1', category: 'accent', kind: 'color' },
  { name: '--color-accent-2', label: 'Accent Step 2', category: 'accent', kind: 'color' },
  { name: '--interactive-normal', label: 'Interactive Button Surface', category: 'accent', kind: 'color' },
  { name: '--interactive-hover', label: 'Interactive Button Hover', category: 'accent', kind: 'color' },
  { name: '--interactive-accent', label: 'Interactive Accent', category: 'accent', kind: 'color' },
  { name: '--interactive-accent-hover', label: 'Interactive Accent Hover', category: 'accent', kind: 'color' },

  // Text & Selection
  { name: '--text-normal', label: 'Primary Body Text', category: 'text', kind: 'color' },
  { name: '--text-muted', label: 'Muted Secondary Text', category: 'text', kind: 'color' },
  { name: '--text-faint', label: 'Faint Metadata Text', category: 'text', kind: 'color' },
  { name: '--text-on-accent', label: 'Text On Accent', category: 'text', kind: 'color' },
  { name: '--text-accent', label: 'Accent Text', category: 'text', kind: 'color' },
  { name: '--text-accent-hover', label: 'Accent Text Hover', category: 'text', kind: 'color' },
  { name: '--text-selection', label: 'Text Selection Highlight', category: 'text', kind: 'color' },
  { name: '--text-highlight-bg', label: 'Markdown Highlight BG', category: 'text', kind: 'color' },
  { name: '--text-error', label: 'Error Text', category: 'text', kind: 'color' },
  { name: '--text-warning', label: 'Warning Text', category: 'text', kind: 'color' },
  { name: '--text-success', label: 'Success Text', category: 'text', kind: 'color' },

  // Headings & Markdown
  { name: '--inline-title-color', label: 'Note Title Color', category: 'headings', kind: 'color' },
  { name: '--h1-color', label: 'Heading 1 Color', category: 'headings', kind: 'color' },
  { name: '--h2-color', label: 'Heading 2 Color', category: 'headings', kind: 'color' },
  { name: '--h3-color', label: 'Heading 3 Color', category: 'headings', kind: 'color' },
  { name: '--h4-color', label: 'Heading 4 Color', category: 'headings', kind: 'color' },
  { name: '--h5-color', label: 'Heading 5 Color', category: 'headings', kind: 'color' },
  { name: '--h6-color', label: 'Heading 6 Color', category: 'headings', kind: 'color' },
  { name: '--bold-color', label: 'Bold Text Color', category: 'headings', kind: 'color' },
  { name: '--italic-color', label: 'Italic Text Color', category: 'headings', kind: 'color' },
  { name: '--blockquote-border-color', label: 'Blockquote Border', category: 'headings', kind: 'color' },
  { name: '--blockquote-background-color', label: 'Blockquote Fill', category: 'headings', kind: 'color' },
  { name: '--checkbox-color', label: 'Checkbox Checked Color', category: 'headings', kind: 'color' },
  { name: '--list-marker-color', label: 'List Bullet Color', category: 'headings', kind: 'color' },

  // Links & Tags
  { name: '--link-color', label: 'Internal Link Color', category: 'links-tags', kind: 'color' },
  { name: '--link-color-hover', label: 'Internal Link Hover', category: 'links-tags', kind: 'color' },
  { name: '--link-external-color', label: 'External Link Color', category: 'links-tags', kind: 'color' },
  { name: '--link-unresolved-color', label: 'Unresolved Link Color', category: 'links-tags', kind: 'color' },
  { name: '--tag-color', label: 'Tag Text Color', category: 'links-tags', kind: 'color' },
  { name: '--tag-background', label: 'Tag Pill Background', category: 'links-tags', kind: 'color' },
  { name: '--tag-background-hover', label: 'Tag Pill Hover', category: 'links-tags', kind: 'color' },
  { name: '--tag-border-color', label: 'Tag Border Color', category: 'links-tags', kind: 'color' },
  { name: '--tag-radius', label: 'Tag Corner Radius', category: 'links-tags', kind: 'size' },

  // Borders & Geometry
  { name: '--background-modifier-border', label: 'Standard Border', category: 'borders-geometry', kind: 'color' },
  { name: '--background-modifier-border-hover', label: 'Hover Border', category: 'borders-geometry', kind: 'color' },
  { name: '--background-modifier-border-focus', label: 'Focus Border', category: 'borders-geometry', kind: 'color' },
  { name: '--divider-color', label: 'Pane Divider Color', category: 'borders-geometry', kind: 'color' },
  { name: '--divider-width', label: 'Pane Divider Width', category: 'borders-geometry', kind: 'size' },
  { name: '--radius-s', label: 'Radius Small', category: 'borders-geometry', kind: 'size' },
  { name: '--radius-m', label: 'Radius Medium', category: 'borders-geometry', kind: 'size' },
  { name: '--radius-l', label: 'Radius Large', category: 'borders-geometry', kind: 'size' },
  { name: '--radius-xl', label: 'Radius XL', category: 'borders-geometry', kind: 'size' },
  { name: '--button-radius', label: 'Button Radius', category: 'borders-geometry', kind: 'size' },
  { name: '--input-radius', label: 'Input Radius', category: 'borders-geometry', kind: 'size' },

  // Typography & Layout
  { name: '--font-interface', label: 'Interface Font Stack', category: 'typography', kind: 'text' },
  { name: '--font-text', label: 'Editor / Body Font Stack', category: 'typography', kind: 'text' },
  { name: '--font-monospace', label: 'Monospace Font Stack', category: 'typography', kind: 'text' },
  { name: '--font-text-size', label: 'Base Text Size', category: 'typography', kind: 'size' },
  { name: '--line-height-normal', label: 'Body Line Height', category: 'typography', kind: 'number' },
  { name: '--file-line-width', label: 'Readable Line Width', category: 'typography', kind: 'size' },

  // Sidebar, Tabs & Chrome
  { name: '--ribbon-background', label: 'Left Ribbon Surface', category: 'chrome-nav', kind: 'color' },
  { name: '--titlebar-background', label: 'Titlebar Surface', category: 'chrome-nav', kind: 'color' },
  { name: '--titlebar-background-focused', label: 'Titlebar Focused', category: 'chrome-nav', kind: 'color' },
  { name: '--tab-background-active', label: 'Active Tab Surface', category: 'chrome-nav', kind: 'color' },
  { name: '--tab-text-color', label: 'Tab Text Color', category: 'chrome-nav', kind: 'color' },
  { name: '--tab-text-color-focused-active', label: 'Active Tab Text', category: 'chrome-nav', kind: 'color' },
  { name: '--nav-item-color', label: 'File Explorer Text', category: 'chrome-nav', kind: 'color' },
  { name: '--nav-item-color-active', label: 'Active File Text', category: 'chrome-nav', kind: 'color' },
  { name: '--nav-item-background-active', label: 'Active File Highlight', category: 'chrome-nav', kind: 'color' },
  { name: '--nav-item-background-hover', label: 'Hover File Highlight', category: 'chrome-nav', kind: 'color' },
  { name: '--anp-full-rainbow-text-inverted', label: 'Rainbow Folder Text Color', category: 'chrome-nav', kind: 'color' },
  { name: '--anp-rainbow-folder-bg-opacity', label: 'Rainbow Folder Fill Opacity', category: 'chrome-nav', kind: 'number' },
  { name: '--icon-color', label: 'Icon Color', category: 'chrome-nav', kind: 'color' },
  { name: '--icon-color-hover', label: 'Icon Hover Color', category: 'chrome-nav', kind: 'color' },
  { name: '--status-bar-background', label: 'Status Bar Surface', category: 'chrome-nav', kind: 'color' },

  // Code & Callouts
  { name: '--code-background', label: 'Code Block Background', category: 'code-callouts', kind: 'color' },
  { name: '--code-normal', label: 'Code Text Color', category: 'code-callouts', kind: 'color' },
  { name: '--code-comment', label: 'Code Comment Color', category: 'code-callouts', kind: 'color' },
  { name: '--code-keyword', label: 'Code Keyword Color', category: 'code-callouts', kind: 'color' },
  { name: '--code-string', label: 'Code String Color', category: 'code-callouts', kind: 'color' },
  { name: '--code-function', label: 'Code Function Color', category: 'code-callouts', kind: 'color' },
  { name: '--callout-radius', label: 'Callout Radius', category: 'code-callouts', kind: 'size' },
  { name: '--graph-node', label: 'Graph Node Color', category: 'code-callouts', kind: 'color' },
  { name: '--graph-line', label: 'Graph Edge Color', category: 'code-callouts', kind: 'color' }
];

const CANONICAL_BY_NAME = Object.freeze(
  Object.fromEntries(CANONICAL_TOKENS.map((t) => [t.name, t]))
);

function categorizeVariable(name) {
  const known = CANONICAL_BY_NAME[name];
  if (known) return known.category;
  const n = name.toLowerCase();
  if (/^--(background|canvas|surface|modal|prompt|card|glass)/.test(n)) return 'surfaces';
  if (/^--(accent|interactive|color-accent|btn|button|toggle)/.test(n)) return 'accent';
  if (/^--(text-|caret|selection|highlight)/.test(n)) return 'text';
  if (/^--(h[1-6]|heading|inline-title|bold|italic|blockquote|list-|checkbox|hr-)/.test(n)) return 'headings';
  if (/^--(link-|tag-|pill-)/.test(n)) return 'links-tags';
  if (/^--(border|divider|radius|shadow|bevel|outline)/.test(n)) return 'borders-geometry';
  if (/^--(font-|line-height|file-line-width|letter-spacing|p-spacing)/.test(n)) return 'typography';
  if (/^--(nav-|tab-|ribbon-|titlebar|sidebar|status-bar|icon-|workspace-|header-)/.test(n)) return 'chrome-nav';
  if (/^--(code-|callout|graph-|table-|embed-)/.test(n)) return 'code-callouts';
  return 'other';
}

function humanizeTokenName(name) {
  const known = CANONICAL_BY_NAME[name];
  if (known) return known.label;
  return String(name)
    .replace(/^--/, '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

module.exports = {
  CATEGORIES,
  CANONICAL_TOKENS,
  CANONICAL_BY_NAME,
  categorizeVariable,
  humanizeTokenName
};

};

__otsModules["state.js"] = function(require, module, exports) {
'use strict';

const { clamp, normalizeHex, parseCssColor } = require('./color.js');
const { PRESETS, SURFACE_DEFAULTS, HOMME_PRESETS } = require('./presets.js');

const MAX_SAVED_THEMES = 24;
const SCHEMA_VERSION = 2;

const DEFAULT_STATE = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  customizationEnabled: false,
  hasInitializedFromLive: false,
  isolateStudioUi: false,
  activePreset: 'live-adopted',
  activeCustomThemeId: null,

  // Surface & Glass
  enableSurfaceCustomization: false,
  glassHue: HOMME_PRESETS.espresso.glassHue,
  sidebarHue: HOMME_PRESETS.espresso.glassHue,
  linkSidebarHue: true,
  glassSaturation: HOMME_PRESETS.espresso.glassSaturation,
  glassLightness: HOMME_PRESETS.espresso.glassLightness,
  glassOpacity: SURFACE_DEFAULTS.glassOpacity,
  surfaceContrast: SURFACE_DEFAULTS.surfaceContrast,
  bevelStrength: SURFACE_DEFAULTS.bevelStrength,
  buttonGlassOpacity: SURFACE_DEFAULTS.buttonGlassOpacity,

  // Accent
  enableAccentCustomization: true,
  accentHue: HOMME_PRESETS.espresso.accentHue,
  accentSaturation: HOMME_PRESETS.espresso.accentSaturation,
  accentLightness: HOMME_PRESETS.espresso.accentLightness,

  // Text
  enableTextCustomization: false,
  textPrimaryHue: 42,
  textPrimarySaturation: 77,
  textPrimaryLightness: 93,
  textSecondaryHue: 36,
  textSecondarySaturation: 30,
  textSecondaryLightness: 70,

  // Backdrop
  backgroundType: 'none', // 'none' | 'dots' | 'solid' | 'gradient' | 'image'
  dotColor: '#E06A38',
  dotSize: 20,
  dotOpacity: 0.22,
  solidColor: '#1E1814',
  gradientColor1: '#261D17',
  gradientColor2: '#151210',
  gradientDirection: 'to bottom right',
  backgroundImage: '',
  imageOpacity: 0.16,

  // Borders & Geometry
  enableGeometryCustomization: false,
  borderWidth: 1,
  borderOpacity: 16,
  borderColorMode: 'auto', // 'auto' | 'custom'
  borderColor: '#E06A38',
  cornerRadius: 8,

  // Typography & Markdown
  enableTypographyCustomization: false,
  fontInterface: '',
  fontText: '',
  fontMono: '',
  fontSize: 16,
  lineHeight: 1.55,
  lineWidth: 740,
  headingMode: 'inherit', // 'inherit' | 'accent' | 'cascade' | 'custom'
  headingColors: {
    h1: '#E06A38',
    h2: '#D98245',
    h3: '#CFA05C',
    h4: '#8EA88E',
    h5: '#7898B5',
    h6: '#9B89B3'
  },
  customLinkColor: '',
  customTagColor: '',

  // Rainbow Folders (builds on AnuPpuccin & works universally)
  enableRainbowFolders: false,
  rainbowStyle: 'pills', // 'pills' | 'accent-bar' | 'text'
  rainbowHarmony: 'analogous', // 'analogous' | 'monochrome' | 'homme' | 'spectrum' | 'native'
  rainbowFollowAccent: true,
  rainbowStartHue: 18,
  rainbowSpread: 140,
  rainbowSaturation: 58,
  rainbowLightness: 54,
  rainbowOpacity: 34,
  rainbowTextMode: 'auto', // 'auto' | 'theme' | 'custom'
  rainbowTextColor: '#f8f2ea',
  rainbowInheritSubfolders: true,

  // Typist Editor Toolbar (enhances editing-toolbar)
  enableToolbarCustomization: false,
  toolbarLiveIndicator: true,
  toolbarLayout: 'floating', // 'floating' | 'docked' | 'rail-left' | 'rail-right' | 'free-float'
  toolbarOrientation: 'horizontal', // 'horizontal' | 'vertical'
  toolbarHoverMode: 'always', // 'always' | 'quiet' | 'peek'
  toolbarIconSize: 16,
  toolbarScale: 1,
  toolbarGlassOpacity: 72,
  toolbarRadius: 12,
  toolbarX: 28,
  toolbarY: 64,
  toolbarMaxWidth: 0,

  // Bottom-Right Status Bar Cleanup
  enableStatusBarCleanup: false,
  statusBarStyle: 'pill', // 'pill' | 'minimal' | 'hidden'
  statusBarQuietHover: true,
  statusBarCompact: false,

  // Editorial Highlighter Studio
  enableHighlighterStudio: false,
  highlighterStyle: 'marker', // 'marker' | 'pill' | 'sweep' | 'tint' | 'glow'
  highlighterDefaultColor: '#f0b429',
  highlighterIntensity: 36,
  lastTextColor: '#bd4d28',

  // Color Picker Recents & Saved Swatch Library
  recentColors: [],
  colorLibrary: ['#e06a38', '#bd4d28', '#f0b429', '#6f9b4b', '#4a78a8', '#2aa198'],

  // Smart Inline Link Embeds (floating frosted-glass iframe/webview peek for inline links)
  enableSmartLinkEmbeds: true,
  smartEmbedTrigger: 'hover', // 'hover' | 'mod-hover' | 'off'
  smartEmbedHoverDelay: 320,
  smartEmbedWidth: 480,
  smartEmbedHeight: 340,
  smartEmbedZoom: 85,
  smartEmbedUseWebview: true,
  smartEmbedInlineStyle: 'inherit', // 'inherit' | 'editorial' | 'pill'

  // Compact Sidebar Pomodoro Timer (Tactile Mechanical Tomato + Minimal modes)
  pomoFocusMin: 25,
  pomoShortMin: 5,
  pomoLongMin: 15,
  pomoDeepMin: 45,
  pomoStyle: 'tomato', // 'tomato' | 'minimal'
  pomoColorMode: 'accent', // 'accent' | 'classic' | 'custom'
  pomoCustomColor: '#e63b2e',
  pomoTickSound: 'full', // 'full' | 'bell' | 'mute'
  pomoBgMode: 'card', // 'card' | 'clear'
  pomoSound: true,
  pomoShowStatusBar: true,
  pomoPinRightSidebar: true,
  pomoSidebarStrip: true,

  // Opt-In Plugin Polish Packs (calendar-inspired editorial grammar; never modifies calendars)
  polishKanban: false,
  polishDataview: false,
  polishPopovers: false,
  polishOmnisearch: false,
  polishMosaix: false,
  polishLiveSync: false,

  // Per-variable Inspector overrides: { "--background-primary": "#121212", ... }
  tokenOverrides: {},

  // Saved Custom Themes (up to 24 slots)
  savedThemes: []
});

function sanitizeTokenOverrides(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!/^--[a-zA-Z0-9_-]{1,80}$/.test(key)) continue;
    const clean = String(val ?? '').trim();
    if (!clean || clean.length > 240 || /[{}<>]/.test(clean)) continue;
    out[key] = clean;
  }
  return out;
}

function sanitizeHeadingColors(raw) {
  const base = DEFAULT_STATE.headingColors;
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    h1: normalizeHex(src.h1) || base.h1,
    h2: normalizeHex(src.h2) || base.h2,
    h3: normalizeHex(src.h3) || base.h3,
    h4: normalizeHex(src.h4) || base.h4,
    h5: normalizeHex(src.h5) || base.h5,
    h6: normalizeHex(src.h6) || base.h6
  };
}

function extractAppearanceSnapshot(state) {
  const { savedThemes, schemaVersion, activeCustomThemeId, ...appearance } = state;
  return {
    ...appearance,
    headingColors: { ...appearance.headingColors },
    tokenOverrides: { ...appearance.tokenOverrides }
  };
}

function sanitizeSavedThemes(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const id = String(entry.id || '').trim().slice(0, 64);
    const name = String(entry.name || '').trim().slice(0, 48);
    if (!id || !name || seen.has(id) || !entry.appearance || typeof entry.appearance !== 'object') continue;
    seen.add(id);
    out.push({
      id,
      name,
      createdAt: Number.isFinite(Number(entry.createdAt)) ? Number(entry.createdAt) : Date.now(),
      appearance: sanitizeAppearanceOnly(entry.appearance)
    });
    if (out.length >= MAX_SAVED_THEMES) break;
  }
  return out;
}

function sanitizeAppearanceOnly(input) {
  const src = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const s = { ...DEFAULT_STATE, ...src };

  const boolKeys = [
    'customizationEnabled',
    'hasInitializedFromLive',
    'isolateStudioUi',
    'enableSurfaceCustomization',
    'linkSidebarHue',
    'enableAccentCustomization',
    'enableTextCustomization',
    'enableGeometryCustomization',
    'enableTypographyCustomization',
    'enableRainbowFolders',
    'rainbowFollowAccent',
    'rainbowInheritSubfolders',
    'enableToolbarCustomization',
    'toolbarLiveIndicator',
    'enableStatusBarCleanup',
    'statusBarQuietHover',
    'statusBarCompact',
    'enableHighlighterStudio',
    'enableSmartLinkEmbeds',
    'smartEmbedUseWebview',
    'pomoSound',
    'pomoShowStatusBar',
    'pomoPinRightSidebar',
    'pomoSidebarStrip',
    'polishKanban',
    'polishDataview',
    'polishPopovers',
    'polishOmnisearch',
    'polishMosaix',
    'polishLiveSync'
  ];
  for (const k of boolKeys) {
    s[k] = typeof src[k] === 'boolean' ? src[k] : DEFAULT_STATE[k];
  }
  // v1 -> v2 migration: v1 defaulted isolateStudioUi=true; v2 inherits the active Obsidian theme natively.
  if (Number(src.schemaVersion || 0) < 2 && src.isolateStudioUi === true) {
    s.isolateStudioUi = false;
  }

  s.glassHue = clamp(s.glassHue, 0, 360);
  s.sidebarHue = clamp(s.linkSidebarHue ? s.glassHue : s.sidebarHue, 0, 360);
  s.glassSaturation = clamp(s.glassSaturation, 0, 100);
  s.glassLightness = clamp(s.glassLightness, 4, 96);
  s.glassOpacity = clamp(s.glassOpacity, 10, 100);
  s.surfaceContrast = clamp(s.surfaceContrast, 0, 16);
  s.bevelStrength = clamp(s.bevelStrength, 0, 140);
  s.buttonGlassOpacity = clamp(s.buttonGlassOpacity, 15, 100);

  s.accentHue = clamp(s.accentHue, 0, 360);
  s.accentSaturation = clamp(s.accentSaturation, 0, 100);
  s.accentLightness = clamp(s.accentLightness, 12, 88);

  s.textPrimaryHue = clamp(s.textPrimaryHue, 0, 360);
  s.textPrimarySaturation = clamp(s.textPrimarySaturation, 0, 100);
  s.textPrimaryLightness = clamp(s.textPrimaryLightness, 0, 100);
  s.textSecondaryHue = clamp(s.textSecondaryHue, 0, 360);
  s.textSecondarySaturation = clamp(s.textSecondarySaturation, 0, 100);
  s.textSecondaryLightness = clamp(s.textSecondaryLightness, 0, 100);

  if (!['none', 'dots', 'solid', 'gradient', 'image'].includes(s.backgroundType)) {
    s.backgroundType = 'none';
  }
  s.dotColor = normalizeHex(s.dotColor) || DEFAULT_STATE.dotColor;
  s.dotSize = clamp(s.dotSize, 10, 40);
  s.dotOpacity = clamp(s.dotOpacity, 0, 1);
  s.solidColor = normalizeHex(s.solidColor) || DEFAULT_STATE.solidColor;
  s.gradientColor1 = normalizeHex(s.gradientColor1) || DEFAULT_STATE.gradientColor1;
  s.gradientColor2 = normalizeHex(s.gradientColor2) || DEFAULT_STATE.gradientColor2;
  if (!['to bottom', 'to right', 'to bottom right', '45deg'].includes(s.gradientDirection)) {
    s.gradientDirection = DEFAULT_STATE.gradientDirection;
  }
  if (
    typeof s.backgroundImage !== 'string' ||
    !/^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/=\s]+$/i.test(s.backgroundImage)
  ) {
    s.backgroundImage = '';
  }
  s.imageOpacity = clamp(s.imageOpacity, 0.05, 1);

  s.borderWidth = clamp(s.borderWidth, 0, 4);
  s.borderOpacity = clamp(s.borderOpacity, 0, 100);
  if (!['auto', 'custom'].includes(s.borderColorMode)) s.borderColorMode = 'auto';
  s.borderColor = normalizeHex(s.borderColor) || DEFAULT_STATE.borderColor;
  s.cornerRadius = clamp(s.cornerRadius, 0, 24);

  const safeFont = (v) => String(v ?? '').trim().replace(/[;{}<>]/g, '').slice(0, 160);
  s.fontInterface = safeFont(s.fontInterface);
  s.fontText = safeFont(s.fontText);
  s.fontMono = safeFont(s.fontMono);
  s.fontSize = clamp(s.fontSize, 12, 24);
  s.lineHeight = clamp(Number(s.lineHeight) || DEFAULT_STATE.lineHeight, 1.2, 2.0);
  s.lineWidth = clamp(s.lineWidth, 500, 1200);
  if (!['inherit', 'accent', 'cascade', 'custom'].includes(s.headingMode)) {
    s.headingMode = 'inherit';
  }
  s.headingColors = sanitizeHeadingColors(src.headingColors);
  s.customLinkColor = normalizeHex(src.customLinkColor) || '';
  s.customTagColor = normalizeHex(src.customTagColor) || '';

  if (!['pills', 'accent-bar', 'text'].includes(s.rainbowStyle)) s.rainbowStyle = DEFAULT_STATE.rainbowStyle;
  if (!['analogous', 'monochrome', 'homme', 'spectrum', 'native'].includes(s.rainbowHarmony)) {
    s.rainbowHarmony = DEFAULT_STATE.rainbowHarmony;
  }
  s.rainbowStartHue = clamp(s.rainbowStartHue, 0, 360);
  s.rainbowSpread = clamp(s.rainbowSpread, 15, 360);
  s.rainbowSaturation = clamp(s.rainbowSaturation, 5, 100);
  s.rainbowLightness = clamp(s.rainbowLightness, 18, 86);
  s.rainbowOpacity = clamp(s.rainbowOpacity, 8, 100);
  if (!['auto', 'theme', 'custom'].includes(s.rainbowTextMode)) s.rainbowTextMode = 'auto';
  s.rainbowTextColor = normalizeHex(s.rainbowTextColor) || DEFAULT_STATE.rainbowTextColor;

  if (!['floating', 'docked', 'rail-left', 'rail-right', 'free-float'].includes(s.toolbarLayout)) {
    s.toolbarLayout = DEFAULT_STATE.toolbarLayout;
  }
  if (!['horizontal', 'vertical'].includes(s.toolbarOrientation)) {
    s.toolbarOrientation = DEFAULT_STATE.toolbarOrientation;
  }
  if (!['always', 'quiet', 'peek'].includes(s.toolbarHoverMode)) {
    s.toolbarHoverMode = DEFAULT_STATE.toolbarHoverMode;
  }
  s.toolbarIconSize = clamp(s.toolbarIconSize, 13, 22);
  s.toolbarScale = clamp(Number(s.toolbarScale) || 1, 0.78, 1.35);
  s.toolbarGlassOpacity = clamp(s.toolbarGlassOpacity, 12, 100);
  s.toolbarRadius = clamp(s.toolbarRadius, 0, 24);
  s.toolbarX = clamp(s.toolbarX, 0, 3800);
  s.toolbarY = clamp(s.toolbarY, 0, 2400);
  s.toolbarMaxWidth = clamp(s.toolbarMaxWidth, 0, 1400);
  if (!['pill', 'minimal', 'hidden'].includes(s.statusBarStyle)) {
    s.statusBarStyle = DEFAULT_STATE.statusBarStyle;
  }
  if (!['marker', 'pill', 'sweep', 'tint', 'glow'].includes(s.highlighterStyle)) {
    s.highlighterStyle = DEFAULT_STATE.highlighterStyle;
  }
  s.highlighterDefaultColor = normalizeHex(s.highlighterDefaultColor) || DEFAULT_STATE.highlighterDefaultColor;
  s.highlighterIntensity = clamp(s.highlighterIntensity, 14, 85);
  s.lastTextColor = normalizeHex(s.lastTextColor) || DEFAULT_STATE.lastTextColor;
  const cleanColorList = (arr, limit, fallback) => {
    if (!Array.isArray(arr)) return fallback;
    const out = [];
    for (const c of arr) {
      const hex = normalizeHex(c);
      if (hex && !out.includes(hex)) out.push(hex);
      if (out.length >= limit) break;
    }
    return out;
  };
  s.recentColors = cleanColorList(src.recentColors, 12, []);
  s.colorLibrary = cleanColorList(src.colorLibrary, 18, DEFAULT_STATE.colorLibrary);

  if (!['hover', 'mod-hover', 'off'].includes(s.smartEmbedTrigger)) {
    s.smartEmbedTrigger = DEFAULT_STATE.smartEmbedTrigger;
  }
  s.smartEmbedHoverDelay = clamp(s.smartEmbedHoverDelay, 120, 1200);
  s.smartEmbedWidth = clamp(s.smartEmbedWidth, 320, 960);
  s.smartEmbedHeight = clamp(s.smartEmbedHeight, 220, 760);
  s.smartEmbedZoom = clamp(s.smartEmbedZoom, 50, 125);
  if (!['inherit', 'editorial', 'pill'].includes(s.smartEmbedInlineStyle)) {
    s.smartEmbedInlineStyle = DEFAULT_STATE.smartEmbedInlineStyle;
  }

  s.pomoFocusMin = clamp(Math.round(Number(s.pomoFocusMin) || 25), 1, 60);
  s.pomoShortMin = clamp(Math.round(Number(s.pomoShortMin) || 5), 1, 45);
  s.pomoLongMin = clamp(Math.round(Number(s.pomoLongMin) || 15), 1, 60);
  s.pomoDeepMin = clamp(Math.round(Number(s.pomoDeepMin) || 45), 1, 60);
  if (!['tomato', 'minimal'].includes(s.pomoStyle)) s.pomoStyle = DEFAULT_STATE.pomoStyle;
  if (!['accent', 'classic', 'custom'].includes(s.pomoColorMode)) s.pomoColorMode = DEFAULT_STATE.pomoColorMode;
  s.pomoCustomColor = normalizeHex(s.pomoCustomColor) || DEFAULT_STATE.pomoCustomColor;
  if (!['full', 'bell', 'mute'].includes(s.pomoTickSound)) s.pomoTickSound = DEFAULT_STATE.pomoTickSound;
  if (!['card', 'clear'].includes(s.pomoBgMode)) s.pomoBgMode = DEFAULT_STATE.pomoBgMode;

  if (s.activePreset !== 'custom' && s.activePreset !== 'live-adopted' && !Object.prototype.hasOwnProperty.call(PRESETS, s.activePreset)) {
    s.activePreset = DEFAULT_STATE.activePreset;
  }
  s.activeCustomThemeId = typeof src.activeCustomThemeId === 'string' ? src.activeCustomThemeId : null;
  s.tokenOverrides = sanitizeTokenOverrides(src.tokenOverrides);
  s.schemaVersion = SCHEMA_VERSION;
  return s;
}

function normalizeState(input) {
  const s = sanitizeAppearanceOnly(input);
  s.savedThemes = sanitizeSavedThemes(input && input.savedThemes);
  return s;
}

function saveThemeToLibrary(state, rawName, idGen) {
  const name = String(rawName || '').trim().slice(0, 48);
  if (!name) return { ok: false, error: 'Enter a theme name first.' };

  const existing = state.savedThemes.find((t) => t.name.toLowerCase() === name.toLowerCase());
  if (!existing && state.savedThemes.length >= MAX_SAVED_THEMES) {
    return { ok: false, error: `Theme limit reached (${MAX_SAVED_THEMES}). Delete one to save another.` };
  }

  const id = existing
    ? existing.id
    : typeof idGen === 'function'
      ? idGen()
      : `ots-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const entry = {
    id,
    name,
    createdAt: Date.now(),
    appearance: extractAppearanceSnapshot(state)
  };
  const nextThemes = [...state.savedThemes.filter((t) => t.id !== id), entry];
  return {
    ok: true,
    entry,
    state: {
      ...state,
      activeCustomThemeId: id,
      savedThemes: nextThemes
    }
  };
}

function deleteThemeFromLibrary(state, themeId) {
  const nextThemes = state.savedThemes.filter((t) => t.id !== themeId);
  return {
    ...state,
    activeCustomThemeId: state.activeCustomThemeId === themeId ? null : state.activeCustomThemeId,
    savedThemes: nextThemes
  };
}

function applySavedTheme(state, themeId) {
  const entry = state.savedThemes.find((t) => t.id === themeId);
  if (!entry) return state;
  return normalizeState({
    ...entry.appearance,
    customizationEnabled: true,
    activeCustomThemeId: entry.id,
    savedThemes: state.savedThemes
  });
}

function updateSavedThemeInLibrary(state, themeId, options = {}) {
  const idx = state.savedThemes.findIndex((t) => t.id === themeId);
  if (idx < 0) return { ok: false, error: 'Saved theme not found.' };
  const current = state.savedThemes[idx];
  const nextName = options.name !== undefined ? String(options.name || '').trim().slice(0, 48) : current.name;
  if (!nextName) return { ok: false, error: 'Theme name cannot be empty.' };

  const duplicate = state.savedThemes.find(
    (t) => t.id !== themeId && t.name.toLowerCase() === nextName.toLowerCase()
  );
  if (duplicate) return { ok: false, error: `A theme named "${nextName}" already exists.` };

  const updated = {
    ...current,
    name: nextName,
    updatedAt: Date.now(),
    appearance: options.keepAppearance ? current.appearance : extractAppearanceSnapshot(state)
  };
  const nextThemes = state.savedThemes.map((t) => (t.id === themeId ? updated : t));
  return {
    ok: true,
    entry: updated,
    state: {
      ...state,
      savedThemes: nextThemes
    }
  };
}

function isSavedThemeDirty(state, themeId) {
  const entry = state.savedThemes.find((t) => t.id === themeId);
  if (!entry) return false;
  return JSON.stringify(extractAppearanceSnapshot(state)) !== JSON.stringify(entry.appearance);
}

function hydrateBaselineFromSnapshot(state, snapshot, { activate = false } = {}) {
  if (!snapshot || !snapshot.tokens) return state;
  const pickColor = (names) => {
    for (const name of names) {
      const entry = snapshot.tokens[name];
      if (!entry) continue;
      const parsed = entry.parsedColor || parseCssColor(entry.resolvedValue || entry.value);
      if (parsed) return parsed;
    }
    return null;
  };

  const bgPrimary = pickColor(['--background-primary']);
  const bgSecondary = pickColor(['--background-secondary']);
  const accent = pickColor(['--interactive-accent', '--text-accent', '--color-accent']);
  const textNorm = pickColor(['--text-normal']);
  const textMut = pickColor(['--text-muted']);
  const radiusRaw = snapshot.tokens['--radius-m']?.value || '';
  const radiusPx = parseFloat(radiusRaw);
  const fontSizePx = parseFloat(snapshot.tokens['--font-text-size']?.value || '');
  const lineHeightNum = parseFloat(snapshot.tokens['--line-height-normal']?.value || '');
  const lineWidthPx = parseFloat(snapshot.tokens['--file-line-width']?.value || '');

  const patch = {
    hasInitializedFromLive: true,
    activePreset: 'live-adopted',
    activeCustomThemeId: null
  };

  if (activate) {
    patch.customizationEnabled = true;
    patch.enableSurfaceCustomization = true;
  }

  if (bgPrimary) {
    patch.glassHue = Math.round(bgPrimary.hsl.h);
    patch.glassSaturation = Math.round(bgPrimary.hsl.s);
    patch.glassLightness = clamp(Math.round(bgPrimary.hsl.l), 4, 96);
    patch.solidColor = bgPrimary.hex;
    patch.gradientColor1 = bgPrimary.hex;
  }
  if (bgSecondary) {
    const sh = Math.round(bgSecondary.hsl.h);
    patch.sidebarHue = sh;
    patch.linkSidebarHue = bgPrimary ? Math.abs(sh - Math.round(bgPrimary.hsl.h)) <= 8 : true;
    patch.gradientColor2 = bgSecondary.hex;
    if (bgPrimary) {
      patch.surfaceContrast = clamp(Math.round(Math.abs(bgPrimary.hsl.l - bgSecondary.hsl.l)), 1, 14);
    }
  }
  if (accent) {
    if (activate) patch.enableAccentCustomization = true;
    patch.accentHue = Math.round(accent.hsl.h);
    patch.accentSaturation = Math.round(accent.hsl.s);
    patch.accentLightness = clamp(Math.round(accent.hsl.l), 12, 88);
    patch.dotColor = accent.hex;
    patch.borderColor = accent.hex;
  }
  if (textNorm) {
    patch.textPrimaryHue = Math.round(textNorm.hsl.h);
    patch.textPrimarySaturation = Math.round(textNorm.hsl.s);
    patch.textPrimaryLightness = Math.round(textNorm.hsl.l);
  }
  if (textMut) {
    patch.textSecondaryHue = Math.round(textMut.hsl.h);
    patch.textSecondarySaturation = Math.round(textMut.hsl.s);
    patch.textSecondaryLightness = Math.round(textMut.hsl.l);
  }
  if (Number.isFinite(radiusPx)) {
    patch.cornerRadius = clamp(Math.round(radiusPx), 0, 24);
  }
  if (Number.isFinite(fontSizePx)) {
    patch.fontSize = clamp(Math.round(fontSizePx), 12, 24);
  }
  if (Number.isFinite(lineHeightNum)) {
    patch.lineHeight = clamp(lineHeightNum, 1.2, 2.0);
  }
  if (Number.isFinite(lineWidthPx)) {
    patch.lineWidth = clamp(Math.round(lineWidthPx), 500, 1200);
  }

  return normalizeState({ ...state, ...patch, savedThemes: state.savedThemes });
}

function adoptSnapshotIntoState(state, snapshot) {
  return hydrateBaselineFromSnapshot(state, snapshot, { activate: true });
}

function exportStateJson(state) {
  return JSON.stringify(
    {
      format: 'obsidian-theme-studio',
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      appearance: extractAppearanceSnapshot(state),
      savedThemes: state.savedThemes
    },
    null,
    2
  );
}

function importStateJson(currentState, rawJson) {
  let parsed;
  try {
    parsed = JSON.parse(String(rawJson || ''));
  } catch {
    return { ok: false, error: 'Invalid JSON file.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'JSON root must be an object.' };
  }
  const appearance = parsed.appearance && typeof parsed.appearance === 'object' ? parsed.appearance : parsed;
  const mergedThemes = Array.isArray(parsed.savedThemes)
    ? sanitizeSavedThemes([...currentState.savedThemes, ...parsed.savedThemes])
    : currentState.savedThemes;
  const next = normalizeState({
    ...currentState,
    ...appearance,
    savedThemes: mergedThemes
  });
  return { ok: true, state: next };
}

module.exports = {
  MAX_SAVED_THEMES,
  SCHEMA_VERSION,
  DEFAULT_STATE,
  normalizeState,
  extractAppearanceSnapshot,
  saveThemeToLibrary,
  deleteThemeFromLibrary,
  applySavedTheme,
  updateSavedThemeInLibrary,
  isSavedThemeDirty,
  hydrateBaselineFromSnapshot,
  adoptSnapshotIntoState,
  exportStateJson,
  importStateJson
};

};

__otsModules["runtime-scanner.js"] = function(require, module, exports) {
'use strict';

const { parseCssColor, isLikelyColorValue } = require('./color.js');
const { CANONICAL_TOKENS, CANONICAL_BY_NAME, categorizeVariable, humanizeTokenName } = require('./token-catalog.js');

const OWN_STYLE_ID = 'ots-live-theme';

function classifyStylesheetSource(sheet) {
  const owner = sheet && sheet.ownerNode;
  if (owner) {
    if (owner.id === OWN_STYLE_ID) return 'ots-self';
    const className = typeof owner.className === 'string' ? owner.className : '';
    const dataType = owner.getAttribute ? owner.getAttribute('data-type') || '' : '';
    const href = String(sheet.href || owner.getAttribute?.('href') || '');
    if (dataType === 'snippet' || /snippet/i.test(className) || /snippets\//i.test(href)) return 'snippet';
    if (dataType === 'theme' || /theme/i.test(className) || /themes\//i.test(href)) return 'theme';
    if (/app\.css/i.test(href)) return 'core';
    if (owner.tagName === 'STYLE') {
      const textSample = (owner.textContent || '').slice(0, 400);
      if (/\/\*[\s\S]*@settings/.test(textSample) || /\.theme-dark|\.theme-light/.test(textSample)) {
        return 'theme';
      }
      return 'plugin';
    }
  }
  const href = String(sheet?.href || '');
  if (/app\.css/i.test(href)) return 'core';
  if (/themes\//i.test(href)) return 'theme';
  if (/snippets\//i.test(href)) return 'snippet';
  return 'core';
}

function walkCssRules(rules, source, collector) {
  if (!rules) return;
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    if (!rule) continue;
    if (rule.style && typeof rule.style.length === 'number') {
      const selector = rule.selectorText || '';
      for (let j = 0; j < rule.style.length; j += 1) {
        const prop = rule.style[j];
        if (!prop || !prop.startsWith('--') || prop.startsWith('--ots-')) continue;
        const val = rule.style.getPropertyValue(prop).trim();
        if (!val) continue;
        const prev = collector.get(prop);
        collector.set(prop, {
          name: prop,
          declaredValue: val,
          source,
          selector,
          occurrences: (prev ? prev.occurrences : 0) + 1
        });
      }
    }
    if (rule.cssRules && rule.cssRules.length) {
      walkCssRules(rule.cssRules, source, collector);
    }
  }
}

function createColorResolver(doc) {
  let probe = null;
  const win = doc && doc.defaultView;
  const canProbe = Boolean(doc && doc.body && doc.createElement && win && typeof win.getComputedStyle === 'function');

  function resolve(rawValue) {
    const direct = parseCssColor(rawValue);
    if (direct) return direct;
    if (!canProbe || !rawValue) return null;
    try {
      if (!probe) {
        probe = doc.createElement('span');
        probe.style.position = 'fixed';
        probe.style.visibility = 'hidden';
        probe.style.pointerEvents = 'none';
        probe.style.width = '0';
        probe.style.height = '0';
        doc.body.appendChild(probe);
      }
      probe.style.color = '';
      probe.style.color = rawValue;
      if (!probe.style.color) return null;
      const computed = win.getComputedStyle(probe).color;
      return parseCssColor(computed);
    } catch {
      return null;
    }
  }

  function cleanup() {
    if (probe && probe.parentNode) {
      probe.parentNode.removeChild(probe);
      probe = null;
    }
  }

  return { resolve, cleanup };
}

function scanObsidianRuntime(doc, app, options = {}) {
  const win = doc && doc.defaultView;
  const body = doc && doc.body;
  const rootEl = doc && doc.documentElement;
  const isDark = Boolean(body && body.classList && body.classList.contains('theme-dark'));
  const mode = isDark ? 'dark' : 'light';

  const customCss = app && app.customCss;
  const activeThemeName = (customCss && customCss.theme) || 'Obsidian Default';
  const enabledSnippets = customCss && customCss.enabledSnippets
    ? Array.from(customCss.enabledSnippets)
    : [];

  // Temporarily mute our own injected <style> if caller asks for clean baseline snapshot
  const ownStyleEl = options.ignoreOwnOverrides && doc ? doc.getElementById(OWN_STYLE_ID) : null;
  const prevDisabled = ownStyleEl ? ownStyleEl.disabled : false;
  if (ownStyleEl) ownStyleEl.disabled = true;

  const discovered = new Map();
  let stylesheetCount = 0;

  try {
    const sheets = (doc && doc.styleSheets) || [];
    for (let i = 0; i < sheets.length; i += 1) {
      const sheet = sheets[i];
      const source = classifyStylesheetSource(sheet);
      if (source === 'ots-self') continue;
      stylesheetCount += 1;
      try {
        if (sheet.cssRules) {
          walkCssRules(sheet.cssRules, source, discovered);
        }
      } catch {
        // Cross-origin or locked stylesheet; skip gracefully
      }
    }

    // Inline style overrides on body / :root
    for (const [el, label] of [[rootEl, ':root'], [body, 'body']]) {
      if (el && el.style && typeof el.style.length === 'number') {
        for (let i = 0; i < el.style.length; i += 1) {
          const prop = el.style[i];
          if (!prop || !prop.startsWith('--') || prop.startsWith('--ots-')) continue;
          const val = el.style.getPropertyValue(prop).trim();
          if (!val) continue;
          discovered.set(prop, {
            name: prop,
            declaredValue: val,
            source: 'inline',
            selector: label,
            occurrences: 1
          });
        }
      }
    }

    const bodyStyle = win && body && typeof win.getComputedStyle === 'function' ? win.getComputedStyle(body) : null;
    const rootStyle = win && rootEl && typeof win.getComputedStyle === 'function' ? win.getComputedStyle(rootEl) : null;

    const allNames = new Set(CANONICAL_TOKENS.map((t) => t.name));
    for (const name of discovered.keys()) allNames.add(name);

    const resolver = createColorResolver(doc);
    const tokens = {};
    const paletteMap = new Map();

    try {
      for (const name of allNames) {
        const meta = discovered.get(name);
        const canonical = CANONICAL_BY_NAME[name];
        const computedBody = bodyStyle ? bodyStyle.getPropertyValue(name).trim() : '';
        const computedRoot = rootStyle ? rootStyle.getPropertyValue(name).trim() : '';
        const value = computedBody || computedRoot || (meta ? meta.declaredValue : '');
        if (!value && !canonical) continue;

        const likelyColor = (canonical && canonical.kind === 'color') || isLikelyColorValue(value);
        const parsedColor = likelyColor ? resolver.resolve(value) : null;
        const kind = parsedColor
          ? 'color'
          : canonical
            ? canonical.kind
            : /^-?[\d.]+(?:px|rem|em|%|vh|vw)$/.test(value)
              ? 'size'
              : 'text';

        const entry = {
          name,
          label: humanizeTokenName(name),
          category: categorizeVariable(name),
          kind,
          value,
          resolvedValue: parsedColor ? parsedColor.hex : value,
          parsedColor,
          source: meta ? meta.source : 'core',
          selector: meta ? meta.selector : '',
          isCanonical: Boolean(canonical)
        };
        tokens[name] = entry;

        if (parsedColor && parsedColor.a >= 0.35) {
          const key = parsedColor.hex;
          const existing = paletteMap.get(key);
          if (!existing) {
            paletteMap.set(key, {
              hex: parsedColor.hex,
              hsl: parsedColor.hsl,
              role: entry.category,
              sampleToken: name,
              count: 1
            });
          } else {
            existing.count += 1;
          }
        }
      }
    } finally {
      resolver.cleanup();
    }

    const palette = Array.from(paletteMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 24);

    const tokenList = Object.values(tokens).sort((a, b) => {
      if (a.isCanonical !== b.isCanonical) return a.isCanonical ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return {
      scannedAt: Date.now(),
      mode,
      isDark,
      activeThemeName,
      enabledSnippets,
      stylesheetCount,
      totalTokens: tokenList.length,
      colorTokenCount: tokenList.filter((t) => t.kind === 'color').length,
      tokens,
      tokenList,
      palette
    };
  } finally {
    if (ownStyleEl) ownStyleEl.disabled = prevDisabled;
  }
}

module.exports = {
  OWN_STYLE_ID,
  classifyStylesheetSource,
  scanObsidianRuntime
};

};

__otsModules["rainbow-folders.js"] = function(require, module, exports) {
'use strict';

const { clamp, hslToRgb, hslToHex, hexToRgb } = require('./color.js');
const { contrastRatio, AA_TEXT } = require('./contrast.js');

const SLOT_COUNT = 11;

// Curated Homme Made / editorial earthy-to-mineral 11-folder sequence
const HOMME_RAINBOW_HSL = [
  { h: 16, s: 68, l: 54 },  // Terracotta
  { h: 32, s: 72, l: 56 },  // Ochre
  { h: 44, s: 80, l: 55 },  // Marigold
  { h: 74, s: 42, l: 48 },  // Moss
  { h: 105, s: 34, l: 48 }, // Sage
  { h: 166, s: 42, l: 46 }, // Verdigris
  { h: 198, s: 48, l: 50 }, // Coastal Slate
  { h: 218, s: 44, l: 54 }, // Denim
  { h: 252, s: 38, l: 58 }, // Dusk Violet
  { h: 332, s: 44, l: 54 }, // Fig
  { h: 4, s: 58, l: 50 }    // Oxblood
];

function computeRainbowPalette(state) {
  const baseHue = state.rainbowFollowAccent ? state.accentHue : state.rainbowStartHue;
  const spread = clamp(state.rainbowSpread ?? 140, 15, 360);
  const sat = clamp(state.rainbowSaturation ?? 58, 5, 100);
  const light = clamp(state.rainbowLightness ?? 54, 18, 86);
  const harmony = state.rainbowHarmony || 'analogous';

  const slots = [];
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const t = i / (SLOT_COUNT - 1); // 0..1
    let h = baseHue;
    let s = sat;
    let l = light;

    if (harmony === 'analogous') {
      h = (baseHue + t * spread) % 360;
      l = clamp(light + Math.sin(t * Math.PI) * 6 - 3, 18, 86);
    } else if (harmony === 'monochrome') {
      h = (baseHue + (t - 0.5) * 14 + 360) % 360;
      s = clamp(sat * (0.62 + 0.52 * (1 - Math.abs(t - 0.5) * 1.3)), 8, 100);
      l = clamp(light - 16 + t * 32, 16, 86);
    } else if (harmony === 'spectrum') {
      h = (baseHue + (i * 360) / SLOT_COUNT) % 360;
    } else if (harmony === 'homme') {
      const ref = HOMME_RAINBOW_HSL[i];
      const satScale = sat / 58;
      const lightOffset = light - 52;
      h = (ref.h + (state.rainbowFollowAccent ? (baseHue - 18) * 0.25 : 0) + 360) % 360;
      s = clamp(Math.round(ref.s * satScale), 10, 96);
      l = clamp(Math.round(ref.l + lightOffset), 18, 86);
    }

    h = ((Math.round(h) % 360) + 360) % 360;
    s = Math.round(clamp(s, 0, 100));
    l = Math.round(clamp(l, 0, 100));
    const [r, g, b] = hslToRgb(h, s, l);
    slots.push({
      index: i,
      nth: i + 2, // Obsidian/AnuPpuccin uses :nth-child(11n+2)..(11n+12)
      h,
      s,
      l,
      rgb: `${r}, ${g}, ${b}`,
      unitRgb: [r / 255, g / 255, b / 255],
      hex: hslToHex(h, s, l)
    });
  }
  return slots;
}

function compositeOver(fg, bg, alpha) {
  return fg.map((v, idx) => v * alpha + bg[idx] * (1 - alpha));
}

function resolveRainbowTextColor(state, slots, computed) {
  if (state.rainbowTextMode === 'custom' && state.rainbowTextColor) {
    return state.rainbowTextColor;
  }
  if (state.rainbowTextMode === 'theme') {
    return 'var(--text-normal)';
  }

  // Auto WCAG mode: composite each folder pill over the sidebar surface and pick highest-contrast ink
  const alpha = state.rainbowStyle === 'pills' ? clamp(state.rainbowOpacity / 100, 0.08, 1) : 0.14;
  const sidebar = computed?.palette?.secondary || { h: 25, s: 25, l: 14 };
  const [sr, sg, sb] = hslToRgb(sidebar.h, sidebar.s, sidebar.l);
  const bgUnit = [sr / 255, sg / 255, sb / 255];

  const effectiveBgs = slots.map((slot) => compositeOver(slot.unitRgb, bgUnit, alpha));
  const darkInk = [30 / 255, 22 / 255, 18 / 255];
  const lightInk = [248 / 255, 242 / 255, 234 / 255];

  const worstDark = Math.min(...effectiveBgs.map((bg) => contrastRatio(darkInk, bg)));
  const worstLight = Math.min(...effectiveBgs.map((bg) => contrastRatio(lightInk, bg)));

  if (worstLight >= worstDark && worstLight >= AA_TEXT - 0.5) return '#f8f2ea';
  if (worstDark >= worstLight) return '#1e1612';
  return '#ffffff';
}

function buildRainbowFoldersCss(state, computed) {
  if (!state.enableRainbowFolders) return '';

  const slots = computeRainbowPalette(state);
  const opacity = clamp((state.rainbowOpacity ?? 34) / 100, 0.08, 1);
  const style = state.rainbowStyle || 'pills';
  const textColor = resolveRainbowTextColor(state, slots, computed);
  const rules = [];

  // Override AnuPpuccin's rainbow variables & provide universal :nth-child(11n+k) variables
  rules.push(
    `body.theme-dark.theme-dark, body.theme-light.theme-light, html body {
  --anp-rainbow-folder-bg-opacity: ${opacity.toFixed(2)};
  --anp-full-rainbow-text-inverted: ${textColor};
  --ots-rainbow-text: ${textColor};
}`
  );

  if (state.rainbowHarmony !== 'native') {
    for (const slot of slots) {
      rules.push(
        `body .nav-files-container .nav-folder-children > .nav-folder:nth-child(11n+${slot.nth}),
body .nav-files-container > div > .nav-folder:nth-child(11n+${slot.nth}),
body [data-type="bookmarks"] .tree-item:nth-child(11n+${slot.nth}) {
  --rainbow-folder-color: ${slot.rgb};
}`
      );
    }
  }

  if (state.rainbowInheritSubfolders) {
    rules.push(
      `body .nav-files-container .nav-folder .nav-folder {
  --rainbow-folder-color: inherit;
}`
    );
  }

  if (style === 'pills') {
    rules.push(
      `body .nav-files-container > div > .nav-folder {
  background-color: rgba(var(--rainbow-folder-color), ${opacity.toFixed(2)});
  border: 1px solid rgba(var(--rainbow-folder-color), ${Math.min(0.65, opacity + 0.16).toFixed(2)});
  border-radius: var(--radius-s, 6px);
  margin-bottom: 3px;
}
body .nav-files-container > div > .nav-folder .nav-folder-title,
body .nav-files-container > div > .nav-folder .nav-file-title,
body .nav-files-container > div > .nav-folder .collapse-icon svg.svg-icon,
body .nav-files-container > div > .nav-folder .tree-item-icon {
  color: var(--ots-rainbow-text);
  --icon-color: var(--ots-rainbow-text);
}`
    );
  } else if (style === 'accent-bar') {
    rules.push(
      `body .nav-files-container > div > .nav-folder {
  background-color: rgba(var(--rainbow-folder-color), ${Math.min(0.28, opacity * 0.45).toFixed(2)});
  border-left: 3px solid rgb(var(--rainbow-folder-color));
  border-radius: var(--radius-s, 6px);
  margin-bottom: 3px;
}
body .nav-files-container > div > .nav-folder .nav-folder-title,
body .nav-files-container > div > .nav-folder .nav-file-title,
body .nav-files-container > div > .nav-folder .collapse-icon svg.svg-icon,
body .nav-files-container > div > .nav-folder .tree-item-icon {
  color: ${state.rainbowTextMode === 'custom' ? textColor : 'var(--text-normal)'};
  --icon-color: rgb(var(--rainbow-folder-color));
}`
    );
  } else if (style === 'text') {
    rules.push(
      `body .nav-files-container > div > .nav-folder {
  background-color: transparent;
  border: none;
}
body .nav-files-container > div > .nav-folder > .nav-folder-title,
body .nav-files-container > div > .nav-folder > .nav-folder-title .collapse-icon svg.svg-icon,
body .nav-files-container > div > .nav-folder > .nav-folder-title .tree-item-icon {
  color: rgb(var(--rainbow-folder-color));
  --icon-color: rgb(var(--rainbow-folder-color));
}
body .nav-files-container > div > .nav-folder .nav-file-title {
  color: ${state.rainbowTextMode === 'custom' ? textColor : 'var(--text-normal)'};
}`
    );
  }

  return rules.join('\n\n');
}

// Helper for previewing exact custom hex when needed
function parseCustomHexOrDefault(hex, fallback) {
  return hexToRgb(hex) ? hex : fallback;
}

module.exports = {
  SLOT_COUNT,
  computeRainbowPalette,
  resolveRainbowTextColor,
  buildRainbowFoldersCss,
  parseCustomHexOrDefault
};

};

__otsModules["editor-format-state.js"] = function(require, module, exports) {
'use strict';

const { normalizeHex } = require('./color.js');

// Pure, fast Markdown cursor-context detector for Google Docs-style live toolbar updates

function isInsideDelimiters(line, ch, open, close = open) {
  let idx = 0;
  while (idx < line.length) {
    const start = line.indexOf(open, idx);
    if (start < 0 || start > ch) return false;
    const contentStart = start + open.length;
    const end = line.indexOf(close, contentStart);
    if (end < 0) return false;
    if (ch >= start && ch <= end + close.length) return true;
    idx = end + close.length;
  }
  return false;
}

function isInsideSingleStarItalic(line, ch) {
  // Match *text* without matching **bold**
  const re = /(?<!\*)\*(?!\*)([^*\n]+?)(?<!\*)\*(?!\*)/g;
  let m;
  while ((m = re.exec(line)) !== null) {
    if (ch >= m.index && ch <= m.index + m[0].length) return true;
  }
  const reUnder = /(?<!_)_(?!_)([^_\n]+?)(?<!_)_(?!_)/g;
  while ((m = reUnder.exec(line)) !== null) {
    if (ch >= m.index && ch <= m.index + m[0].length) return true;
  }
  return false;
}

function findTaggedColorAtCursor(line, ch, regex) {
  let m;
  regex.lastIndex = 0;
  while ((m = regex.exec(line)) !== null) {
    if (ch >= m.index && ch <= m.index + m[0].length) {
      const raw = m[1] ? m[1].trim() : '';
      if (!raw) return null;
      return normalizeHex(raw) || raw.toLowerCase();
    }
  }
  return null;
}

function detectCursorFormat(lineText, ch = 0, options = {}) {
  const line = String(lineText ?? '');
  const pos = Math.max(0, Math.min(line.length, Number(ch) || 0));

  let blockType = 'paragraph';
  let blockLabel = 'Paragraph';
  let shortLabel = 'P';
  let headingLevel = 0;

  if (options.inCodeBlock) {
    blockType = 'codeblock';
    blockLabel = 'Code Block';
    shortLabel = '</>';
  } else {
    const hMatch = line.match(/^\s{0,3}(#{1,6})\s+/);
    if (hMatch) {
      headingLevel = hMatch[1].length;
      blockType = `h${headingLevel}`;
      blockLabel = `Heading ${headingLevel}`;
      shortLabel = `H${headingLevel}`;
    } else if (/^\s*>\s*\[!/.test(line)) {
      blockType = 'callout';
      blockLabel = 'Callout';
      shortLabel = 'Callout';
    } else if (/^\s*>/.test(line)) {
      blockType = 'quote';
      blockLabel = 'Quote';
      shortLabel = 'Quote';
    } else if (/^\s*[-*+]\s+\[[ xX-]\]/.test(line)) {
      blockType = 'checklist';
      blockLabel = 'Checklist';
      shortLabel = 'Task';
    } else if (/^\s*\d+\.\s+/.test(line)) {
      blockType = 'ordered-list';
      blockLabel = 'Numbered';
      shortLabel = '1. List';
    } else if (/^\s*[-*+]\s+/.test(line)) {
      blockType = 'bullet-list';
      blockLabel = 'Bullet List';
      shortLabel = 'List';
    }
  }

  const bold =
    isInsideDelimiters(line, pos, '**') ||
    isInsideDelimiters(line, pos, '__') ||
    isInsideDelimiters(line, pos, '***');
  const italic = isInsideDelimiters(line, pos, '***') || isInsideSingleStarItalic(line, pos);
  const strike = isInsideDelimiters(line, pos, '~~');
  const highlight = isInsideDelimiters(line, pos, '==');
  const code = isInsideDelimiters(line, pos, '`');
  const underline =
    isInsideDelimiters(line, pos, '<u>', '</u>') ||
    isInsideDelimiters(line, pos, '<ins>', '</ins>');
  const link =
    isInsideDelimiters(line, pos, '[[', ']]') ||
    /\[[^\]]*\]\([^)]*\)/.test(line.slice(Math.max(0, pos - 60), pos + 60));

  const activeTextColor =
    findTaggedColorAtCursor(line, pos, /<span\b[^>]*\bcolor\s*:\s*([^;"'>]+)[^>]*>[\s\S]*?<\/span>/gi) ||
    findTaggedColorAtCursor(line, pos, /<font\b[^>]*\bcolor\s*=\s*["']?([^"'\s>]+)["']?[^>]*>[\s\S]*?<\/font>/gi);
  const activeHighlightColor =
    findTaggedColorAtCursor(line, pos, /<mark\b[^>]*--ots-hl\s*:\s*([^;"'>]+)[^>]*>[\s\S]*?<\/mark>/gi) ||
    findTaggedColorAtCursor(line, pos, /<span\b[^>]*background(?:-color)?\s*:\s*([^;"'>]+)[^>]*>[\s\S]*?<\/span>/gi);

  return {
    blockType,
    blockLabel,
    shortLabel,
    headingLevel,
    bold,
    italic,
    underline,
    strike,
    code,
    highlight: highlight || Boolean(activeHighlightColor),
    link,
    quote: blockType === 'quote' || blockType === 'callout',
    checklist: blockType === 'checklist',
    list: blockType === 'bullet-list' || blockType === 'ordered-list' || blockType === 'checklist',
    activeTextColor,
    activeHighlightColor
  };
}

function isLineInFencedCodeBlock(editor, lineNum) {
  if (!editor || typeof editor.getLine !== 'function') return false;
  let fenced = false;
  const maxScan = Math.max(0, lineNum - 200);
  for (let i = maxScan; i <= lineNum; i += 1) {
    const text = editor.getLine(i);
    if (typeof text === 'string' && /^\s*(```|~~~)/.test(text)) {
      if (i === lineNum) return true;
      fenced = !fenced;
    }
  }
  return fenced;
}

module.exports = {
  detectCursorFormat,
  isLineInFencedCodeBlock
};

};

__otsModules["highlighter.js"] = function(require, module, exports) {
'use strict';

const { clamp, normalizeHex, hslToHex } = require('./color.js');
const { createSvgIcon } = require('./icons.js');

// Canonical Homme Made Earth Rainbow + Warm Neutral anchor columns (10 columns × 5 lightness shades = 50 shades)
const EARTH_COLUMNS = [
  { id: 'neutral', name: 'Warm Neutral', h: 32, s: 14 },
  { id: 'oxblood', name: 'Oxblood', h: 4, s: 58 },
  { id: 'terracotta', name: 'Terracotta', h: 16, s: 68 },
  { id: 'ochre', name: 'Ochre', h: 32, s: 72 },
  { id: 'marigold', name: 'Marigold', h: 44, s: 80 },
  { id: 'olive', name: 'Moss', h: 76, s: 42 },
  { id: 'sage', name: 'Sage', h: 122, s: 32 },
  { id: 'verdigris', name: 'Verdigris', h: 174, s: 42 },
  { id: 'coastal', name: 'Coastal Slate', h: 208, s: 46 },
  { id: 'violet', name: 'Dusk Violet', h: 266, s: 36 }
];

const SHADE_STEPS = [84, 70, 55, 40, 25];

function buildEarthShadeMatrix() {
  // Returns rows[0..4], each row has 10 shades from light tint -> deep ink
  return SHADE_STEPS.map((l, rowIdx) =>
    EARTH_COLUMNS.map((col) => {
      // Gently tame saturation on very light tints and very dark shades for editorial paper harmony
      const satAdj =
        col.id === 'neutral'
          ? rowIdx === 0 ? 22 : rowIdx === 4 ? 10 : 12
          : rowIdx === 0 ? Math.max(24, col.s - 10) : rowIdx === 4 ? Math.max(18, col.s - 12) : col.s;
      const lightAdj = col.id === 'neutral' ? [92, 76, 56, 36, 16][rowIdx] : l;
      return {
        hex: hslToHex(col.h, satAdj, lightAdj),
        name: `${col.name} ${['Tint', 'Soft', 'Mid', 'Rich', 'Deep'][rowIdx]}`
      };
    })
  );
}

const EARTH_SHADE_MATRIX = Object.freeze(buildEarthShadeMatrix());

const HIGHLIGHT_PENS = Object.freeze(
  EARTH_COLUMNS.slice(1, 9).map((col) => ({
    id: col.id,
    name: col.name,
    hex: hslToHex(col.h, col.s, 56)
  }))
);

const HIGHLIGHT_STYLES = [
  { id: 'marker', label: 'Marker' },
  { id: 'pill', label: 'Pill' },
  { id: 'sweep', label: 'Sweep' },
  { id: 'tint', label: 'Tint' },
  { id: 'glow', label: 'Glow' }
];

function stripHighlightMarkup(text) {
  let out = String(text ?? '');
  out = out.replace(/<mark\b[^>]*>([\s\S]*?)<\/mark>/gi, '$1');
  out = out.replace(/==([^=\n][\s\S]*?)==/g, '$1');
  out = out.replace(/<span\b[^>]*background[^>]*>([\s\S]*?)<\/span>/gi, '$1');
  return out;
}

function wrapWithHighlight(text, hex) {
  const clean = stripHighlightMarkup(text);
  const color = normalizeHex(hex);
  if (!color) return `==${clean}==`;
  return `<mark class="ots-hl" style="--ots-hl:${color}">${clean}</mark>`;
}

function stripTextColorMarkup(text) {
  let out = String(text ?? '');
  out = out.replace(/<span\b[^>]*\bcolor\s*:[^>]*>([\s\S]*?)<\/span>/gi, '$1');
  out = out.replace(/<font\b[^>]*\bcolor\s*=[^>]*>([\s\S]*?)<\/font>/gi, '$1');
  return out;
}

function wrapWithTextColor(text, hex) {
  const clean = stripTextColorMarkup(text);
  const color = normalizeHex(hex);
  if (!color) return clean;
  return `<span style="color:${color}">${clean}</span>`;
}

function buildHighlighterCss(state) {
  if (!state.enableHighlighterStudio) return '';

  const style = state.highlighterStyle || 'marker';
  const defaultColor = normalizeHex(state.highlighterDefaultColor) || '#f0b429';
  const intensity = Math.round(clamp(state.highlighterIntensity ?? 36, 14, 85));
  const strong = Math.min(92, intensity + 14);
  const borderPct = Math.min(85, intensity + 22);

  const target = '.markdown-rendered mark, .cm-s-obsidian span.cm-highlight, mark.ots-hl';

  let bodyRules = '';
  if (style === 'marker') {
    bodyRules = `  background: linear-gradient(104deg, transparent 0.6%, color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${intensity}%, transparent) 2.6%, color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${strong}%, transparent) 97.4%, transparent 99.4%) !important;
  border-radius: 0.42em 0.18em 0.38em 0.16em !important;
  padding: 0.04em 0.30em !important;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  color: inherit !important;`;
  } else if (style === 'pill') {
    bodyRules = `  background: color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${intensity}%, transparent) !important;
  border: 1px solid color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${borderPct}%, transparent) !important;
  border-radius: 5px !important;
  padding: 0.04em 0.36em !important;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  color: inherit !important;`;
  } else if (style === 'sweep') {
    bodyRules = `  background: linear-gradient(to top, color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${Math.min(90, intensity + 24)}%, transparent) 34%, transparent 34%) !important;
  border-radius: 2px !important;
  padding: 0 0.14em !important;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  color: inherit !important;`;
  } else if (style === 'tint') {
    bodyRules = `  background: color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${Math.max(14, intensity - 8)}%, transparent) !important;
  border-bottom: 2px solid color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${Math.min(95, intensity + 36)}%, transparent) !important;
  border-radius: 3px 3px 0 0 !important;
  padding: 0.03em 0.24em !important;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  color: inherit !important;`;
  } else if (style === 'glow') {
    bodyRules = `  background: color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${intensity}%, transparent) !important;
  box-shadow: 0 0 12px color-mix(in srgb, var(--ots-hl, ${defaultColor}) ${Math.min(60, intensity)}%, transparent) !important;
  border-radius: 5px !important;
  padding: 0.05em 0.34em !important;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  color: inherit !important;`;
  }

  return `body.theme-dark.theme-dark, body.theme-light.theme-light, html body {
  --text-highlight-bg: color-mix(in srgb, ${defaultColor} ${intensity}%, transparent);
  --text-highlight-bg-active: color-mix(in srgb, ${defaultColor} ${strong}%, transparent);
}
${target} {
${bodyRules}
}`;
}

function applyHighlightToEditor(app, hex, { clear = false, nativeMark = false } = {}) {
  const view = app && app.workspace && app.workspace.activeEditor ? app.workspace.activeEditor : null;
  const editor = view && view.editor ? view.editor : null;
  if (!editor) return false;

  const sel = editor.getSelection();
  if (sel) {
    const replacement = clear
      ? stripHighlightMarkup(sel)
      : nativeMark
        ? `==${stripHighlightMarkup(sel)}==`
        : wrapWithHighlight(sel, hex);
    editor.replaceSelection(replacement);
    return true;
  }

  const cursor = editor.getCursor();
  const line = editor.getLine(cursor.line) || '';
  if (clear) {
    const stripped = stripHighlightMarkup(line);
    if (stripped !== line) {
      editor.setLine(cursor.line, stripped);
      return true;
    }
    return false;
  }

  let start = cursor.ch;
  let end = cursor.ch;
  while (start > 0 && /[\w'-]/.test(line[start - 1])) start -= 1;
  while (end < line.length && /[\w'-]/.test(line[end])) end += 1;

  if (end > start) {
    const word = line.slice(start, end);
    const wrapped = nativeMark ? `==${word}==` : wrapWithHighlight(word, hex);
    editor.replaceRange(wrapped, { line: cursor.line, ch: start }, { line: cursor.line, ch: end });
  } else {
    const tag = nativeMark ? '====' : `<mark class="ots-hl" style="--ots-hl:${normalizeHex(hex) || '#f0b429'}"></mark>`;
    editor.replaceSelection(tag);
    const innerOffset = nativeMark ? 2 : tag.indexOf('</mark>');
    editor.setCursor({ line: cursor.line, ch: cursor.ch + innerOffset });
  }
  return true;
}

function applyTextColorToEditor(app, hex, { clear = false } = {}) {
  const view = app && app.workspace && app.workspace.activeEditor ? app.workspace.activeEditor : null;
  const editor = view && view.editor ? view.editor : null;
  if (!editor) return false;

  const sel = editor.getSelection();
  if (sel) {
    editor.replaceSelection(clear ? stripTextColorMarkup(sel) : wrapWithTextColor(sel, hex));
    return true;
  }

  const cursor = editor.getCursor();
  const line = editor.getLine(cursor.line) || '';
  if (clear) {
    const stripped = stripTextColorMarkup(line);
    if (stripped !== line) {
      editor.setLine(cursor.line, stripped);
      return true;
    }
    return false;
  }

  let start = cursor.ch;
  let end = cursor.ch;
  while (start > 0 && /[\w'-]/.test(line[start - 1])) start -= 1;
  while (end < line.length && /[\w'-]/.test(line[end])) end += 1;

  if (end > start) {
    const word = line.slice(start, end);
    editor.replaceRange(wrapWithTextColor(word, hex), { line: cursor.line, ch: start }, { line: cursor.line, ch: end });
  } else {
    const tag = `<span style="color:${normalizeHex(hex) || '#bd4d28'}"></span>`;
    editor.replaceSelection(tag);
    editor.setCursor({ line: cursor.line, ch: cursor.ch + tag.indexOf('</span>') });
  }
  return true;
}

let activeHlPop = null;
let activeHlCleanup = null;
let activeHlAnchor = null;
let closeHoverTimer = null;

function cancelHoverClose() {
  if (closeHoverTimer) {
    clearTimeout(closeHoverTimer);
    closeHoverTimer = null;
  }
}

function scheduleHoverClose(delay = 180) {
  cancelHoverClose();
  closeHoverTimer = setTimeout(() => {
    closeHoverTimer = null;
    closeHighlighterPopover();
  }, delay);
}

function closeHighlighterPopover() {
  cancelHoverClose();
  if (activeHlCleanup) {
    activeHlCleanup();
    activeHlCleanup = null;
  }
  if (activeHlPop && activeHlPop.parentNode) {
    activeHlPop.parentNode.removeChild(activeHlPop);
  }
  activeHlPop = null;
  activeHlAnchor = null;
}

function getActivePopoverAnchor() {
  return activeHlAnchor;
}

function makeEl(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value') node.value = v;
    else node.setAttribute(k, String(v));
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch == null || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
  }
  return node;
}

function mountAnchoredPopover(doc, anchorEl, pop, popW = 248, { hoverTrigger = false } = {}) {
  cancelHoverClose();
  doc.body.appendChild(pop);
  const rect = anchorEl.getBoundingClientRect();
  const win = doc.defaultView || window;
  const popH = Math.min(340, pop.offsetHeight || 220);
  const left = Math.max(10, Math.min(win.innerWidth - popW - 10, rect.left + rect.width / 2 - popW / 2));
  const top = rect.bottom + popH + 12 <= win.innerHeight ? rect.bottom + 6 : Math.max(10, rect.top - popH - 6);
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;

  const onEnterPop = () => cancelHoverClose();
  const onLeavePop = () => {
    if (hoverTrigger) scheduleHoverClose(180);
  };
  pop.addEventListener('pointerenter', onEnterPop);
  pop.addEventListener('pointerleave', onLeavePop);

  const onOutside = (e) => {
    if (!pop.contains(e.target) && !anchorEl.contains(e.target)) closeHighlighterPopover();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closeHighlighterPopover();
  };
  setTimeout(() => {
    doc.addEventListener('pointerdown', onOutside);
    doc.addEventListener('keydown', onKey);
  }, 0);

  activeHlPop = pop;
  activeHlAnchor = anchorEl;
  activeHlCleanup = () => {
    pop.removeEventListener('pointerenter', onEnterPop);
    pop.removeEventListener('pointerleave', onLeavePop);
    doc.removeEventListener('pointerdown', onOutside);
    doc.removeEventListener('keydown', onKey);
  };
}

function buildShadeMatrixEl(doc, activeHex, onPick) {
  const flat = EARTH_SHADE_MATRIX.flat();
  return makeEl(
    doc,
    'div',
    { className: 'ots-earth-matrix' },
    flat.map((cell) =>
      makeEl(doc, 'button', {
        type: 'button',
        className: `ots-matrix-dot${activeHex === cell.hex ? ' is-active' : ''}`,
        style: { background: cell.hex },
        title: `${cell.name} (${cell.hex.toUpperCase()})`,
        'aria-label': cell.name,
        onClick: () => onPick(cell.hex)
      })
    )
  );
}

function buildRecentsStrip(doc, state, onPick) {
  const merged = [];
  for (const hex of [...(state.recentColors || []), ...(state.colorLibrary || [])]) {
    if (!merged.includes(hex)) merged.push(hex);
    if (merged.length >= 10) break;
  }
  if (!merged.length) return null;
  return makeEl(
    doc,
    'div',
    { className: 'ots-earth-recents' },
    merged.map((hex) =>
      makeEl(doc, 'button', {
        type: 'button',
        className: 'ots-matrix-dot',
        style: { background: hex },
        title: hex.toUpperCase(),
        'aria-label': hex,
        onClick: () => onPick(hex)
      })
    )
  );
}

function syncToolbarColorIcons(doc, { textColor, highlightColor, app } = {}) {
  if (!doc || !doc.querySelectorAll) return;
  const bars = doc.querySelectorAll('#editingToolbarModalBar');
  if (textColor) {
    for (const bar of bars) {
      if (bar.style && bar.style.setProperty) bar.style.setProperty('--ots-live-text-color', textColor);
    }
    for (const el of doc.querySelectorAll('#editingToolbarModalBar #change-font-color-icon')) {
      if (el.style && el.style.setProperty) el.style.setProperty('fill', textColor, 'important');
      if (el.setAttribute) el.setAttribute('fill', textColor);
    }
  }
  if (highlightColor) {
    for (const bar of bars) {
      if (bar.style && bar.style.setProperty) bar.style.setProperty('--ots-live-hl-color', highlightColor);
    }
    for (const el of doc.querySelectorAll('#editingToolbarModalBar #change-background-color-icon')) {
      if (el.style && el.style.setProperty) el.style.setProperty('fill', highlightColor, 'important');
      if (el.setAttribute) el.setAttribute('fill', highlightColor);
    }
  }
  const etSettings = app?.plugins?.plugins?.['editing-toolbar']?.settings;
  if (etSettings) {
    if (textColor) etSettings.cMenuFontColor = textColor;
    if (highlightColor) etSettings.cMenuBackgroundColor = highlightColor;
  }
}

// Pure visual Earth Rainbow Shade Matrix — zero text clutter
function openHighlighterPopover(doc, anchorEl, { app, getState, patchState, hoverTrigger = false }) {
  closeHighlighterPopover();
  const state = getState();

  const pop = makeEl(doc, 'div', {
    className: 'ots-color-pop ots-matrix-pop',
    role: 'dialog',
    'aria-label': 'Highlighter'
  });

  const applyPen = (hex, opts = {}) => {
    const clean = normalizeHex(hex);
    if (clean) {
      const s = getState();
      const nextRecents = [clean, ...(s.recentColors || []).filter((c) => c !== clean)].slice(0, 12);
      patchState(
        {
          customizationEnabled: true,
          enableHighlighterStudio: true,
          highlighterDefaultColor: clean,
          recentColors: nextRecents
        },
        { rerender: false }
      );
      syncToolbarColorIcons(doc, { highlightColor: clean, app });
    }
    applyHighlightToEditor(app, clean, opts);
    closeHighlighterPopover();
  };

  const nativeInput = makeEl(doc, 'input', {
    type: 'color',
    className: 'ots-cp-native-hidden',
    value: normalizeHex(state.highlighterDefaultColor) || '#f0b429'
  });
  nativeInput.addEventListener('input', () => {
    const clean = normalizeHex(nativeInput.value);
    if (clean) syncToolbarColorIcons(doc, { highlightColor: clean, app });
  });
  nativeInput.addEventListener('change', () => applyPen(nativeInput.value));

  pop.appendChild(buildShadeMatrixEl(doc, state.highlighterDefaultColor, (hex) => applyPen(hex)));

  const recentsStrip = buildRecentsStrip(doc, state, (hex) => applyPen(hex));
  if (recentsStrip) {
    pop.appendChild(makeEl(doc, 'div', { className: 'ots-pop-divider' }));
    pop.appendChild(recentsStrip);
  }

  // Visual style chips (mini visual preview bars — no words)
  const styleChips = makeEl(
    doc,
    'div',
    { className: 'ots-hl-style-chips' },
    HIGHLIGHT_STYLES.map((st) =>
      makeEl(
        doc,
        'button',
        {
          type: 'button',
          className: `ots-hl-style-chip is-style-${st.id}${(state.highlighterStyle || 'marker') === st.id ? ' is-active' : ''}`,
          title: `${st.label} highlight style`,
          'aria-label': `${st.label} style`,
          onClick: (ev) => {
            patchState({ customizationEnabled: true, enableHighlighterStudio: true, highlighterStyle: st.id }, { rerender: false });
            for (const b of styleChips.querySelectorAll('button')) b.classList.remove('is-active');
            ev.currentTarget?.classList.add('is-active');
          }
        },
        [makeEl(doc, 'span', { className: 'ots-hl-chip-sample', text: 'Aa' })]
      )
    )
  );

  const intensitySlider = makeEl(doc, 'input', {
    type: 'range',
    className: 'ots-range ots-hl-mini-range',
    min: 14,
    max: 85,
    step: 2,
    value: state.highlighterIntensity ?? 36,
    title: 'Highlight ink intensity'
  });
  intensitySlider.addEventListener('input', () => {
    patchState(
      { customizationEnabled: true, enableHighlighterStudio: true, highlighterIntensity: Number(intensitySlider.value) },
      { rerender: false }
    );
  });

  const actionRow = makeEl(doc, 'div', { className: 'ots-pop-actions' }, [
    intensitySlider,
    nativeInput,
    makeEl(doc, 'button', {
      type: 'button',
      className: 'ots-btn ots-btn-ghost ots-btn-xs',
      text: '==',
      title: 'Pure Markdown ==highlight==',
      onClick: () => applyPen('', { nativeMark: true })
    }),
    makeEl(
      doc,
      'button',
      {
        type: 'button',
        className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
        title: 'Custom color wheel',
        onClick: () => nativeInput.click()
      },
      [createSvgIcon(doc, 'palette', 13)]
    ),
    makeEl(
      doc,
      'button',
      {
        type: 'button',
        className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
        title: 'Clear highlight',
        onClick: () => applyPen('', { clear: true })
      },
      [createSvgIcon(doc, 'eraser', 13)]
    )
  ]);

  pop.appendChild(makeEl(doc, 'div', { className: 'ots-pop-divider' }));
  pop.appendChild(styleChips);
  pop.appendChild(actionRow);

  mountAnchoredPopover(doc, anchorEl, pop, 248, { hoverTrigger });
}

function openTextColorPopover(doc, anchorEl, { app, getState, patchState, hoverTrigger = false }) {
  closeHighlighterPopover();
  const state = getState();

  const pop = makeEl(doc, 'div', {
    className: 'ots-color-pop ots-matrix-pop',
    role: 'dialog',
    'aria-label': 'Text Color'
  });

  const applyInk = (hex, opts = {}) => {
    const clean = normalizeHex(hex);
    if (clean) {
      const s = getState();
      const nextRecents = [clean, ...(s.recentColors || []).filter((c) => c !== clean)].slice(0, 12);
      patchState({ lastTextColor: clean, recentColors: nextRecents }, { rerender: false });
      syncToolbarColorIcons(doc, { textColor: clean, app });
    }
    applyTextColorToEditor(app, clean, opts);
    closeHighlighterPopover();
  };

  const nativeInput = makeEl(doc, 'input', {
    type: 'color',
    className: 'ots-cp-native-hidden',
    value: normalizeHex(state.lastTextColor) || '#bd4d28'
  });
  nativeInput.addEventListener('input', () => {
    const clean = normalizeHex(nativeInput.value);
    if (clean) syncToolbarColorIcons(doc, { textColor: clean, app });
  });
  nativeInput.addEventListener('change', () => applyInk(nativeInput.value));

  pop.appendChild(buildShadeMatrixEl(doc, state.lastTextColor || '', (hex) => applyInk(hex)));

  const recentsStrip = buildRecentsStrip(doc, state, (hex) => applyInk(hex));
  if (recentsStrip) {
    pop.appendChild(makeEl(doc, 'div', { className: 'ots-pop-divider' }));
    pop.appendChild(recentsStrip);
  }

  pop.appendChild(makeEl(doc, 'div', { className: 'ots-pop-divider' }));
  pop.appendChild(
    makeEl(doc, 'div', { className: 'ots-pop-actions ots-pop-actions-end' }, [
      nativeInput,
      makeEl(
        doc,
        'button',
        {
          type: 'button',
          className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
          title: 'Custom color wheel',
          onClick: () => nativeInput.click()
        },
        [createSvgIcon(doc, 'palette', 13)]
      ),
      makeEl(
        doc,
        'button',
        {
          type: 'button',
          className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
          title: 'Clear text color',
          onClick: () => applyInk('', { clear: true })
        },
        [createSvgIcon(doc, 'eraser', 13)]
      )
    ])
  );

  mountAnchoredPopover(doc, anchorEl, pop, 248, { hoverTrigger });
}

module.exports = {
  EARTH_COLUMNS,
  EARTH_SHADE_MATRIX,
  HIGHLIGHT_PENS,
  HIGHLIGHT_STYLES,
  stripHighlightMarkup,
  wrapWithHighlight,
  stripTextColorMarkup,
  wrapWithTextColor,
  buildHighlighterCss,
  applyHighlightToEditor,
  applyTextColorToEditor,
  openHighlighterPopover,
  openTextColorPopover,
  closeHighlighterPopover,
  syncToolbarColorIcons,
  cancelHoverClose,
  scheduleHoverClose,
  getActivePopoverAnchor
};

};

__otsModules["smart-embeds.js"] = function(require, module, exports) {
'use strict';

const { clamp } = require('./color.js');
const { createSvgIcon } = require('./icons.js');

function parseSafeHttpUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().replace(/^<|>$/g, '');
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname) return null;
    return parsed;
  } catch {
    return null;
  }
}

function cleanDomain(hostname) {
  return String(hostname || '').replace(/^www\./i, '');
}

// Smart URL resolver: maps inline web links to clean embed players or live framed views
function resolveSmartEmbed(rawUrl) {
  const u = parseSafeHttpUrl(rawUrl);
  if (!u) return null;

  const href = u.toString();
  const host = cleanDomain(u.hostname).toLowerCase();
  const path = u.pathname || '/';

  // Direct image media
  if (/\.(png|jpe?g|webp|gif|avif|svg)$/i.test(path)) {
    return {
      url: href,
      embedUrl: href,
      kind: 'image',
      provider: 'Image',
      domain: host,
      aspectRatio: 16 / 10,
      preferIframe: true
    };
  }

  // Direct video media
  if (/\.(mp4|webm|mov|m4v|ogg)$/i.test(path)) {
    return {
      url: href,
      embedUrl: href,
      kind: 'video',
      provider: 'Video',
      domain: host,
      aspectRatio: 16 / 9,
      preferIframe: true
    };
  }

  // Direct PDF
  if (/\.pdf$/i.test(path)) {
    return {
      url: href,
      embedUrl: href,
      kind: 'iframe',
      provider: 'PDF',
      domain: host,
      aspectRatio: 4 / 3,
      preferIframe: true
    };
  }

  // YouTube (watch, youtu.be, shorts, embed)
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    let vid = '';
    if (host === 'youtu.be') {
      vid = path.split('/').filter(Boolean)[0] || '';
    } else if (path.startsWith('/shorts/')) {
      vid = path.split('/')[2] || '';
    } else if (path.startsWith('/embed/')) {
      vid = path.split('/')[2] || '';
    } else if (path === '/watch') {
      vid = u.searchParams.get('v') || '';
    }
    if (/^[a-zA-Z0-9_-]{6,20}$/.test(vid)) {
      const start = u.searchParams.get('t') || u.searchParams.get('start') || '';
      const startSec = parseInt(String(start).replace(/[^0-9]/g, ''), 10);
      const q = Number.isFinite(startSec) && startSec > 0 ? `?rel=0&start=${startSec}` : '?rel=0';
      return {
        url: href,
        embedUrl: `https://www.youtube-nocookie.com/embed/${vid}${q}`,
        kind: 'embed',
        provider: 'YouTube',
        domain: 'youtube.com',
        aspectRatio: path.startsWith('/shorts/') ? 9 / 14 : 16 / 9,
        preferIframe: true
      };
    }
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const m = path.match(/(?:\/video)?\/(\d{5,15})/);
    if (m) {
      return {
        url: href,
        embedUrl: `https://player.vimeo.com/video/${m[1]}`,
        kind: 'embed',
        provider: 'Vimeo',
        domain: 'vimeo.com',
        aspectRatio: 16 / 9,
        preferIframe: true
      };
    }
  }

  // Loom
  if (host === 'loom.com') {
    const m = path.match(/^\/(?:share|embed)\/([a-zA-Z0-9]{16,40})/);
    if (m) {
      return {
        url: href,
        embedUrl: `https://www.loom.com/embed/${m[1]}`,
        kind: 'embed',
        provider: 'Loom',
        domain: 'loom.com',
        aspectRatio: 16 / 9,
        preferIframe: true
      };
    }
  }

  // Figma
  if (host === 'figma.com' && /^\/(file|design|proto|board|deck|slides)\//.test(path)) {
    return {
      url: href,
      embedUrl: `https://www.figma.com/embed?embed_host=obsidian&url=${encodeURIComponent(href)}`,
      kind: 'embed',
      provider: 'Figma',
      domain: 'figma.com',
      aspectRatio: 16 / 10,
      preferIframe: true
    };
  }

  // Spotify
  if (host === 'open.spotify.com') {
    const m = path.match(/^\/(?:embed\/)?(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/);
    if (m) {
      return {
        url: href,
        embedUrl: `https://open.spotify.com/embed/${m[1]}/${m[2]}`,
        kind: 'embed',
        provider: 'Spotify',
        domain: 'spotify.com',
        fixedHeight: m[1] === 'track' || m[1] === 'episode' ? 152 : 352,
        preferIframe: true
      };
    }
  }

  // CodePen
  if (host === 'codepen.io') {
    const m = path.match(/^\/([^/]+)\/(?:pen|full|details|embed)\/([a-zA-Z0-9]+)/);
    if (m) {
      return {
        url: href,
        embedUrl: `https://codepen.io/${m[1]}/embed/${m[2]}?default-tab=result`,
        kind: 'embed',
        provider: 'CodePen',
        domain: 'codepen.io',
        aspectRatio: 16 / 10,
        preferIframe: true
      };
    }
  }

  // Google Docs / Sheets / Slides / Drive
  if (host === 'docs.google.com') {
    const m = path.match(/^\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/);
    if (m) {
      return {
        url: href,
        embedUrl: `https://docs.google.com/${m[1]}/d/${m[2]}/preview`,
        kind: 'embed',
        provider: m[1] === 'spreadsheets' ? 'Sheets' : m[1] === 'presentation' ? 'Slides' : 'Docs',
        domain: 'docs.google.com',
        aspectRatio: 4 / 3,
        preferIframe: true
      };
    }
  }

  if (host === 'drive.google.com') {
    const m = path.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m) {
      return {
        url: href,
        embedUrl: `https://drive.google.com/file/d/${m[1]}/preview`,
        kind: 'embed',
        provider: 'Drive',
        domain: 'drive.google.com',
        aspectRatio: 4 / 3,
        preferIframe: true
      };
    }
  }

  // General webpage — live smart embed frame (Electron webview on desktop, sandboxed iframe on mobile)
  return {
    url: href,
    embedUrl: href,
    kind: 'web',
    provider: host,
    domain: host,
    aspectRatio: null,
    preferIframe: false
  };
}

// Pure extractor: finds the inline Markdown link [label](url), <url>, or bare URL under a character offset
function extractUrlAtOffset(lineText, ch = 0) {
  const line = String(lineText ?? '');
  const pos = Math.max(0, Math.min(line.length, Number(ch) || 0));

  // 1. Markdown links [label](https://...) allowing balanced parentheses in URLs (e.g., Wikipedia)
  const mdLinkRe = /\[([^\]]+)\]\((https?:\/\/(?:[^\s()]+|\([^\s()]*\))+)\)/gi;
  let m;
  while ((m = mdLinkRe.exec(line)) !== null) {
    if (pos >= m.index && pos <= m.index + m[0].length) {
      const safe = parseSafeHttpUrl(m[2]);
      if (safe) return { url: safe.toString(), label: m[1].trim() };
    }
  }

  // 2. Angle-bracket autolinks <https://...>
  const angleRe = /<(https?:\/\/[^>\s]+)>/gi;
  while ((m = angleRe.exec(line)) !== null) {
    if (pos >= m.index && pos <= m.index + m[0].length) {
      const safe = parseSafeHttpUrl(m[1]);
      if (safe) return { url: safe.toString(), label: '' };
    }
  }

  // 3. Bare inline URLs
  const bareRe = /https?:\/\/[^\s<>()]+(?:\([^\s<>()]*\)[^\s<>()]*)?/gi;
  while ((m = bareRe.exec(line)) !== null) {
    const raw = m[0].replace(/[.,;:!?'"\]]+$/, '');
    if (pos >= m.index && pos <= m.index + raw.length) {
      const safe = parseSafeHttpUrl(raw);
      if (safe) return { url: safe.toString(), label: '' };
    }
  }

  return null;
}

function buildSmartEmbedCss(state) {
  if (!state.enableSmartLinkEmbeds) return '';
  const style = state.smartEmbedInlineStyle || 'inherit';
  const rules = [];

  if (style === 'editorial') {
    rules.push(
      `body .markdown-rendered a.external-link,
body .markdown-source-view.mod-cm6 .cm-link .cm-underline,
body .markdown-source-view.mod-cm6 .cm-url .cm-underline {
  text-decoration: underline !important;
  text-decoration-thickness: 1px !important;
  text-underline-offset: 3px !important;
  text-decoration-color: color-mix(in srgb, var(--link-external-color, var(--interactive-accent)) 42%, transparent) !important;
  border-radius: 4px;
  padding: 0.04em 0.18em;
  margin: 0 -0.06em;
  transition: background 120ms ease, text-decoration-color 120ms ease;
}
body .markdown-rendered a.external-link:hover,
body .markdown-source-view.mod-cm6 .cm-link:hover .cm-underline,
body .markdown-source-view.mod-cm6 .cm-url:hover .cm-underline {
  background: color-mix(in srgb, var(--link-external-color, var(--interactive-accent)) 11%, transparent);
  text-decoration-color: var(--link-external-color, var(--interactive-accent)) !important;
}`
    );
  } else if (style === 'pill') {
    rules.push(
      `body .markdown-rendered a.external-link,
body .markdown-source-view.mod-cm6 .cm-link .cm-underline,
body .markdown-source-view.mod-cm6 .cm-url .cm-underline {
  display: inline;
  text-decoration: none !important;
  background: color-mix(in srgb, var(--link-external-color, var(--interactive-accent)) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--link-external-color, var(--interactive-accent)) 24%, transparent);
  border-radius: 6px;
  padding: 0.04em 0.42em;
  transition: background 120ms ease, border-color 120ms ease;
}
body .markdown-rendered a.external-link:hover,
body .markdown-source-view.mod-cm6 .cm-link:hover .cm-underline,
body .markdown-source-view.mod-cm6 .cm-url:hover .cm-underline {
  background: color-mix(in srgb, var(--link-external-color, var(--interactive-accent)) 18%, transparent);
  border-color: color-mix(in srgb, var(--link-external-color, var(--interactive-accent)) 45%, transparent);
}`
    );
  }

  return rules.join('\n\n');
}

function isElectronDesktop() {
  try {
    const obsidian = require('obsidian');
    if (obsidian && obsidian.Platform && typeof obsidian.Platform.isDesktopApp === 'boolean') {
      return obsidian.Platform.isDesktopApp;
    }
  } catch {
    // Running in unit tests outside Obsidian
  }
  return Boolean(typeof process !== 'undefined' && process.versions && process.versions.electron);
}

function makeEl(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, String(v));
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch == null || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
  }
  return node;
}

function findInlineLinkTarget(target, app) {
  if (!target || !target.closest) return null;
  if (target.closest('.ots-embed-pop, .ots-root, #editingToolbarModalBar, .menu, .modal, .mx-lightbox, .mx-card-actions')) {
    return null;
  }

  // Reading View, rendered Markdown, and passive Mosaix RSS/note card external links
  const anchor = target.closest('a.external-link, .markdown-rendered a[href], .cm-content a[href], .mosaix-view a[href]');
  if (anchor) {
    const href = anchor.getAttribute('href') || anchor.getAttribute('data-href') || '';
    const safe = parseSafeHttpUrl(href);
    if (safe) {
      return { el: anchor, url: safe.toString(), label: (anchor.textContent || '').trim() };
    }
  }

  // Live Preview / Source Mode (CodeMirror 6)
  const cmSpan = target.closest('.cm-link, .cm-url, .cm-hmd-external-link');
  if (cmSpan && cmSpan.closest('.cm-content')) {
    const textSafe = parseSafeHttpUrl(cmSpan.textContent || '');
    if (textSafe) {
      return { el: cmSpan, url: textSafe.toString(), label: '' };
    }
    const view = app && app.workspace && app.workspace.activeEditor ? app.workspace.activeEditor : null;
    const cm = view && view.editor && view.editor.cm ? view.editor.cm : null;
    if (cm && typeof cm.posAtDOM === 'function' && cm.state && cm.state.doc) {
      try {
        const pos = cm.posAtDOM(cmSpan);
        const lineObj = cm.state.doc.lineAt(pos);
        const found = extractUrlAtOffset(lineObj.text, pos - lineObj.from);
        if (found) return { el: cmSpan, url: found.url, label: found.label };
      } catch {
        // Ignore transient CM6 DOM mismatch while typing
      }
    }
  }

  return null;
}

function createSmartEmbedController(doc, app, getState) {
  let bound = false;
  let hoverTimer = null;
  let closeTimer = null;
  let activePeek = null; // { pop, anchorEl, url, pinned, cleanup }
  const pinnedPops = new Set();

  function clearHoverTimer() {
    if (hoverTimer) {
      clearTimeout(hoverTimer);
      hoverTimer = null;
    }
  }

  function clearCloseTimer() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function destroyPop(entry) {
    if (!entry) return;
    if (entry.cleanup) entry.cleanup();
    if (entry.pop && entry.pop.parentNode) entry.pop.parentNode.removeChild(entry.pop);
    pinnedPops.delete(entry);
    if (activePeek === entry) activePeek = null;
  }

  function closeUnpinned() {
    clearCloseTimer();
    if (activePeek && !activePeek.pinned) {
      destroyPop(activePeek);
    }
  }

  function scheduleClose(delay = 260) {
    clearCloseTimer();
    closeTimer = setTimeout(() => {
      closeTimer = null;
      closeUnpinned();
    }, delay);
  }

  function openExternalUrl(url) {
    try {
      const win = doc.defaultView || window;
      win.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      // Fallback no-op
    }
  }

  function openEmbed(url, anchorRect, { label = '', pinned = false, anchorEl = null } = {}) {
    const info = resolveSmartEmbed(url);
    if (!info) return null;

    if (!pinned && activePeek && !activePeek.pinned && activePeek.url === info.url) {
      clearCloseTimer();
      return activePeek;
    }

    if (!pinned) closeUnpinned();

    const state = getState();
    const canWebview = isElectronDesktop();
    let useWebview = !info.preferIframe && canWebview && Boolean(state.smartEmbedUseWebview);
    let zoomPct = info.kind === 'web' ? clamp(state.smartEmbedZoom ?? 85, 50, 125) : 100;

    let width = Math.round(clamp(state.smartEmbedWidth ?? 480, 320, 960));
    let height = info.fixedHeight
      ? info.fixedHeight + 36
      : info.aspectRatio
        ? Math.round(clamp(width / info.aspectRatio + 36, 220, 680))
        : Math.round(clamp(state.smartEmbedHeight ?? 340, 220, 760));

    const pop = makeEl(doc, 'div', {
      className: `ots-embed-pop${pinned ? ' is-pinned' : ''}`,
      role: 'dialog',
      'aria-label': `Smart embed: ${info.domain}`,
      style: { width: `${width}px`, height: `${height}px` }
    });

    const entry = { pop, anchorEl, url: info.url, pinned, cleanup: null };

    const stage = makeEl(doc, 'div', { className: 'ots-embed-stage' });
    const loader = makeEl(doc, 'div', { className: 'ots-embed-loader', text: `Loading ${info.domain}…` });
    let frameEl = null;

    const applyFrameZoom = () => {
      if (!frameEl) return;
      const scale = zoomPct / 100;
      if (frameEl.tagName === 'WEBVIEW') {
        if (typeof frameEl.setZoomFactor === 'function') {
          try {
            frameEl.setZoomFactor(scale);
          } catch {
            // Will apply on dom-ready
          }
        }
      } else if (frameEl.tagName === 'IFRAME') {
        if (scale !== 1) {
          frameEl.style.width = `${(100 / scale).toFixed(2)}%`;
          frameEl.style.height = `${(100 / scale).toFixed(2)}%`;
          frameEl.style.transform = `scale(${scale.toFixed(3)})`;
          frameEl.style.transformOrigin = '0 0';
        } else {
          frameEl.style.width = '100%';
          frameEl.style.height = '100%';
          frameEl.style.transform = '';
        }
      }
    };

    const mountContent = () => {
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      stage.appendChild(loader);
      loader.classList.remove('is-hidden');

      if (info.kind === 'image') {
        const img = makeEl(doc, 'img', {
          className: 'ots-embed-media-img',
          src: info.embedUrl,
          alt: label || info.domain
        });
        img.addEventListener('load', () => loader.classList.add('is-hidden'));
        img.addEventListener('error', () => {
          loader.textContent = 'Could not load image preview.';
        });
        frameEl = img;
        stage.appendChild(img);
        return;
      }

      if (info.kind === 'video') {
        const vid = makeEl(doc, 'video', {
          className: 'ots-embed-media-video',
          src: info.embedUrl,
          controls: 'true',
          playsinline: 'true'
        });
        vid.addEventListener('loadeddata', () => loader.classList.add('is-hidden'));
        frameEl = vid;
        stage.appendChild(vid);
        return;
      }

      if (useWebview && canWebview) {
        const wv = doc.createElement('webview');
        wv.className = 'ots-embed-frame';
        wv.setAttribute('src', info.embedUrl);
        wv.setAttribute('partition', 'ots-smart-embed');
        wv.setAttribute('allowpopups', 'true');
        wv.addEventListener('dom-ready', () => {
          loader.classList.add('is-hidden');
          applyFrameZoom();
        });
        wv.addEventListener('did-fail-load', () => {
          loader.textContent = `Could not load ${info.domain} — try Open Externally.`;
        });
        frameEl = wv;
        stage.appendChild(wv);
        return;
      }

      const iframe = makeEl(doc, 'iframe', {
        className: 'ots-embed-frame',
        src: info.embedUrl,
        sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups allow-presentation',
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen',
        referrerpolicy: 'no-referrer',
        loading: 'lazy'
      });
      iframe.addEventListener('load', () => loader.classList.add('is-hidden'));
      frameEl = iframe;
      stage.appendChild(iframe);
      applyFrameZoom();
    };

    // Header bar
    const pinBtn = makeEl(
      doc,
      'button',
      {
        type: 'button',
        className: `ots-embed-btn${pinned ? ' is-active' : ''}`,
        title: pinned ? 'Pinned (drag header to move)' : 'Pin embed on screen',
        onClick: () => {
          entry.pinned = !entry.pinned;
          pop.classList.toggle('is-pinned', entry.pinned);
          pinBtn.classList.toggle('is-active', entry.pinned);
          if (entry.pinned) {
            pinnedPops.add(entry);
            if (activePeek === entry) activePeek = null;
          } else {
            pinnedPops.delete(entry);
            activePeek = entry;
          }
        }
      },
      [createSvgIcon(doc, 'pin', 12)]
    );

    const zoomBtn =
      info.kind === 'web'
        ? makeEl(doc, 'button', {
            type: 'button',
            className: 'ots-embed-btn ots-embed-btn-text',
            text: `${zoomPct}%`,
            title: 'Cycle frame zoom (75% / 85% / 100%)',
            onClick: () => {
              zoomPct = zoomPct < 80 ? 85 : zoomPct < 95 ? 100 : 75;
              zoomBtn.textContent = `${zoomPct}%`;
              applyFrameZoom();
            }
          })
        : null;

    const modeBtn =
      canWebview && info.kind === 'web'
        ? makeEl(doc, 'button', {
            type: 'button',
            className: 'ots-embed-btn ots-embed-btn-text',
            text: useWebview ? 'Web' : 'Frame',
            title: 'Switch between Electron Webview (loads most sites) and sandboxed Iframe',
            onClick: () => {
              useWebview = !useWebview;
              modeBtn.textContent = useWebview ? 'Web' : 'Frame';
              mountContent();
            }
          })
        : null;

    const headerTitle = makeEl(doc, 'div', { className: 'ots-embed-title', title: info.url }, [
      createSvgIcon(doc, info.kind === 'embed' ? 'play' : 'globe', 12),
      makeEl(doc, 'span', { className: 'ots-embed-provider', text: info.provider }),
      label && label.toLowerCase() !== info.domain && !/^https?:\/\//i.test(label)
        ? makeEl(doc, 'span', { className: 'ots-embed-label', text: label })
        : null
    ]);

    const header = makeEl(doc, 'div', { className: 'ots-embed-header' }, [
      headerTitle,
      makeEl(doc, 'div', { className: 'ots-embed-actions' }, [
        zoomBtn,
        modeBtn,
        makeEl(
          doc,
          'button',
          {
            type: 'button',
            className: 'ots-embed-btn',
            title: 'Reload frame',
            onClick: () => mountContent()
          },
          [createSvgIcon(doc, 'refresh', 12)]
        ),
        pinBtn,
        makeEl(
          doc,
          'button',
          {
            type: 'button',
            className: 'ots-embed-btn',
            title: 'Open in browser',
            onClick: () => openExternalUrl(info.url)
          },
          [createSvgIcon(doc, 'external', 12)]
        ),
        makeEl(
          doc,
          'button',
          {
            type: 'button',
            className: 'ots-embed-btn',
            title: 'Close',
            onClick: () => destroyPop(entry)
          },
          [createSvgIcon(doc, 'close', 12)]
        )
      ])
    ]);

    // Drag by header
    header.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || (e.target && e.target.closest && e.target.closest('button'))) return;
      e.preventDefault();
      if (!entry.pinned) {
        entry.pinned = true;
        pop.classList.add('is-pinned');
        pinBtn.classList.add('is-active');
        pinnedPops.add(entry);
        if (activePeek === entry) activePeek = null;
      }
      const rect = pop.getBoundingClientRect();
      const ox = e.clientX - rect.left;
      const oy = e.clientY - rect.top;
      pop.classList.add('is-interacting');
      const onMove = (ev) => {
        const win = doc.defaultView || window;
        const nx = Math.round(clamp(ev.clientX - ox, 8, Math.max(8, win.innerWidth - 100)));
        const ny = Math.round(clamp(ev.clientY - oy, 8, Math.max(8, win.innerHeight - 60)));
        pop.style.left = `${nx}px`;
        pop.style.top = `${ny}px`;
      };
      const onUp = () => {
        pop.classList.remove('is-interacting');
        doc.removeEventListener('pointermove', onMove);
        doc.removeEventListener('pointerup', onUp);
      };
      doc.addEventListener('pointermove', onMove);
      doc.addEventListener('pointerup', onUp);
    });

    // Bottom-right resize handle
    const resizeHandle = makeEl(doc, 'div', {
      className: 'ots-embed-resize',
      title: 'Drag to resize embed'
    });
    resizeHandle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = pop.offsetWidth || width;
      const startH = pop.offsetHeight || height;
      pop.classList.add('is-interacting');
      const onMove = (ev) => {
        const nw = Math.round(clamp(startW + (ev.clientX - startX), 300, 1100));
        const nh = Math.round(clamp(startH + (ev.clientY - startY), 180, 860));
        pop.style.width = `${nw}px`;
        pop.style.height = `${nh}px`;
      };
      const onUp = () => {
        pop.classList.remove('is-interacting');
        doc.removeEventListener('pointermove', onMove);
        doc.removeEventListener('pointerup', onUp);
      };
      doc.addEventListener('pointermove', onMove);
      doc.addEventListener('pointerup', onUp);
    });

    pop.appendChild(header);
    pop.appendChild(stage);
    pop.appendChild(resizeHandle);
    doc.body.appendChild(pop);

    // Smart viewport positioning anchored to the inline link
    const win = doc.defaultView || window;
    const rect = anchorRect || { left: win.innerWidth / 2 - width / 2, top: 80, bottom: 96, width: 0 };
    const left = Math.round(clamp(rect.left + (rect.width || 0) / 2 - width / 2, 12, Math.max(12, win.innerWidth - width - 12)));
    const spaceBelow = win.innerHeight - (rect.bottom || 96) - 16;
    const top =
      spaceBelow >= height || spaceBelow >= (rect.top || 80)
        ? Math.round(clamp((rect.bottom || 96) + 8, 12, Math.max(12, win.innerHeight - height - 12)))
        : Math.round(clamp((rect.top || 80) - height - 8, 12, Math.max(12, win.innerHeight - height - 12)));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;

    const onEnter = () => clearCloseTimer();
    const onLeave = () => {
      if (!entry.pinned) scheduleClose(260);
    };
    const onKey = (e) => {
      if (e.key === 'Escape' && !entry.pinned) destroyPop(entry);
    };
    pop.addEventListener('pointerenter', onEnter);
    pop.addEventListener('pointerleave', onLeave);
    doc.addEventListener('keydown', onKey);

    entry.cleanup = () => {
      pop.removeEventListener('pointerenter', onEnter);
      pop.removeEventListener('pointerleave', onLeave);
      doc.removeEventListener('keydown', onKey);
    };

    if (pinned) pinnedPops.add(entry);
    else activePeek = entry;

    mountContent();
    return entry;
  }

  function onPointerOver(e) {
    const state = getState();
    if (!state.enableSmartLinkEmbeds || state.smartEmbedTrigger === 'off') return;
    if (state.smartEmbedTrigger === 'mod-hover' && !(e.metaKey || e.ctrlKey)) return;

    const found = findInlineLinkTarget(e.target, app);
    if (!found) return;

    clearCloseTimer();
    if (activePeek && !activePeek.pinned && activePeek.url === found.url) return;

    clearHoverTimer();
    const delay = clamp(state.smartEmbedHoverDelay ?? 320, 120, 1200);
    const rect = found.el.getBoundingClientRect();
    hoverTimer = setTimeout(() => {
      hoverTimer = null;
      openEmbed(found.url, rect, { label: found.label, pinned: false, anchorEl: found.el });
    }, delay);
  }

  function onPointerOut(e) {
    const found = findInlineLinkTarget(e.target, app);
    if (!found) return;
    const next = e.relatedTarget;
    if (next && found.el.contains && found.el.contains(next)) return;
    clearHoverTimer();
    if (activePeek && !activePeek.pinned) {
      if (next && activePeek.pop && activePeek.pop.contains(next)) return;
      scheduleClose(260);
    }
  }

  function openForActiveCursor() {
    const view = app && app.workspace && app.workspace.activeEditor ? app.workspace.activeEditor : null;
    const editor = view && view.editor ? view.editor : null;
    if (!editor || typeof editor.getCursor !== 'function') return false;
    const cursor = editor.getCursor();
    const line = editor.getLine(cursor.line) || '';
    const found = extractUrlAtOffset(line, cursor.ch);
    if (!found) return false;
    let rect = null;
    const cm = editor.cm;
    if (cm && typeof cm.coordsAtPos === 'function') {
      try {
        const offset = editor.posToOffset ? editor.posToOffset(cursor) : null;
        if (offset != null) rect = cm.coordsAtPos(offset);
      } catch {
        rect = null;
      }
    }
    return Boolean(openEmbed(found.url, rect, { label: found.label, pinned: true }));
  }

  function start() {
    if (bound || !doc.addEventListener) return;
    bound = true;
    doc.addEventListener('pointerover', onPointerOver, true);
    doc.addEventListener('pointerout', onPointerOut, true);
  }

  function destroy() {
    clearHoverTimer();
    clearCloseTimer();
    if (bound && doc.removeEventListener) {
      bound = false;
      doc.removeEventListener('pointerover', onPointerOver, true);
      doc.removeEventListener('pointerout', onPointerOut, true);
    }
    closeUnpinned();
    for (const entry of Array.from(pinnedPops)) destroyPop(entry);
  }

  return { start, destroy, openEmbed, openForActiveCursor, closeUnpinned };
}

module.exports = {
  parseSafeHttpUrl,
  resolveSmartEmbed,
  extractUrlAtOffset,
  buildSmartEmbedCss,
  createSmartEmbedController
};

};

__otsModules["plugin-packs.js"] = function(require, module, exports) {
'use strict';

const { clamp } = require('./color.js');

// Opt-in Plugin Polish Packs — inspired by the calm two-tone editorial calendar & bento grammar.
// Zero hard dependencies on any third-party plugin, and strictly NEVER touches native or Mosaix calendars.

const PLUGIN_PACK_META = Object.freeze([
  {
    key: 'polishKanban',
    pluginIds: ['obsidian-kanban'],
    label: 'Kanban Boards',
    hint: 'Calm matte bento lanes, two-tone headers with accent count, hairline cards & tidy tags'
  },
  {
    key: 'polishDataview',
    pluginIds: ['dataview', 'obsidian-tasks-plugin'],
    label: 'Dataview & Tasks',
    hint: 'Editorial uppercase table headers, tabular numerals, crisp hairlines & calmer task lists'
  },
  {
    key: 'polishPopovers',
    pluginIds: ['obsidian-hover-editor'],
    alwaysAvailable: true,
    label: 'Page Preview & Hover Popovers',
    hint: 'Unified frosted-glass preview chrome matching Smart Link Embeds & calendar cards'
  },
  {
    key: 'polishOmnisearch',
    pluginIds: ['omnisearch'],
    alwaysAvailable: true,
    label: 'Omnisearch & Quick Switcher',
    hint: 'Frosted Raycast-style command palette with quiet folder paths & soft accent matches'
  },
  {
    key: 'polishMosaix',
    pluginIds: ['mosaix-gallery'],
    label: 'Mosaix Harmony',
    hint: 'Passively syncs Mosaix radius, frosted nav blur & dot-grid tint (keeps Mosaix calendar untouched)'
  },
  {
    key: 'polishLiveSync',
    pluginIds: ['obsidian-livesync'],
    label: 'Hide LiveSync Editor Overlay',
    hint: 'Hides the redundant floating bell, anchor & ↑↓ overlay on notes while keeping the bottom-right pill'
  }
]);

function buildPluginPacksCss(state) {
  const r = Math.round(clamp(state.enableGeometryCustomization ? state.cornerRadius : 12, 4, 22));
  const innerR = Math.max(5, Math.min(10, r - 4));
  const alphaPct = Math.round(clamp(state.toolbarGlassOpacity ?? 72, 24, 96));
  const blurPx = Math.round(14 + (100 - alphaPct) * 0.2);
  const blocks = [];

  // 1. Kanban — echoes the calm matte bento card aesthetic (12px radius, hairline border, two-tone header)
  if (state.polishKanban) {
    blocks.push(
      `/* Plugin Polish: Kanban (Calendar/Bento Editorial Grammar) */
body .kanban-plugin__board {
  padding: 18px 20px;
  gap: 14px;
}
body .kanban-plugin__lane {
  border-radius: ${r}px !important;
  border: 1px solid var(--background-modifier-border) !important;
  background: var(--background-secondary) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}
body .kanban-plugin__lane-header-wrapper {
  padding: 12px 14px 8px !important;
  border-bottom: 1px solid color-mix(in srgb, var(--background-modifier-border) 68%, transparent) !important;
  align-items: baseline !important;
  gap: 8px !important;
}
body .kanban-plugin__lane-title-text {
  font-size: 15px !important;
  font-weight: 550 !important;
  letter-spacing: -0.02em;
  color: var(--text-normal) !important;
}
body .kanban-plugin__lane-title-count {
  font-size: 14px !important;
  font-weight: 700 !important;
  font-variant-numeric: tabular-nums;
  color: var(--interactive-accent) !important;
  background: transparent !important;
  padding: 0 !important;
}
body .kanban-plugin__item {
  border-radius: ${innerR}px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 82%, transparent) !important;
  background: var(--background-primary) !important;
  margin-bottom: 7px !important;
  transition: border-color 120ms ease, background 120ms ease, transform 120ms ease;
}
body .kanban-plugin__item:hover {
  border-color: color-mix(in srgb, var(--interactive-accent) 44%, var(--background-modifier-border)) !important;
}
body .kanban-plugin__item-content-wrapper {
  background: transparent !important;
  padding: 9px 11px !important;
}
body .kanban-plugin__item-title {
  font-size: 13px !important;
  line-height: 1.45 !important;
}
body .kanban-plugin__item-metadata-date-relative,
body .kanban-plugin__item-tags {
  font-size: 10.5px !important;
  font-weight: 600;
  letter-spacing: 0.03em;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted) !important;
}
body .kanban-plugin__item-action-add {
  border-radius: ${innerR}px !important;
  font-size: 11px !important;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-muted) !important;
  background: transparent !important;
  border: 1px dashed color-mix(in srgb, var(--background-modifier-border) 80%, transparent) !important;
}
body .kanban-plugin__item-action-add:hover {
  color: var(--interactive-accent) !important;
  border-color: color-mix(in srgb, var(--interactive-accent) 55%, transparent) !important;
  background: color-mix(in srgb, var(--interactive-accent) 8%, transparent) !important;
}`
    );
  }

  // 2. Dataview & Tasks — uppercase tracked headers, tabular numerals, calm row hover
  if (state.polishDataview) {
    blocks.push(
      `/* Plugin Polish: Dataview Tables & Tasks Lists */
body .markdown-rendered table.dataview.table-view-table {
  width: 100%;
  border-collapse: separate !important;
  border-spacing: 0 !important;
  border-radius: ${Math.min(r, 12)}px;
  border: 1px solid var(--background-modifier-border);
  background: color-mix(in srgb, var(--background-secondary) 45%, var(--background-primary));
  overflow: hidden;
  font-variant-numeric: tabular-nums;
}
body .markdown-rendered table.dataview.table-view-table thead th {
  font-size: 10px !important;
  font-weight: 700 !important;
  letter-spacing: 0.07em !important;
  text-transform: uppercase !important;
  color: var(--text-muted) !important;
  background: color-mix(in srgb, var(--background-secondary) 78%, transparent) !important;
  border: 0 !important;
  border-bottom: 1px solid var(--background-modifier-border) !important;
  padding: 9px 12px !important;
  text-align: left;
}
body .markdown-rendered table.dataview.table-view-table tbody td {
  border: 0 !important;
  border-bottom: 1px solid color-mix(in srgb, var(--background-modifier-border) 55%, transparent) !important;
  padding: 8px 12px !important;
  font-size: 13px;
  vertical-align: middle;
}
body .markdown-rendered table.dataview.table-view-table tbody tr:last-child td {
  border-bottom: 0 !important;
}
body .markdown-rendered table.dataview.table-view-table tbody tr:hover td {
  background: color-mix(in srgb, var(--interactive-accent) 7%, transparent) !important;
}
body .markdown-rendered ul.contains-task-list.plugin-tasks-query-result li.task-list-item {
  padding: 5px 8px;
  border-radius: ${innerR}px;
  transition: background 110ms ease;
}
body .markdown-rendered ul.contains-task-list.plugin-tasks-query-result li.task-list-item:hover {
  background: var(--background-modifier-hover);
}
body .markdown-rendered .task-due,
body .markdown-rendered .task-scheduled,
body .markdown-rendered .task-start,
body .markdown-rendered .task-recurring {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
  margin-left: 4px;
}`
    );
  }

  // 3. Page Preview & Hover Popovers — matches Smart Link Embeds frosted glass
  if (state.polishPopovers) {
    blocks.push(
      `/* Plugin Polish: Page Preview & Hover Popovers */
body .popover.hover-popover {
  border-radius: ${r}px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 82%, transparent) !important;
  background: color-mix(in srgb, var(--background-primary) ${Math.min(92, alphaPct + 12)}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.4) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.4) !important;
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.20), inset 0 1px 0 rgba(255, 255, 255, 0.34) !important;
  overflow: hidden;
}
body .popover.hover-popover .popover-titlebar {
  background: color-mix(in srgb, var(--background-secondary) 58%, transparent) !important;
  border-bottom: 1px solid color-mix(in srgb, var(--background-modifier-border) 65%, transparent) !important;
}`
    );
  }

  // 4. Omnisearch & Core Quick Switcher — Raycast/Spotlight frosted glass palette
  if (state.polishOmnisearch) {
    blocks.push(
      `/* Plugin Polish: Omnisearch & Quick Switcher */
body .prompt,
body .omnisearch-modal {
  border-radius: ${Math.max(r, 12)}px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 82%, transparent) !important;
  background: color-mix(in srgb, var(--background-primary) ${Math.min(90, alphaPct + 10)}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.36) !important;
}
body .prompt-results .suggestion-item,
body .omnisearch-modal .omnisearch-result {
  border-radius: ${innerR}px !important;
  padding: 7px 10px !important;
  transition: background 100ms ease;
}
body .prompt-results .suggestion-item.is-selected,
body .omnisearch-modal .suggestion-item.is-selected {
  background: color-mix(in srgb, var(--interactive-accent) 14%, transparent) !important;
}
body .omnisearch-modal .omnisearch-result__folder-path {
  font-size: 10px !important;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--text-muted) !important;
}
body .omnisearch-modal .omnisearch-highlight,
body .omnisearch-modal .omnisearch-default-highlight {
  background: color-mix(in srgb, var(--interactive-accent) 24%, transparent) !important;
  color: var(--text-normal) !important;
  border-radius: 3px;
  padding: 0 2px;
}`
    );
  }

  // 5. Mosaix Harmony (optional passive CSS bridge — zero coupling, never touches Mosaix calendar!)
  if (state.polishMosaix) {
    const dotTint =
      state.backgroundType === 'dots' && state.dotColor
        ? `color-mix(in srgb, ${state.dotColor} ${Math.round(clamp((state.dotOpacity ?? 0.22) * 100, 6, 40))}%, transparent)`
        : 'color-mix(in srgb, var(--interactive-accent) 12%, transparent)';
    blocks.push(
      `/* Plugin Polish: Mosaix Passive Harmony (calendars untouched) */
body .mosaix-view {
  --mx-radius: ${r}px;
  --mx-dot: ${dotTint};
  --mx-surface-elevated: color-mix(in srgb, var(--background-secondary) ${Math.min(92, alphaPct + 8)}%, transparent);
}
body .mosaix-view .mx-nav {
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
}`
    );
  }

  // 6. LiveSync Floating Editor Overlay Cleanup (keeps bottom-right .syncstatusbar pill intact)
  if (state.polishLiveSync) {
    blocks.push(
      `/* Plugin Polish: Hide redundant LiveSync top-right floating overlay (bottom-right pill stays intact) */
body .livesync-status {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
}`
    );
  }

  return blocks.join('\n\n');
}

module.exports = {
  PLUGIN_PACK_META,
  buildPluginPacksCss
};

};

__otsModules["toolbar-preset.js"] = function(require, module, exports) {
'use strict';

// Official Phosphor Icons Light (MIT License, https://phosphoricons.com)
// Embedded offline — zero network requests, uniform optical light weight, immune to theme stroke distortion.
const ICONS = {
  "undo": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M230,144a62.07,62.07,0,0,1-62,62H80a6,6,0,0,1,0-12h88a50,50,0,0,0,0-100H46.49l37.75,37.76a6,6,0,1,1-8.48,8.48l-48-48a6,6,0,0,1,0-8.48l48-48a6,6,0,0,1,8.48,8.48L46.49,82H168A62.07,62.07,0,0,1,230,144Z\"/></svg>",
  "redo": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M171.76,131.76,209.51,94H88a50,50,0,0,0,0,100h88a6,6,0,0,1,0,12H88A62,62,0,0,1,88,82H209.51L171.76,44.24a6,6,0,0,1,8.48-8.48l48,48a6,6,0,0,1,0,8.48l-48,48a6,6,0,0,1-8.48-8.48Z\"/></svg>",
  "headings": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M206,56V200a6,6,0,0,1-12,0V134H62v66a6,6,0,0,1-12,0V56a6,6,0,0,1,12,0v66H194V56a6,6,0,0,1,12,0Z\"/></svg>",
  "h1": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M230,112v96a6,6,0,0,1-12,0V123.21L203.33,133a6,6,0,0,1-6.66-10l24-16a6,6,0,0,1,9.33,5ZM144,50a6,6,0,0,0-6,6v54H46V56a6,6,0,0,0-12,0V176a6,6,0,0,0,12,0V122h92v54a6,6,0,0,0,12,0V56A6,6,0,0,0,144,50Z\"/></svg>",
  "h2": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M150,56V176a6,6,0,0,1-12,0V122H46v54a6,6,0,0,1-12,0V56a6,6,0,0,1,12,0v54h92V56a6,6,0,0,1,12,0Zm90,146H204L240,154.05A30,30,0,1,0,187.71,126,6,6,0,1,0,199,130a18,18,0,0,1,14.47-11.82,18,18,0,0,1,16.87,28.66L187.2,204.4A6,6,0,0,0,192,214h48a6,6,0,0,0,0-12Z\"/></svg>",
  "h3": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M246,180a34,34,0,0,1-58.29,23.79,6,6,0,0,1,8.58-8.39A22,22,0,1,0,212,158a6,6,0,0,1-4.92-9.44L228.48,118H192a6,6,0,0,1,0-12h48a6,6,0,0,1,4.91,9.44l-22.52,32.18A34.06,34.06,0,0,1,246,180ZM144,50a6,6,0,0,0-6,6v54H46V56a6,6,0,0,0-12,0V176a6,6,0,0,0,12,0V122h92v54a6,6,0,0,0,12,0V56A6,6,0,0,0,144,50Z\"/></svg>",
  "h4": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M150,56V176a6,6,0,0,1-12,0V122H46v54a6,6,0,0,1-12,0V56a6,6,0,0,1,12,0v54h92V56a6,6,0,0,1,12,0ZM254,184a6,6,0,0,1-6,6H238v18a6,6,0,0,1-12,0V190H176a6,6,0,0,1-4.74-9.68l56-72A6,6,0,0,1,238,112v66h10A6,6,0,0,1,254,184Zm-28-54.51L188.27,178H226Z\"/></svg>",
  "h5": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M246,180a34,34,0,0,1-34,34,33.6,33.6,0,0,1-24.29-9.8,6,6,0,0,1,8.58-8.4A21.65,21.65,0,0,0,212,202a22,22,0,0,0,0-44,21.65,21.65,0,0,0-15.71,6.2A6,6,0,0,1,186.08,159l8-48a6,6,0,0,1,5.92-5h40a6,6,0,0,1,0,12H205.08l-5,30A36,36,0,0,1,212,146,34,34,0,0,1,246,180ZM144,50a6,6,0,0,0-6,6v54H46V56a6,6,0,0,0-12,0V176a6,6,0,0,0,12,0V122h92v54a6,6,0,0,0,12,0V56A6,6,0,0,0,144,50Z\"/></svg>",
  "h6": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M212,146a34.5,34.5,0,0,0-5.6.47l18.75-31.39a6,6,0,0,0-10.3-6.16l-32.25,54-.22.41A34,34,0,1,0,212,146Zm0,56a22,22,0,1,1,22-22A22,22,0,0,1,212,202ZM150,56V176a6,6,0,0,1-12,0V122H46v54a6,6,0,0,1-12,0V56a6,6,0,0,1,12,0v54h92V56a6,6,0,0,1,12,0Z\"/></svg>",
  "bold": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M174.69,116.41A42,42,0,0,0,148,42H80a6,6,0,0,0-6,6V200a6,6,0,0,0,6,6h80a46,46,0,0,0,14.69-89.59ZM86,54h62a30,30,0,0,1,0,60H86Zm74,140H86V126h74a34,34,0,0,1,0,68Z\"/></svg>",
  "italic": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M198,56a6,6,0,0,1-6,6H156.32l-44,132H144a6,6,0,0,1,0,12H64a6,6,0,0,1,0-12H99.68l44-132H112a6,6,0,0,1,0-12h80A6,6,0,0,1,198,56Z\"/></svg>",
  "underline": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M198,224a6,6,0,0,1-6,6H64a6,6,0,0,1,0-12H192A6,6,0,0,1,198,224Zm-70-26a62.07,62.07,0,0,0,62-62V56a6,6,0,0,0-12,0v80a50,50,0,0,1-100,0V56a6,6,0,0,0-12,0v80A62.07,62.07,0,0,0,128,198Z\"/></svg>",
  "strike": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M222,128a6,6,0,0,1-6,6H169.45c11.28,6.92,20.55,17.38,20.55,34,0,25.36-27.81,46-62,46s-62-20.64-62-46a6,6,0,0,1,12,0c0,18.75,22.43,34,50,34s50-15.25,50-34c0-18.23-15.46-26.59-40.47-34H40a6,6,0,0,1,0-12H216A6,6,0,0,1,222,128ZM76.33,102a6.2,6.2,0,0,0,1.88-.3A6,6,0,0,0,82,94.13,19.74,19.74,0,0,1,81.11,88c0-19.38,20.16-34,46.89-34,19.58,0,35.56,7.81,42.74,20.89a6,6,0,0,0,10.52-5.78C171.94,52.13,152,42,128,42,94.43,42,69.11,61.77,69.11,88a31.62,31.62,0,0,0,1.52,9.87A6,6,0,0,0,76.33,102Z\"/></svg>",
  "code": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M67.84,92.61,25.37,128l42.47,35.39a6,6,0,1,1-7.68,9.22l-48-40a6,6,0,0,1,0-9.22l48-40a6,6,0,0,1,7.68,9.22Zm176,30.78-48-40a6,6,0,1,0-7.68,9.22L230.63,128l-42.47,35.39a6,6,0,1,0,7.68,9.22l48-40a6,6,0,0,0,0-9.22Zm-81.79-89A6,6,0,0,0,154.36,38l-64,176A6,6,0,0,0,94,221.64a6.15,6.15,0,0,0,2,.36,6,6,0,0,0,5.64-3.95l64-176A6,6,0,0,0,162.05,34.36Z\"/></svg>",
  "highlight": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><g transform=\"translate(10,-10) scale(0.9)\"><path d=\"M252.24,107.76a6,6,0,0,0-8.48,0L193.41,158.1a2,2,0,0,1-2.82,0L105.9,73.41a2,2,0,0,1,0-2.82l50.34-50.35a6,6,0,0,0-8.48-8.48L97.41,62.1A14,14,0,0,0,95.7,79.81L73.41,102.1a14,14,0,0,0,0,19.8l6.1,6.1L19.76,187.76a6,6,0,0,0,2.34,9.93l72,24a6,6,0,0,0,6.14-1.45L136,184.49l6.1,6.1a14,14,0,0,0,19.8,0l22.28-22.29a14,14,0,0,0,17.72-1.71l50.34-50.35A6,6,0,0,0,252.24,107.76ZM94.38,209.14,35.11,189.38,88,136.49,127.51,176Zm59-27a2,2,0,0,1-2.82,0l-10.35-10.34h0l-48-48h0L81.9,113.41a2,2,0,0,1,0-2.82L104,88.49,175.51,160Z\"/></g><rect id=\"change-background-color-icon\" x=\"34\" y=\"214\" width=\"188\" height=\"24\" rx=\"12\" fill=\"var(--ots-last-hl-color, #f0b429)\"/></svg>",
  "fontColor": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M61.45,173.43a6,6,0,0,0,8-2.88L86.63,134h82.74l17.2,36.55A6,6,0,0,0,192,174a5.92,5.92,0,0,0,2.55-.57,6,6,0,0,0,2.88-8l-64-136a6,6,0,0,0-10.86,0l-64,136A6,6,0,0,0,61.45,173.43ZM128,46.09,163.72,122H92.28Z\"/><rect id=\"change-font-color-icon\" x=\"34\" y=\"204\" width=\"188\" height=\"24\" rx=\"12\" fill=\"var(--ots-last-text-color, #bd4d28)\"/></svg>",
  "clearFormat": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M223.57,81.81,182.19,40.43a22,22,0,0,0-31.12,0L32.43,159.07a22,22,0,0,0,0,31.11L62.5,220.24A6,6,0,0,0,66.74,222H216a6,6,0,0,0,0-12H126.49l97.08-97.08A22,22,0,0,0,223.57,81.81ZM109.51,210H69.22l-28.3-28.3a10,10,0,0,1,0-14.15L96,112.48,151.52,168ZM215.08,104.44,160,159.51,104.48,104l55.08-55.07a10,10,0,0,1,14.14,0l41.38,41.37A10,10,0,0,1,215.08,104.44Z\"/></svg>",
  "bulletList": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M82,64a6,6,0,0,1,6-6H216a6,6,0,0,1,0,12H88A6,6,0,0,1,82,64Zm134,58H88a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12Zm0,64H88a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12ZM44,54A10,10,0,1,0,54,64,10,10,0,0,0,44,54Zm0,128a10,10,0,1,0,10,10A10,10,0,0,0,44,182Zm0-64a10,10,0,1,0,10,10A10,10,0,0,0,44,118Z\"/></svg>",
  "orderedList": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M222,128a6,6,0,0,1-6,6H104a6,6,0,0,1,0-12H216A6,6,0,0,1,222,128ZM104,70H216a6,6,0,0,0,0-12H104a6,6,0,0,0,0,12ZM216,186H104a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12ZM42.68,53.37,50,49.71V104a6,6,0,0,0,12,0V40a6,6,0,0,0-8.68-5.37l-16,8a6,6,0,0,0,5.36,10.74ZM72,202H52l21.48-28.74A21.5,21.5,0,0,0,77.79,157,21.75,21.75,0,0,0,69,142.38a22.86,22.86,0,0,0-31.35,4.31,22.18,22.18,0,0,0-3.28,5.92,6,6,0,0,0,11.28,4.11,9.87,9.87,0,0,1,1.48-2.67,10.78,10.78,0,0,1,14.78-2,9.89,9.89,0,0,1,4,6.61,9.64,9.64,0,0,1-2,7.28l-.06.09L35.2,204.41A6,6,0,0,0,40,214H72a6,6,0,0,0,0-12Z\"/></svg>",
  "checklist": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M172.24,99.76a6,6,0,0,1,0,8.48l-56,56a6,6,0,0,1-8.48,0l-24-24a6,6,0,0,1,8.48-8.48L112,151.51l51.76-51.75A6,6,0,0,1,172.24,99.76ZM222,48V208a14,14,0,0,1-14,14H48a14,14,0,0,1-14-14V48A14,14,0,0,1,48,34H208A14,14,0,0,1,222,48Zm-12,0a2,2,0,0,0-2-2H48a2,2,0,0,0-2,2V208a2,2,0,0,0,2,2H208a2,2,0,0,0,2-2Z\"/></svg>",
  "align": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M34,64a6,6,0,0,1,6-6H216a6,6,0,0,1,0,12H40A6,6,0,0,1,34,64Zm6,46H168a6,6,0,0,0,0-12H40a6,6,0,0,0,0,12Zm176,28H40a6,6,0,0,0,0,12H216a6,6,0,0,0,0-12Zm-48,40H40a6,6,0,0,0,0,12H168a6,6,0,0,0,0-12Z\"/></svg>",
  "quote": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M100,58H40A14,14,0,0,0,26,72v64a14,14,0,0,0,14,14h62v10a34,34,0,0,1-34,34,6,6,0,0,0,0,12,46.06,46.06,0,0,0,46-46V72A14,14,0,0,0,100,58Zm2,80H40a2,2,0,0,1-2-2V72a2,2,0,0,1,2-2h60a2,2,0,0,1,2,2ZM216,58H156a14,14,0,0,0-14,14v64a14,14,0,0,0,14,14h62v10a34,34,0,0,1-34,34,6,6,0,0,0,0,12,46.06,46.06,0,0,0,46-46V72A14,14,0,0,0,216,58Zm2,80H156a2,2,0,0,1-2-2V72a2,2,0,0,1,2-2h60a2,2,0,0,1,2,2Z\"/></svg>",
  "link": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M164.25,91.75a6,6,0,0,1,0,8.49l-64,64a6,6,0,0,1-8.49-8.48l64-64A6,6,0,0,1,164.25,91.75ZM214.2,41.8a54.07,54.07,0,0,0-76.38,0L107.75,71.85a6,6,0,0,0,8.49,8.49l30.07-30.06a42,42,0,0,1,59.41,59.41l-30.08,30.07a6,6,0,1,0,8.49,8.49l30.07-30.07A54,54,0,0,0,214.2,41.8ZM139.76,175.64l-30.07,30.08a42,42,0,0,1-59.41-59.41l30.06-30.07a6,6,0,0,0-8.49-8.49l-30,30.07a54,54,0,0,0,76.38,76.39l30.07-30.08a6,6,0,0,0-8.49-8.49Z\"/></svg>",
  "table": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M224,50H32a6,6,0,0,0-6,6V192a14,14,0,0,0,14,14H216a14,14,0,0,0,14-14V56A6,6,0,0,0,224,50ZM38,110H82v36H38Zm56,0H218v36H94ZM218,62V98H38V62ZM38,192V158H82v36H40A2,2,0,0,1,38,192Zm178,2H94V158H218v34A2,2,0,0,1,216,194Z\"/></svg>",
  "insertMore": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M39.91,128a27.68,27.68,0,0,1,9.49,11.13C54,148.62,54,160.51,54,172c0,24.27,1.21,38,26,38a6,6,0,0,1,0,12c-16.88,0-27.81-5.6-33.4-17.13C42,195.38,42,183.49,42,172c0-24.27-1.21-38-26-38a6,6,0,0,1,0-12c24.79,0,26-13.73,26-38,0-11.49,0-23.38,4.6-32.87C52.19,39.6,63.12,34,80,34a6,6,0,0,1,0,12C55.21,46,54,59.73,54,84c0,11.49,0,23.38-4.6,32.87A27.68,27.68,0,0,1,39.91,128ZM240,122c-24.79,0-26-13.73-26-38,0-11.49,0-23.38-4.6-32.87C203.81,39.6,192.88,34,176,34a6,6,0,0,0,0,12c24.79,0,26,13.73,26,38,0,11.49,0,23.38,4.6,32.87A27.68,27.68,0,0,0,216.09,128a27.68,27.68,0,0,0-9.49,11.13C202,148.62,202,160.51,202,172c0,24.27-1.21,38-26,38a6,6,0,0,0,0,12c16.88,0,27.81-5.6,33.4-17.13,4.6-9.49,4.6-21.38,4.6-32.87,0-24.27,1.21-38,26-38a6,6,0,0,0,0-12Z\"/></svg>",
  "textOps": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M40,86H74.6a30,30,0,0,0,58.8,0H216a6,6,0,0,0,0-12H133.4a30,30,0,0,0-58.8,0H40a6,6,0,0,0,0,12Zm64-24A18,18,0,1,1,86,80,18,18,0,0,1,104,62ZM216,170H197.4a30,30,0,0,0-58.8,0H40a6,6,0,0,0,0,12h98.6a30,30,0,0,0,58.8,0H216a6,6,0,0,0,0-12Zm-48,24a18,18,0,1,1,18-18A18,18,0,0,1,168,194Z\"/></svg>",
  "focus": "<svg width=\"16\" height=\"16\" viewBox=\"0 0 256 256\" fill=\"currentColor\" focusable=\"false\"><path d=\"M214,48V96a6,6,0,0,1-12,0V62.48l-53.76,53.76a6,6,0,0,1-8.48-8.48L193.52,54H160a6,6,0,0,1,0-12h48A6,6,0,0,1,214,48ZM107.76,139.76,54,193.52V160a6,6,0,0,0-12,0v48a6,6,0,0,0,6,6H96a6,6,0,0,0,0-12H62.48l53.76-53.76a6,6,0,0,0-8.48-8.48Z\"/></svg>"
};

function divider(name = 'Divider') {
  return {
    id: 'editingToolbar-Divider-Line',
    name,
    icon: 'vertical-split'
  };
}

function buildTypistCommands() {
  return [
    { id: 'editing-toolbar:editor-undo', name: 'Undo', icon: ICONS.undo },
    { id: 'editing-toolbar:editor-redo', name: 'Redo', icon: ICONS.redo },
    divider('Style'),
    {
      id: 'SubmenuCommands-swiss-headings',
      name: 'Text Style (H1–H6)',
      icon: ICONS.headings,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:header1-text', name: 'Heading 1', icon: ICONS.h1 },
        { id: 'editing-toolbar:header2-text', name: 'Heading 2', icon: ICONS.h2 },
        { id: 'editing-toolbar:header3-text', name: 'Heading 3', icon: ICONS.h3 },
        { id: 'editing-toolbar:header4-text', name: 'Heading 4', icon: ICONS.h4 },
        { id: 'editing-toolbar:header5-text', name: 'Heading 5', icon: ICONS.h5 },
        { id: 'editing-toolbar:header6-text', name: 'Heading 6', icon: ICONS.h6 }
      ]
    },
    divider('Lettering'),
    { id: 'editing-toolbar:toggle-bold', name: 'Bold', icon: ICONS.bold },
    { id: 'editing-toolbar:toggle-italics', name: 'Italic', icon: ICONS.italic },
    { id: 'editing-toolbar:underline', name: 'Underline', icon: ICONS.underline },
    { id: 'editing-toolbar:toggle-strikethrough', name: 'Strikethrough', icon: ICONS.strike },
    { id: 'editing-toolbar:editor:toggle-code', name: 'Inline Code', icon: ICONS.code },
    divider('Ink'),
    { id: 'editing-toolbar:change-font-color', name: 'Text Color', icon: ICONS.fontColor },
    { id: 'editing-toolbar:change-background-color', name: 'Highlighter', icon: ICONS.highlight },
    { id: 'editing-toolbar:format-eraser', name: 'Clear Formatting', icon: ICONS.clearFormat },
    divider('Lists'),
    {
      id: 'SubmenuCommands-swiss-lists',
      name: 'Lists & Indentation',
      icon: ICONS.bulletList,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:toggle-bullet-list', name: 'Bullet List', icon: ICONS.bulletList },
        { id: 'editing-toolbar:toggle-numbered-list', name: 'Numbered List', icon: ICONS.orderedList },
        { id: 'editing-toolbar:editor:cycle-list-checklist', name: 'Toggle Checklist', icon: ICONS.checklist },
        { id: 'editing-toolbar:renumber-ordered-list', name: 'Renumber Ordered List', icon: 'lucide-list-restart' },
        divider('Indent'),
        { id: 'editing-toolbar:indent-list', name: 'Indent', icon: 'lucide-indent-increase' },
        { id: 'editing-toolbar:undent-list', name: 'Outdent', icon: 'lucide-indent-decrease' }
      ]
    },
    { id: 'editing-toolbar:editor:cycle-list-checklist', name: 'Checklist', icon: ICONS.checklist },
    {
      id: 'SubmenuCommands-swiss-align',
      name: 'Alignment',
      icon: ICONS.align,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:left', name: 'Align Left', icon: 'lucide-align-left' },
        { id: 'editing-toolbar:center', name: 'Align Center', icon: 'lucide-align-center' },
        { id: 'editing-toolbar:right', name: 'Align Right', icon: 'lucide-align-right' },
        { id: 'editing-toolbar:justify', name: 'Justify', icon: 'lucide-align-justify' }
      ]
    },
    divider('Blocks'),
    {
      id: 'SubmenuCommands-swiss-blocks',
      name: 'Quote & Callout',
      icon: ICONS.quote,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:editor:toggle-blockquote', name: 'Blockquote', icon: 'lucide-text-quote' },
        { id: 'editing-toolbar:insert-callout', name: 'Callout Block', icon: 'lucide-message-square-quote' },
        { id: 'editing-toolbar:hrline', name: 'Horizontal Rule', icon: 'lucide-minus' }
      ]
    },
    {
      id: 'SubmenuCommands-swiss-links',
      name: 'Links & Media',
      icon: ICONS.link,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:editor:insert-wikilink', name: 'Wiki Link [[]]', icon: 'lucide-brackets' },
        { id: 'editing-toolbar:insert-link', name: 'Markdown Link []()', icon: 'lucide-link' },
        { id: 'editing-toolbar:editor:insert-embed', name: 'Embed ![[]]', icon: 'lucide-file-symlink' },
        { id: 'editing-toolbar:editor:attach-file', name: 'Attach File', icon: 'lucide-paperclip' }
      ]
    },
    { id: 'editing-toolbar:editor:insert-table', name: 'Insert Table', icon: ICONS.table },
    {
      id: 'SubmenuCommands-swiss-insert',
      name: 'Code, Math & Script',
      icon: ICONS.insertMore,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:codeblock', name: 'Code Block', icon: 'lucide-square-code' },
        { id: 'editing-toolbar:toggle-inline-math', name: 'Inline Math', icon: 'lucide-sigma' },
        { id: 'editing-toolbar:editor:insert-mathblock', name: 'Math Block', icon: 'lucide-square-function' },
        divider('Script'),
        { id: 'editing-toolbar:superscript', name: 'Superscript', icon: 'lucide-superscript' },
        { id: 'editing-toolbar:subscript', name: 'Subscript', icon: 'lucide-subscript' }
      ]
    },
    divider('Tools'),
    {
      id: 'SubmenuCommands-swiss-typist',
      name: 'Typist & Line Utilities',
      icon: ICONS.textOps,
      menuType: 'dropdown',
      SubmenuCommands: [
        { id: 'editing-toolbar:toggle-format-brush', name: 'Format Brush', icon: 'lucide-paintbrush' },
        { id: 'editing-toolbar:get-plain-text', name: 'Plain Text', icon: 'lucide-file-text' },
        divider('Lines'),
        { id: 'editing-toolbar:editor:swap-line-up', name: 'Move Line Up', icon: 'lucide-arrow-up' },
        { id: 'editing-toolbar:editor:swap-line-down', name: 'Move Line Down', icon: 'lucide-arrow-down' },
        { id: 'editing-toolbar:merge-lines', name: 'Merge Lines', icon: 'lucide-merge' },
        { id: 'editing-toolbar:split-lines', name: 'Split Lines', icon: 'lucide-split' },
        { id: 'editing-toolbar:dedupe-lines', name: 'Deduplicate Lines', icon: 'lucide-filter' },
        { id: 'editing-toolbar:remove-blank-lines', name: 'Remove Blank Lines', icon: 'lucide-minimize-2' },
        divider('Clean'),
        { id: 'editing-toolbar:remove-whitespace-trim', name: 'Trim Whitespace', icon: 'lucide-scissors' },
        { id: 'editing-toolbar:remove-whitespace-compress', name: 'Compress Spaces', icon: 'lucide-minimize' },
        { id: 'editing-toolbar:add-wrap', name: 'Wrap Prefix / Suffix', icon: 'lucide-wrap-text' },
        { id: 'editing-toolbar:list-to-table', name: 'List to Table', icon: 'lucide-table' },
        { id: 'editing-toolbar:table-to-list', name: 'Table to List', icon: 'lucide-list' }
      ]
    },
    { id: 'editing-toolbar:fullscreen-focus', name: 'Focus Mode', icon: ICONS.focus }
  ];
}

module.exports = {
  ICONS,
  buildTypistCommands,
  buildSwissTypistCommands: buildTypistCommands
};

};

__otsModules["toolbar-studio.js"] = function(require, module, exports) {
'use strict';

const { clamp } = require('./color.js');
const { detectCursorFormat, isLineInFencedCodeBlock } = require('./editor-format-state.js');
const { EMOJI_REGEX, createSvgIcon, mapEmojiToIconName } = require('./icons.js');
const {
  openHighlighterPopover,
  openTextColorPopover,
  closeHighlighterPopover,
  syncToolbarColorIcons,
  cancelHoverClose,
  scheduleHoverClose,
  getActivePopoverAnchor
} = require('./highlighter.js');

const GRIP_CLASS = 'ots-tb-grip';
const RESIZE_CLASS = 'ots-tb-resize';
const STYLE_PILL_CLASS = 'ots-tb-style-pill';
const SB_ICON_CLASS = 'ots-sb-icon-wrap';

function buildToolbarCss(state) {
  if (!state.enableToolbarCustomization) return '';

  const layout = state.toolbarLayout || 'floating'; // 'floating' | 'docked' | 'rail-left' | 'rail-right' | 'free-float'
  const orientation =
    layout === 'rail-left' || layout === 'rail-right'
      ? 'vertical'
      : layout === 'free-float'
        ? state.toolbarOrientation || 'horizontal'
        : 'horizontal';
  const isVertical = orientation === 'vertical';
  const hoverMode = state.toolbarHoverMode || 'always'; // 'always' | 'quiet' | 'peek'
  const iconSize = Math.round(clamp(state.toolbarIconSize ?? 16, 13, 22));
  const scale = clamp(Number(state.toolbarScale) || 1, 0.78, 1.35);
  const btnSize = Math.round((iconSize + 11) * scale);
  const scaledIcon = Math.round(iconSize * scale);
  const alphaPct = Math.round(clamp(state.toolbarGlassOpacity ?? 58, 12, 100));
  const blurPx = Math.round(14 + (100 - alphaPct) * 0.22);
  const radius = Math.round(clamp(state.toolbarRadius ?? 14, 0, 24));
  const freeX = Math.round(clamp(state.toolbarX ?? 28, 0, 3800));
  const freeY = Math.round(clamp(state.toolbarY ?? 64, 0, 2400));
  const maxWidth = Math.round(clamp(state.toolbarMaxWidth ?? 0, 0, 1400));

  const rules = [];

  // Shared Typist frosted glass surface — placed on ::before so Chromium allows
  // child popovers (.subitem, .x-color-picker-wrapper) to render their own true backdrop-filter blur!
  rules.push(
    `body #editingToolbarModalBar#editingToolbarModalBar {
  --toolbar-icon-size: ${scaledIcon}px;
  --ots-tb-btn: ${btnSize}px;
  --ots-last-text-color: ${state.lastTextColor || '#bd4d28'};
  --ots-last-hl-color: ${state.highlighterDefaultColor || '#f0b429'};
  display: flex !important;
  flex-direction: ${isVertical ? 'column' : 'row'} !important;
  flex-wrap: ${layout === 'free-float' && maxWidth > 0 ? 'wrap' : 'nowrap'} !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 2px !important;
  padding: ${isVertical ? '6px 5px' : '4px 8px'} !important;
  width: ${layout === 'docked' ? '100%' : maxWidth > 0 && layout === 'free-float' ? `${maxWidth}px` : 'fit-content'} !important;
  max-width: ${layout === 'docked' ? '100%' : 'calc(100vw - 24px)'} !important;
  height: auto !important;
  min-width: 0 !important;
  border-radius: ${layout === 'docked' ? '0' : `${radius}px`} !important;
  border: ${layout === 'docked' ? '0' : '1px solid color-mix(in srgb, var(--background-modifier-border) 78%, transparent)'} !important;
  ${layout === 'docked' ? 'border-bottom: 1px solid var(--background-modifier-border) !important;' : ''}
  background: transparent !important;
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  box-shadow: ${
    layout === 'docked'
      ? 'none'
      : '0 8px 28px rgba(0, 0, 0, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.06)'
  } !important;
  transform: none !important;
  transition: opacity 160ms ease, box-shadow 160ms ease !important;
  z-index: 45 !important;
}
body #editingToolbarModalBar#editingToolbarModalBar::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: -1 !important;
  border-radius: inherit !important;
  background: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  pointer-events: none !important;
}`
  );

  // Layout positioning — Floating overlays the scrolling editor using left:0/right:0/margin:auto
  // (zero transform so Chromium never creates a backdrop-root that blocks child hover-menu blur!)
  if (layout === 'floating') {
    rules.push(
      `.workspace-leaf-content[data-type="markdown"]:has(#editingToolbarModalBar.top) {
  position: relative;
}
.workspace-leaf-content[data-type="markdown"]:has(#editingToolbarModalBar.top) .cm-scroller,
.workspace-leaf-content[data-type="markdown"]:has(#editingToolbarModalBar.top) .markdown-preview-view {
  padding-top: 46px;
}
body #editingToolbarModalBar#editingToolbarModalBar.top {
  position: absolute !important;
  top: 44px !important;
  left: 0 !important;
  right: 0 !important;
  margin: 0 auto !important;
  transform: none !important;
}`
    );
  } else if (layout === 'docked') {
    rules.push(
      `body #editingToolbarModalBar#editingToolbarModalBar.top {
  position: sticky !important;
  top: 0 !important;
  margin: 0 !important;
}`
    );
  } else if (layout === 'rail-left' || layout === 'rail-right') {
    const edgeProp = layout === 'rail-left' ? 'left: 12px' : 'right: 12px';
    rules.push(
      `body #editingToolbarModalBar#editingToolbarModalBar.top {
  position: absolute !important;
  top: 50% !important;
  ${edgeProp} !important;
  margin: 0 !important;
  transform: translateY(-50%) !important;
  max-height: calc(100% - 64px) !important;
  overflow-y: auto !important;
  overflow-x: visible !important;
  scrollbar-width: none;
}
body #editingToolbarModalBar#editingToolbarModalBar.top::-webkit-scrollbar {
  display: none;
}`
    );
  } else if (layout === 'free-float') {
    rules.push(
      `.workspace-leaf-content:has(#editingToolbarModalBar) {
  contain: none !important;
}
body #editingToolbarModalBar#editingToolbarModalBar.top {
  position: fixed !important;
  left: var(--ots-tb-x, ${freeX}px) !important;
  top: var(--ots-tb-y, ${freeY}px) !important;
  margin: 0 !important;
  transform: none !important;
  z-index: 90 !important;
}`
    );
  }

  // Active drag state ALWAYS wins so free dragging is silky and unrestricted anywhere on screen
  rules.push(
    `.workspace-leaf-content:has(#editingToolbarModalBar.ots-tb-dragging) {
  contain: none !important;
}
body #editingToolbarModalBar#editingToolbarModalBar.ots-tb-dragging {
  position: fixed !important;
  left: var(--ots-tb-x, ${freeX}px) !important;
  top: var(--ots-tb-y, ${freeY}px) !important;
  margin: 0 !important;
  transform: none !important;
  transition: none !important;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.45) !important;
  z-index: 999 !important;
  cursor: grabbing !important;
}`
  );

  // Hoverable / Auto-Reveal behaviors
  if (hoverMode === 'quiet') {
    rules.push(
      `body #editingToolbarModalBar#editingToolbarModalBar {
  opacity: 0.24 !important;
}
body #editingToolbarModalBar#editingToolbarModalBar:hover,
body #editingToolbarModalBar#editingToolbarModalBar:focus-within,
body #editingToolbarModalBar#editingToolbarModalBar.ots-tb-dragging {
  opacity: 1 !important;
}`
    );
  } else if (hoverMode === 'peek') {
    const collapsedTransform =
      layout === 'rail-left'
        ? 'translateY(-50%) translateX(calc(-100% + 12px))'
        : layout === 'rail-right'
          ? 'translateY(-50%) translateX(calc(100% - 12px))'
          : 'translateY(-64%) scale(0.96)';
    const expandedTransform =
      layout === 'rail-left' || layout === 'rail-right'
        ? 'translateY(-50%) translateX(0)'
        : 'none';

    rules.push(
      `body #editingToolbarModalBar#editingToolbarModalBar:not(.ots-tb-dragging) {
  opacity: 0.28 !important;
  transform: ${collapsedTransform} !important;
}
body #editingToolbarModalBar#editingToolbarModalBar:not(.ots-tb-dragging):hover,
body #editingToolbarModalBar#editingToolbarModalBar:not(.ots-tb-dragging):focus-within {
  opacity: 1 !important;
  transform: ${expandedTransform} !important;
}`
    );
  }

  // Crisp icons, live Google Docs style pill, active highlights, and razor-thin 1px dividers
  rules.push(
    `body #editingToolbarModalBar#editingToolbarModalBar :is(.editingToolbarCommandItem, button[class^="editingToolbarCommandsubItem"]):not(.editingToolbar-Divider-Line) {
  width: var(--ots-tb-btn) !important;
  height: var(--ots-tb-btn) !important;
  min-width: var(--ots-tb-btn) !important;
  padding: 0 !important;
  margin: 0 !important;
  border-radius: ${Math.max(4, radius - 4)}px !important;
  background: transparent !important;
  color: var(--text-normal) !important;
  cursor: pointer !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}
body #editingToolbarModalBar#editingToolbarModalBar :is(.editingToolbarCommandItem, button[class^="editingToolbarCommandsubItem"]):not(.editingToolbar-Divider-Line):hover {
  background: color-mix(in srgb, var(--interactive-accent) 14%, transparent) !important;
  color: var(--interactive-accent) !important;
}
body #editingToolbarModalBar#editingToolbarModalBar :is(.editingToolbarCommandItem, button[class^="editingToolbarCommandsubItem"]).is-ots-active {
  background: color-mix(in srgb, var(--interactive-accent) 20%, transparent) !important;
  color: var(--interactive-accent) !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button.ots-has-style-pill.ots-has-style-pill.ots-has-style-pill {
  width: auto !important;
  max-width: none !important;
  min-width: ${isVertical ? `${btnSize}px` : `${Math.round(86 * scale)}px`} !important;
  padding: ${isVertical ? '0 3px' : '0 10px'} !important;
  margin: ${isVertical ? '2px 0' : '0 2px'} !important;
  flex: 0 0 auto !important;
  gap: 5px !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button.ots-has-style-pill.ots-has-style-pill::after {
  display: none !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button.ots-has-style-pill.ots-has-style-pill > svg {
  display: none !important;
}
body #editingToolbarModalBar#editingToolbarModalBar .${STYLE_PILL_CLASS} {
  font-family: var(--font-interface) !important;
  font-size: ${Math.round(11.5 * scale)}px !important;
  font-weight: 550 !important;
  letter-spacing: -0.01em !important;
  white-space: nowrap !important;
  color: currentColor !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 5px !important;
}
body #editingToolbarModalBar#editingToolbarModalBar .${STYLE_PILL_CLASS}::after {
  content: ${isVertical ? '""' : '"▾"'};
  font-size: 9px;
  opacity: 0.52;
  margin-top: 1px;
}
body #editingToolbarModalBar#editingToolbarModalBar :is(.editingToolbarCommandItem, button[class^="editingToolbarCommandsubItem"]) svg {
  width: ${scaledIcon}px !important;
  height: ${scaledIcon}px !important;
  stroke-width: 1.35 !important;
  color: currentColor !important;
}
body #editingToolbarModalBar#editingToolbarModalBar #change-font-color-icon {
  fill: var(--ots-live-text-color, var(--ots-last-text-color, #bd4d28)) !important;
}
body #editingToolbarModalBar#editingToolbarModalBar #change-background-color-icon {
  fill: var(--ots-live-hl-color, var(--ots-last-hl-color, #f0b429)) !important;
}
/* Suppress editing-toolbar's broken nested .subitem & legacy tables on Font Color / Background Color
   because Theme Studio renders true body-mounted frosted-glass dropdowns for Text Color & Highlighter */
body #editingToolbarModalBar#editingToolbarModalBar button.editingToolbarCommandsubItem-font-color > .subitem,
body #editingToolbarModalBar#editingToolbarModalBar .x-color-picker-wrapper {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
}
/* Sleek frosted glass color picker popover inside editing-toolbar (matches toolbar radius & glass) */
body .x-color-picker-wrapper {
  border-radius: ${radius}px !important;
  padding: 10px 12px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 78%, transparent) !important;
  background: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  background-color: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.06) !important;
}
body .x-color-picker-wrapper table.x-color-picker-table {
  border-spacing: 6px !important;
}
body .x-color-picker-wrapper .x-color-picker-table th {
  font-family: var(--font-interface) !important;
  font-size: 10px !important;
  font-weight: 600 !important;
  text-transform: uppercase !important;
  letter-spacing: 0.06em !important;
  color: var(--text-muted) !important;
  padding: 2px 2px 4px !important;
}
body .x-color-picker-wrapper #x-color-picker-table td,
body .x-color-picker-wrapper #x-backgroundcolor-picker-table td {
  width: 18px !important;
  height: 18px !important;
  padding: 8px !important;
  border-radius: 999px !important;
  border: 1px solid rgba(128, 128, 128, 0.22) !important;
  cursor: pointer !important;
  transition: transform 110ms ease, box-shadow 110ms ease !important;
}
body .x-color-picker-wrapper .x-color-picker-table tr td:hover {
  transform: scale(1.16) !important;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18) !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button.editingToolbar-Divider-Line {
  display: inline-flex !important;
  min-width: 0 !important;
  min-height: 0 !important;
  max-width: ${isVertical ? `${Math.max(12, btnSize - 12)}px` : '1px'} !important;
  max-height: ${isVertical ? '1px' : `${Math.max(12, btnSize - 12)}px`} !important;
  width: ${isVertical ? `${Math.max(12, btnSize - 12)}px` : '1px'} !important;
  height: ${isVertical ? '1px' : `${Math.max(12, btnSize - 12)}px`} !important;
  margin: ${isVertical ? '4px 0' : '0 5px'} !important;
  padding: 0 !important;
  border: 0 !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  background: var(--text-faint, var(--background-modifier-border)) !important;
  opacity: 0.35 !important;
  pointer-events: none !important;
}
/* Hover submenus (.subitem) & Dropdown menus (.menu.editing-toolbar-dropdown-menu):
   exact same radius, frosted glass opacity, blur, and optical rim as the toolbar */
body #editingToolbarModalBar#editingToolbarModalBar button[class^="editingToolbarCommandsubItem"] > .subitem {
  border-radius: ${radius}px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 78%, transparent) !important;
  background: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  background-color: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.06) !important;
  padding: 4px 6px !important;
  margin-top: 6px !important;
  gap: 2px !important;
  overflow: visible !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button[class^="editingToolbarCommandsubItem"] > .subitem::before {
  display: none !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button[class^="editingToolbarCommandsubItem"] > .subitem button.menu-item:not(.editingToolbar-Divider-Line) {
  border-radius: ${Math.max(4, radius - 4)}px !important;
  padding: 5px 8px !important;
  margin: 0 !important;
  color: var(--text-normal) !important;
}
body #editingToolbarModalBar#editingToolbarModalBar button[class^="editingToolbarCommandsubItem"] > .subitem button.menu-item:not(.editingToolbar-Divider-Line):hover {
  background: color-mix(in srgb, var(--interactive-accent) 14%, transparent) !important;
  color: var(--interactive-accent) !important;
}
body .menu.editing-toolbar-dropdown-menu {
  border-radius: ${radius}px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 78%, transparent) !important;
  background: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  background-color: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.06) !important;
  padding: 5px !important;
}
body .menu.editing-toolbar-dropdown-menu .menu-item {
  border-radius: ${Math.max(4, radius - 4)}px !important;
  padding: 5px 9px !important;
  font-size: 12px !important;
}
body .menu.editing-toolbar-dropdown-menu .menu-item.selected:not(.is-disabled),
body .menu.editing-toolbar-dropdown-menu .menu-item:hover:not(.is-disabled) {
  background: color-mix(in srgb, var(--interactive-accent) 14%, transparent) !important;
  color: var(--interactive-accent) !important;
}
body .ots-color-pop.ots-color-pop {
  border-radius: ${radius}px !important;
  border: 1px solid color-mix(in srgb, var(--background-modifier-border) 78%, transparent) !important;
  background: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  background-color: color-mix(in srgb, var(--background-primary) ${alphaPct}%, transparent) !important;
  backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  -webkit-backdrop-filter: blur(${blurPx}px) saturate(1.45) !important;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.06) !important;
}
body #editingToolbarModalBar#editingToolbarModalBar .${GRIP_CLASS} {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  width: ${isVertical ? `${btnSize}px` : '14px'};
  height: ${isVertical ? '14px' : `${btnSize}px`};
  color: var(--text-faint);
  cursor: grab;
  user-select: none;
  border-radius: 5px;
  font-size: 11px;
  letter-spacing: -1px;
  opacity: 0.58;
  flex-shrink: 0;
}
body #editingToolbarModalBar#editingToolbarModalBar .${GRIP_CLASS}:hover {
  color: var(--interactive-accent);
  opacity: 1;
}
body #editingToolbarModalBar#editingToolbarModalBar .${RESIZE_CLASS} {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  color: var(--text-faint);
  cursor: ${isVertical ? 'ns-resize' : 'ew-resize'};
  user-select: none;
  font-size: 10px;
  opacity: 0.5;
  flex-shrink: 0;
}
body #editingToolbarModalBar#editingToolbarModalBar .${RESIZE_CLASS}:hover {
  color: var(--interactive-accent);
  opacity: 1;
}`
  );

  if (isVertical) {
    const sidePos = layout === 'rail-right' ? 'right: calc(100% + 6px); left: auto;' : 'left: calc(100% + 6px); right: auto;';
    rules.push(
      `body #editingToolbarModalBar#editingToolbarModalBar button[class^="editingToolbarCommandsubItem"] > .subitem {
  top: 0 !important;
  ${sidePos}
}`
    );
  }

  return rules.join('\n\n');
}

function buildStatusBarCss(state) {
  if (!state.enableStatusBarCleanup) return '';
  const style = state.statusBarStyle || 'pill'; // 'pill' | 'minimal' | 'hidden'
  if (style === 'hidden') {
    return `body .status-bar { display: none !important; }`;
  }

  const quiet = Boolean(state.statusBarQuietHover);
  const compact = Boolean(state.statusBarCompact);
  const isPill = style === 'pill';

  const rules = [
    `body .status-bar {
  position: fixed !important;
  right: ${isPill ? '14px' : '10px'} !important;
  bottom: ${isPill ? '12px' : '6px'} !important;
  padding: ${isPill ? '5px 11px' : '2px 6px'} !important;
  gap: 8px !important;
  min-height: 28px !important;
  align-items: center !important;
  border-radius: ${isPill ? '999px' : '6px'} !important;
  border: ${isPill ? '1px solid color-mix(in srgb, var(--background-modifier-border) 72%, transparent)' : 'none'} !important;
  background: ${
    isPill
      ? 'color-mix(in srgb, var(--background-primary) 54%, transparent)'
      : 'transparent'
  } !important;
  backdrop-filter: ${isPill ? 'blur(22px) saturate(1.45)' : 'none'} !important;
  -webkit-backdrop-filter: ${isPill ? 'blur(22px) saturate(1.45)' : 'none'} !important;
  box-shadow: ${isPill ? '0 8px 26px rgba(0, 0, 0, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.45), inset 0 -1px 0 rgba(0, 0, 0, 0.05)' : 'none'} !important;
  font-size: 11px !important;
  font-variant-numeric: tabular-nums !important;
  color: var(--text-muted) !important;
  opacity: ${quiet ? '0.32' : '0.92'} !important;
  transition: opacity 160ms ease, box-shadow 160ms ease !important;
  z-index: 40 !important;
}
body .status-bar:hover {
  opacity: 1 !important;
}
body .status-bar .status-bar-item {
  display: inline-flex !important;
  align-items: center !important;
  gap: 4px !important;
  padding: 2px 4px !important;
  margin: 0 !important;
  border: none !important;
  background: transparent !important;
  border-radius: 5px !important;
  line-height: 1 !important;
  color: var(--text-muted) !important;
}
body .status-bar .status-bar-item:hover {
  background: color-mix(in srgb, var(--interactive-accent) 12%, transparent) !important;
  color: var(--text-normal) !important;
}
body .status-bar .status-bar-item img,
body .status-bar .status-bar-item svg {
  width: 13px !important;
  height: 13px !important;
  opacity: 0.78 !important;
  filter: grayscale(1) !important;
  color: currentColor !important;
  flex-shrink: 0 !important;
}
body .status-bar .status-bar-item:hover img,
body .status-bar .status-bar-item:hover svg {
  opacity: 1 !important;
  filter: none !important;
}
body .status-bar .${SB_ICON_CLASS} {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  line-height: 1 !important;
}
body .status-bar .status-bar-item * {
  border-color: transparent !important;
  box-shadow: none !important;
  background-color: transparent !important;
}`
  ];

  if (compact) {
    rules.push(
      `body .status-bar .plugin-backlink,
body .status-bar .status-bar-item.plugin-word-count span:nth-of-type(2) {
  display: none !important;
}`
    );
  }

  return rules.join('\n\n');
}

function classifyToolbarButton(btn) {
  const cls = String(btn.className || '').toLowerCase();
  const label = String(btn.getAttribute('aria-label') || btn.getAttribute('data-tooltip') || btn.title || '').toLowerCase();
  const hay = `${cls} ${label}`;
  if (/headings|header-n|text style|submenucommands-header|submenucommands-swiss-headings/.test(hay)) return 'headings';
  if (/\bbold\b|toggle-bold/.test(hay)) return 'bold';
  if (/\bitalic|toggle-italics/.test(hay)) return 'italic';
  if (/\bunderline\b/.test(hay)) return 'underline';
  if (/strikethrough|strike/.test(hay)) return 'strike';
  if (/inline code|toggle-code/.test(hay)) return 'code';
  if (/highlight-glyph|toggle-highlight|==highlight==/.test(hay)) return 'highlight';
  if (/checklist|cycle-list-checklist/.test(hay)) return 'checklist';
  if (/submenucommands-list|submenucommands-swiss-lists|bullet-list/.test(hay)) return 'list';
  if (/blockquote|submenucommands-swiss-blocks|quote & callout/.test(hay)) return 'quote';
  if (/submenucommands-swiss-links|insert-link|wikilink/.test(hay)) return 'link';
  return null;
}

function createToolbarController(doc, app, getState, onPatchState) {
  let observer = null;
  let rafId = null;
  let listenersBound = false;

  function updateActiveFormatting() {
    const state = getState();
    if (!state.enableToolbarCustomization || !state.toolbarLiveIndicator) return;
    const bars = doc.querySelectorAll ? doc.querySelectorAll('#editingToolbarModalBar') : [];
    if (!bars.length) return;

    const view = app && app.workspace && app.workspace.activeEditor ? app.workspace.activeEditor : null;
    const editor = view && view.editor ? view.editor : null;
    let fmt = detectCursorFormat('', 0);
    if (editor && typeof editor.getCursor === 'function' && typeof editor.getLine === 'function') {
      const cursor = editor.getCursor();
      const lineText = editor.getLine(cursor.line) || '';
      const inCodeBlock = isLineInFencedCodeBlock(editor, cursor.line);
      fmt = detectCursorFormat(lineText, cursor.ch, { inCodeBlock });
    }

    const isVertical =
      state.toolbarLayout === 'rail-left' ||
      state.toolbarLayout === 'rail-right' ||
      (state.toolbarLayout === 'free-float' && state.toolbarOrientation === 'vertical');

    for (const bar of bars) {
      const buttons = bar.querySelectorAll('button');
      for (const btn of buttons) {
        const role = classifyToolbarButton(btn);
        if (!role) continue;
        if (role === 'headings') {
          let pill = btn.querySelector(`.${STYLE_PILL_CLASS}`);
          if (!pill) {
            pill = doc.createElement('span');
            pill.className = STYLE_PILL_CLASS;
            btn.classList.add('ots-has-style-pill');
            btn.insertBefore(pill, btn.firstChild);
          }
          const nextText = isVertical ? fmt.shortLabel : fmt.blockLabel;
          if (pill.textContent !== nextText) pill.textContent = nextText;
          btn.classList.toggle('is-ots-active', fmt.headingLevel > 0);
        } else {
          btn.classList.toggle('is-ots-active', Boolean(fmt[role]));
        }
      }
    }

    // Live-sync Text Color & Highlighter icon indicator bars to cursor span color (or last picked color)
    syncToolbarColorIcons(doc, {
      textColor: fmt.activeTextColor || state.lastTextColor || '#bd4d28',
      highlightColor: fmt.activeHighlightColor || state.highlighterDefaultColor || '#f0b429',
      app
    });
  }

  function scheduleFormatUpdate() {
    if (rafId != null) return;
    const req = (doc.defaultView && doc.defaultView.requestAnimationFrame) || ((fn) => setTimeout(fn, 16));
    rafId = req(() => {
      rafId = null;
      updateActiveFormatting();
    });
  }

  function startDrag(bar, e) {
    if (e.button !== 0) return;
    e.preventDefault();
    const rect = bar.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    let moved = false;
    let lastX = Math.round(rect.left);
    let lastY = Math.round(rect.top);

    const onMove = (ev) => {
      const dx = Math.abs(ev.clientX - e.clientX);
      const dy = Math.abs(ev.clientY - e.clientY);
      if (!moved && dx < 3 && dy < 3) return;
      if (!moved) {
        moved = true;
        bar.classList.add('ots-tb-dragging');
      }
      const win = doc.defaultView || window;
      const maxX = Math.max(8, win.innerWidth - Math.min(rect.width, 80));
      const maxY = Math.max(8, win.innerHeight - Math.min(rect.height, 36));
      lastX = Math.round(clamp(ev.clientX - offsetX, 4, maxX));
      lastY = Math.round(clamp(ev.clientY - offsetY, 4, maxY));
      bar.style.setProperty('--ots-tb-x', `${lastX}px`);
      bar.style.setProperty('--ots-tb-y', `${lastY}px`);
    };

    const onUp = () => {
      doc.removeEventListener('pointermove', onMove);
      doc.removeEventListener('pointerup', onUp);
      bar.classList.remove('ots-tb-dragging');
      if (!moved) return;
      onPatchState(
        {
          customizationEnabled: true,
          enableToolbarCustomization: true,
          toolbarLayout: 'free-float',
          toolbarX: lastX,
          toolbarY: lastY
        },
        { rerender: true }
      );
    };

    doc.addEventListener('pointermove', onMove);
    doc.addEventListener('pointerup', onUp);
  }

  function wireBar(bar) {
    if (!bar || bar.dataset.otsEnhanced === '1') return;
    const state = getState();
    if (!state.enableToolbarCustomization) return;

    bar.dataset.otsEnhanced = '1';

    // Allow dragging from empty bar padding as well as the grip handle
    bar.addEventListener('pointerdown', (e) => {
      if (e.target === bar) startDrag(bar, e);
    });

    const grip = doc.createElement('span');
    grip.className = GRIP_CLASS;
    grip.appendChild(createSvgIcon(doc, 'grip', 13));
    grip.title = 'Drag freely anywhere · Double-click to flip Horizontal / Vertical';
    grip.setAttribute('aria-label', 'Drag or double-click to flip toolbar');

    grip.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const s = getState();
      if (s.toolbarLayout === 'rail-left' || s.toolbarLayout === 'rail-right') {
        onPatchState({ toolbarLayout: 'floating', toolbarOrientation: 'horizontal' }, { rerender: true });
      } else if (s.toolbarLayout === 'free-float') {
        onPatchState(
          { toolbarOrientation: s.toolbarOrientation === 'vertical' ? 'horizontal' : 'vertical' },
          { rerender: true }
        );
      } else {
        onPatchState({ toolbarLayout: 'rail-left', toolbarOrientation: 'vertical' }, { rerender: true });
      }
    });

    grip.addEventListener('pointerdown', (e) => startDrag(bar, e));

    const resize = doc.createElement('span');
    resize.className = RESIZE_CLASS;
    resize.appendChild(createSvgIcon(doc, 'resize', 11));
    resize.title = 'Drag to resize toolbar scale · Double-click to reset';
    resize.setAttribute('aria-label', 'Resize toolbar');

    resize.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onPatchState({ toolbarScale: 1, toolbarMaxWidth: 0 }, { rerender: true });
    });

    resize.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const startScale = getState().toolbarScale || 1;
      bar.classList.add('ots-tb-dragging');

      const onMove = (ev) => {
        const delta = (ev.clientX - startX + (ev.clientY - startY)) / 220;
        const nextScale = Number(clamp(startScale + delta, 0.78, 1.35).toFixed(2));
        onPatchState({ toolbarScale: nextScale }, { rerender: false });
      };

      const onUp = () => {
        doc.removeEventListener('pointermove', onMove);
        doc.removeEventListener('pointerup', onUp);
        bar.classList.remove('ots-tb-dragging');
        onPatchState({}, { rerender: true });
      };

      doc.addEventListener('pointermove', onMove);
      doc.addEventListener('pointerup', onUp);
    });

    bar.insertBefore(grip, bar.firstChild);
    bar.appendChild(resize);

    // Identify Font Color vs Highlighter/Background Color reliably from editing-toolbar's exact DOM
    const detectColorButtonKind = (btn) => {
      if (!btn) return null;
      if (btn.querySelector('#x-color-picker-table') || btn.querySelector('#change-font-color-icon')) {
        return 'text-color';
      }
      if (btn.querySelector('#x-backgroundcolor-picker-table') || btn.querySelector('#change-background-color-icon')) {
        return 'highlighter';
      }
      const label = String(btn.getAttribute('aria-label') || btn.getAttribute('data-tooltip') || btn.title || '').toLowerCase();
      if (label.includes('font color') || label.includes('text color')) return 'text-color';
      if (label.includes('background color') || label.includes('backgroundcolor') || label.includes('highlight')) {
        return 'highlighter';
      }
      return null;
    };

    const openColorDropdown = (btn, kind, hoverTrigger) => {
      const opts = { app, getState, patchState: onPatchState, hoverTrigger };
      if (kind === 'text-color') openTextColorPopover(doc, btn, opts);
      else if (kind === 'highlighter') openHighlighterPopover(doc, btn, opts);
    };

    // Click toggles or opens our frosted-glass body-mounted color picker dropdown
    bar.addEventListener(
      'click',
      (e) => {
        const s = getState();
        if (!s.enableToolbarCustomization) return;
        const btn = e.target && e.target.closest ? e.target.closest('button') : null;
        const kind = detectColorButtonKind(btn);
        if (!kind) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (getActivePopoverAnchor() === btn) closeHighlighterPopover();
        else openColorDropdown(btn, kind, false);
      },
      true
    );

    // Hover cleanly opens the frosted-glass color picker dropdown (same UX as editing-toolbar hover menus, with real blur!)
    bar.addEventListener('pointerover', (e) => {
      const s = getState();
      if (!s.enableToolbarCustomization) return;
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      const kind = detectColorButtonKind(btn);
      if (!kind) return;
      cancelHoverClose();
      if (getActivePopoverAnchor() !== btn) openColorDropdown(btn, kind, true);
    });

    bar.addEventListener('pointerout', (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || getActivePopoverAnchor() !== btn) return;
      const next = e.relatedTarget;
      if (next && btn.contains(next)) return;
      scheduleHoverClose(180);
    });
  }

  function stripBar(bar) {
    if (!bar) return;
    delete bar.dataset.otsEnhanced;
    bar.style.removeProperty('--ots-tb-x');
    bar.style.removeProperty('--ots-tb-y');
    bar.querySelectorAll(`.${GRIP_CLASS}, .${RESIZE_CLASS}, .${STYLE_PILL_CLASS}`).forEach((n) => n.remove());
    bar.querySelectorAll('.ots-has-style-pill').forEach((n) => n.classList.remove('ots-has-style-pill'));
    bar.querySelectorAll('.is-ots-active').forEach((n) => n.classList.remove('is-ots-active'));
  }

  function normalizeStatusBarIcons() {
    if (!doc.querySelectorAll || !doc.createTextNode) return;
    const items = doc.querySelectorAll('.status-bar .status-bar-item');
    for (const item of items) {
      const walker = doc.createTreeWalker ? doc.createTreeWalker(item, 4 /* NodeFilter.SHOW_TEXT */) : null;
      if (!walker) continue;
      const textNodes = [];
      let n;
      while ((n = walker.nextNode())) {
        if (n.parentElement && n.parentElement.closest(`.${SB_ICON_CLASS}`)) continue;
        EMOJI_REGEX.lastIndex = 0;
        if (EMOJI_REGEX.test(n.nodeValue || '')) textNodes.push(n);
      }
      for (const textNode of textNodes) {
        const raw = textNode.nodeValue || '';
        const frag = doc.createDocumentFragment();
        let lastIdx = 0;
        EMOJI_REGEX.lastIndex = 0;
        let match;
        while ((match = EMOJI_REGEX.exec(raw)) !== null) {
          if (match.index > lastIdx) {
            frag.appendChild(doc.createTextNode(raw.slice(lastIdx, match.index)));
          }
          const emoji = match[0];
          const wrap = doc.createElement('span');
          wrap.className = SB_ICON_CLASS;
          wrap.setAttribute('data-ots-orig-emoji', emoji);
          wrap.appendChild(createSvgIcon(doc, mapEmojiToIconName(emoji), 13, 'ots-sb-svg'));
          frag.appendChild(wrap);
          lastIdx = match.index + emoji.length;
        }
        if (lastIdx < raw.length) {
          frag.appendChild(doc.createTextNode(raw.slice(lastIdx)));
        }
        if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
      }
    }
  }

  function restoreStatusBarIcons() {
    if (!doc.querySelectorAll || !doc.createTextNode) return;
    const wraps = doc.querySelectorAll(`.status-bar .${SB_ICON_CLASS}`);
    for (const wrap of wraps) {
      const orig = wrap.getAttribute('data-ots-orig-emoji') || '';
      if (wrap.parentNode) wrap.parentNode.replaceChild(doc.createTextNode(orig), wrap);
    }
  }

  function sync() {
    const state = getState();
    const enabled = Boolean(state.enableToolbarCustomization);
    const bars = doc.querySelectorAll ? doc.querySelectorAll('#editingToolbarModalBar') : [];
    for (const bar of bars) {
      if (enabled) {
        wireBar(bar);
        if (state.toolbarLayout === 'free-float') {
          bar.style.setProperty('--ots-tb-x', `${Math.round(state.toolbarX)}px`);
          bar.style.setProperty('--ots-tb-y', `${Math.round(state.toolbarY)}px`);
        }
      } else {
        stripBar(bar);
      }
    }
    if (doc.body && doc.body.classList) {
      doc.body.classList.toggle('ots-hl-studio-active', Boolean(state.customizationEnabled && state.enableHighlighterStudio));
    }
    if (state.customizationEnabled && state.enableStatusBarCleanup && state.statusBarStyle !== 'hidden') {
      normalizeStatusBarIcons();
    } else {
      restoreStatusBarIcons();
    }
    if (enabled) {
      syncToolbarColorIcons(doc, {
        textColor: state.lastTextColor || '#bd4d28',
        highlightColor: state.highlighterDefaultColor || '#f0b429',
        app
      });
      scheduleFormatUpdate();
    }
  }

  function onSelectionOrKey() {
    scheduleFormatUpdate();
  }

  function start() {
    sync();
    if (!listenersBound && doc.addEventListener) {
      listenersBound = true;
      doc.addEventListener('selectionchange', onSelectionOrKey);
      doc.addEventListener('keyup', onSelectionOrKey);
      doc.addEventListener('mouseup', onSelectionOrKey);
    }
    if (observer || typeof MutationObserver === 'undefined' || !doc.body) return;
    observer = new MutationObserver(() => sync());
    observer.observe(doc.body, { childList: true, subtree: true });
  }

  function destroy() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (listenersBound && doc.removeEventListener) {
      listenersBound = false;
      doc.removeEventListener('selectionchange', onSelectionOrKey);
      doc.removeEventListener('keyup', onSelectionOrKey);
      doc.removeEventListener('mouseup', onSelectionOrKey);
    }
    const bars = doc.querySelectorAll ? doc.querySelectorAll('#editingToolbarModalBar') : [];
    for (const bar of bars) stripBar(bar);
    restoreStatusBarIcons();
    closeHighlighterPopover();
    if (doc.body && doc.body.classList) doc.body.classList.remove('ots-hl-studio-active');
  }

  return { start, sync, updateActiveFormatting, destroy };
}

module.exports = {
  buildToolbarCss,
  buildStatusBarCss,
  createToolbarController
};

};

__otsModules["css-engine.js"] = function(require, module, exports) {
'use strict';

const { clamp, hexToRgb, hslToRgb, parseCssColor, hslString } = require('./color.js');
const { computeObsidianColors } = require('./contrast.js');
const { OWN_STYLE_ID } = require('./runtime-scanner.js');
const { buildRainbowFoldersCss } = require('./rainbow-folders.js');
const { buildHighlighterCss } = require('./highlighter.js');
const { buildSmartEmbedCss } = require('./smart-embeds.js');
const { buildPluginPacksCss } = require('./plugin-packs.js');
const { buildToolbarCss, buildStatusBarCss } = require('./toolbar-studio.js');

function rgbTriplet(h, s, l) {
  const [r, g, b] = hslToRgb(h, s, l);
  return `${r}, ${g}, ${b}`;
}

function hexToRgba(hex, alpha) {
  const rgb = hexToRgb(hex) || [224, 106, 56];
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamp(alpha, 0, 1).toFixed(2)})`;
}

function buildHeadingDeclarations(state) {
  if (!state.enableTypographyCustomization) return [];
  if (state.headingMode === 'inherit') return [];
  if (state.headingMode === 'accent') {
    return [1, 2, 3, 4, 5, 6].map((n) => `  --h${n}-color: var(--interactive-accent);`);
  }
  if (state.headingMode === 'cascade') {
    const baseH = state.accentHue;
    const baseS = clamp(state.accentSaturation, 25, 90);
    const baseL = clamp(state.accentLightness, 35, 72);
    return [0, 1, 2, 3, 4, 5].map((i) => {
      const h = (baseH + i * 26) % 360;
      const s = clamp(baseS - i * 4, 24, 90);
      return `  --h${i + 1}-color: ${hslString(h, s, baseL)};`;
    });
  }
  if (state.headingMode === 'custom') {
    return [1, 2, 3, 4, 5, 6].map((n) => `  --h${n}-color: ${state.headingColors[`h${n}`]};`);
  }
  return [];
}

function buildBackdropCss(state, palette) {
  const type = state.backgroundType;
  if (!type || type === 'none') return '';

  const baseBg = hslString(palette.primary.h, palette.primary.s, palette.primary.l);
  const rules = [];

  if (type === 'dots') {
    const dotRgba = hexToRgba(state.dotColor, state.dotOpacity);
    const size = Math.round(clamp(state.dotSize, 10, 40));
    const dotBg = state.enableSurfaceCustomization ? baseBg : 'var(--background-primary)';
    rules.push(
      `.workspace-leaf-content[data-type="markdown"] .view-content,
.workspace-leaf-content[data-type="empty"] .view-content {
  background-color: ${dotBg};
  background-image: radial-gradient(${dotRgba} 1.25px, transparent 1.25px);
  background-size: ${size}px ${size}px;
}`
    );
  } else if (type === 'solid') {
    rules.push(
      `.workspace-leaf-content[data-type="markdown"] .view-content,
.workspace-leaf-content[data-type="empty"] .view-content {
  background-color: ${state.solidColor};
  background-image: none;
}`
    );
  } else if (type === 'gradient') {
    rules.push(
      `.workspace-leaf-content[data-type="markdown"] .view-content,
.workspace-leaf-content[data-type="empty"] .view-content {
  background-image: linear-gradient(${state.gradientDirection}, ${state.gradientColor1}, ${state.gradientColor2});
  background-attachment: fixed;
}`
    );
  } else if (type === 'image' && state.backgroundImage) {
    const scrimAlpha = clamp(1 - state.imageOpacity, 0.15, 0.96).toFixed(2);
    const scrim = palette.isLight
      ? `rgba(248, 244, 238, ${scrimAlpha})`
      : `rgba(14, 11, 9, ${scrimAlpha})`;
    rules.push(
      `.workspace-leaf-content[data-type="markdown"] .view-content,
.workspace-leaf-content[data-type="empty"] .view-content {
  background-image: linear-gradient(${scrim}, ${scrim}), url("${state.backgroundImage}");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}`
    );
  }

  return rules.join('\n\n');
}

function buildThemeCss(state) {
  const overrideEntries = Object.entries(state.tokenOverrides || {});
  const hasTokenOverrides = overrideEntries.length > 0;
  if (!state.customizationEnabled && !hasTokenOverrides) return '';

  const rootVars = [];
  const extraBlocks = [];

  if (state.customizationEnabled) {
    const computed = computeObsidianColors(state);
    const { palette, isLight } = computed;
    const glassAlpha = clamp(state.glassOpacity / 100, 0.1, 1);
    const btnGlassAlpha = clamp(state.buttonGlassOpacity / 100, 0.15, 1);
    const bevelRatio = clamp(state.bevelStrength / 100, 0, 1.4);

    // Core Obsidian Surfaces — only emitted when surface customization is active,
    // so tweaking only Canvas / Typography / Accent inherits the running theme's surfaces cleanly.
    if (state.enableSurfaceCustomization) {
      const bgPrimary = hslString(palette.primary.h, palette.primary.s, palette.primary.l);
      const bgPrimaryAlt = hslString(palette.primaryAlt.h, palette.primaryAlt.s, palette.primaryAlt.l);
      const bgSecondary = hslString(palette.secondary.h, palette.secondary.s, palette.secondary.l);
      const bgSecondaryAlt = hslString(palette.secondaryAlt.h, palette.secondaryAlt.s, palette.secondaryAlt.l);
      const bgElevated = hslString(palette.elevated.h, palette.elevated.s, palette.elevated.l, glassAlpha);
      const surf0L = isLight ? clamp(palette.primary.l - 7, 2, 98) : clamp(palette.primary.l + 7, 4, 96);
      const surf1L = isLight ? clamp(palette.primary.l - 12, 2, 98) : clamp(palette.primary.l + 12, 6, 96);
      const surf2L = isLight ? clamp(palette.primary.l - 17, 2, 98) : clamp(palette.primary.l + 17, 8, 96);

      // RGB triplets for Catppuccin / AnuPpuccin & Obsidian RGB-based themes
      const baseRgb = rgbTriplet(palette.primary.h, palette.primary.s, palette.primary.l);
      const mantleRgb = rgbTriplet(palette.secondary.h, palette.secondary.s, palette.secondary.l);
      const crustRgb = rgbTriplet(palette.secondaryAlt.h, palette.secondaryAlt.s, palette.secondaryAlt.l);
      const surf0Rgb = rgbTriplet(palette.primary.h, palette.primary.s, surf0L);
      const surf1Rgb = rgbTriplet(palette.primary.h, palette.primary.s, surf1L);
      const surf2Rgb = rgbTriplet(palette.primary.h, palette.primary.s, surf2L);

      rootVars.push(
        `  color-scheme: ${isLight ? 'light' : 'dark'};`,
        `  --background-primary: ${bgPrimary};`,
        `  --background-primary-alt: ${bgPrimaryAlt};`,
        `  --background-secondary: ${bgSecondary};`,
        `  --background-secondary-alt: ${bgSecondaryAlt};`,
        `  --color-base-00: ${bgSecondaryAlt};`,
        `  --color-base-10: ${bgSecondary};`,
        `  --color-base-20: ${bgPrimary};`,
        `  --color-base-25: ${hslString(palette.primary.h, palette.primary.s, surf0L)};`,
        `  --color-base-30: ${hslString(palette.primary.h, palette.primary.s, surf1L)};`,
        `  --color-base-35: ${hslString(palette.primary.h, palette.primary.s, surf2L)};`,
        `  --ctp-base: ${baseRgb};`,
        `  --ctp-mantle: ${mantleRgb};`,
        `  --ctp-crust: ${crustRgb};`,
        `  --ctp-surface0: ${surf0Rgb};`,
        `  --ctp-surface1: ${surf1Rgb};`,
        `  --ctp-surface2: ${surf2Rgb};`,
        `  --ctp-custom-base: ${baseRgb};`,
        `  --ctp-custom-mantle: ${mantleRgb};`,
        `  --ctp-custom-crust: ${crustRgb};`,
        `  --card-background-color: ${bgSecondaryAlt};`,
        `  --card-foreground-color: ${bgPrimary};`,
        `  --workspace-background-translucent: rgba(${crustRgb}, ${glassAlpha.toFixed(2)});`,
        `  --modal-background: ${bgElevated};`,
        `  --prompt-background: ${bgElevated};`,
        `  --ribbon-background: ${bgSecondaryAlt};`,
        `  --titlebar-background: ${bgSecondaryAlt};`,
        `  --titlebar-background-focused: ${bgSecondary};`,
        `  --status-bar-background: ${bgSecondary};`,
        `  --tab-container-background: ${bgSecondary};`,
        `  --tab-inactive-color: ${bgSecondary};`,
        `  --tab-background-active: ${bgPrimary};`,
        `  --background-modifier-hover: ${hslString(palette.elevated.h, palette.elevated.s, isLight ? clamp(palette.primary.l - 6, 0, 100) : clamp(palette.primary.l + 8, 0, 100), 0.72)};`,
        `  --background-modifier-form-field: ${hslString(palette.primaryAlt.h, palette.primaryAlt.s, palette.primaryAlt.l)};`,
        `  --interactive-normal: ${hslString(palette.elevated.h, palette.elevated.s, palette.elevated.l, btnGlassAlpha)};`,
        `  --interactive-hover: ${hslString(palette.elevated.h, palette.elevated.s, isLight ? clamp(palette.elevated.l - 5, 0, 100) : clamp(palette.elevated.l + 7, 0, 100), Math.min(1, btnGlassAlpha + 0.14))};`,
        `  --nav-item-background-hover: ${hslString(palette.secondary.h, palette.secondary.s, isLight ? clamp(palette.secondary.l - 6, 0, 100) : clamp(palette.secondary.l + 8, 0, 100), 0.65)};`,
        `  --code-background: ${bgPrimaryAlt};`
      );

      // Ensure both sidebars, ribbon, and tab headers accurately follow surface/sidebar variables
      extraBlocks.push(
        `.workspace-split.mod-left-split,
.workspace-split.mod-right-split,
.workspace-split.mod-left-split .workspace-tabs,
.workspace-split.mod-right-split .workspace-tabs,
.workspace-split.mod-left-split .workspace-leaf-content,
.workspace-split.mod-right-split .workspace-leaf-content {
  background-color: var(--background-secondary);
}
.workspace-ribbon.mod-left {
  background-color: var(--ribbon-background);
}`
      );
    }

    // Accent
    if (state.enableAccentCustomization) {
      const aH = Math.round(state.accentHue);
      const aS = Math.round(state.accentSaturation);
      const aL = Math.round(state.accentLightness);
      const aHoverL = isLight ? clamp(aL - 7, 10, 90) : clamp(aL + 7, 10, 92);
      const accentRgb = rgbTriplet(aH, aS, aL);
      rootVars.push(
        `  --accent-h: ${aH} !important;`,
        `  --accent-s: ${aS}% !important;`,
        `  --accent-l: ${aL}% !important;`,
        `  --ctp-accent: ${accentRgb};`,
        `  --color-accent-rgb: ${accentRgb};`,
        `  --color-accent: ${hslString(aH, aS, aL)};`,
        `  --color-accent-1: ${hslString(aH, aS, aHoverL)};`,
        `  --color-accent-2: ${hslString(aH, aS, clamp(aL + 12, 10, 95))};`,
        `  --interactive-accent: ${hslString(aH, aS, aL)};`,
        `  --interactive-accent-hover: ${hslString(aH, aS, aHoverL)};`,
        `  --text-accent: ${computed.textAccent};`,
        `  --text-accent-hover: ${hslString(aH, aS, aHoverL)};`,
        `  --text-selection: ${hslString(aH, aS, aL, 0.28)};`,
        `  --nav-item-background-active: ${hslString(aH, aS, aL, 0.18)};`,
        `  --nav-item-color-active: ${computed.textAccent};`,
        `  --checkbox-color: ${hslString(aH, aS, aL)};`,
        `  --tag-color: ${computed.textAccent};`,
        `  --tag-background: ${hslString(aH, aS, aL, 0.14)};`,
        `  --tag-background-hover: ${hslString(aH, aS, aL, 0.24)};`,
        `  --link-color: ${computed.textAccent};`,
        `  --link-color-hover: ${hslString(aH, aS, aHoverL)};`
      );
    }

    // Foreground & WCAG Contrast — inherit native theme text unless surfaces or manual text are customized
    if (state.enableTextCustomization) {
      const primRgb = rgbTriplet(state.textPrimaryHue, state.textPrimarySaturation, state.textPrimaryLightness);
      const secRgb = rgbTriplet(state.textSecondaryHue, state.textSecondarySaturation, state.textSecondaryLightness);
      rootVars.push(
        `  --text-normal: ${hslString(state.textPrimaryHue, state.textPrimarySaturation, state.textPrimaryLightness)};`,
        `  --text-muted: ${hslString(state.textSecondaryHue, state.textSecondarySaturation, state.textSecondaryLightness)};`,
        `  --text-faint: ${hslString(state.textSecondaryHue, state.textSecondarySaturation, state.textSecondaryLightness, 0.62)};`,
        `  --ctp-text: ${primRgb};`,
        `  --ctp-overlay2: ${secRgb};`,
        `  --ctp-subtext0: ${secRgb};`,
        ...(!state.enableRainbowFolders
          ? [`  --anp-full-rainbow-text-inverted: ${hslString(state.textPrimaryHue, state.textPrimarySaturation, state.textPrimaryLightness)};`]
          : [])
      );
    } else if (state.enableSurfaceCustomization) {
      const parsedText = parseCssColor(computed.textNormal);
      const textTriplet = parsedText ? `${parsedText.r}, ${parsedText.g}, ${parsedText.b}` : isLight ? '58, 45, 36' : '245, 236, 220';
      rootVars.push(
        `  --text-normal: ${computed.textNormal};`,
        `  --text-muted: ${computed.textMuted};`,
        `  --text-faint: ${computed.textFaint};`,
        `  --ctp-text: ${textTriplet};`,
        `  --ctp-overlay2: ${textTriplet};`,
        `  --ctp-subtext0: ${textTriplet};`
      );
    }
    if (state.enableSurfaceCustomization || state.enableAccentCustomization) {
      rootVars.push(
        `  --text-on-accent: ${computed.textOnAccent} !important;`,
        `  --background-modifier-border-focus: ${computed.focusRing};`
      );
    }
    if (state.enableSurfaceCustomization) {
      rootVars.push(`  --text-error: ${computed.dangerColor};`);
    }

    // Borders & Geometry
    if (state.enableGeometryCustomization) {
      const bAlpha = clamp(state.borderOpacity / 100, 0, 1);
      const borderCol =
        state.borderColorMode === 'custom'
          ? hexToRgba(state.borderColor, bAlpha)
          : isLight
            ? `rgba(42, 30, 22, ${bAlpha.toFixed(2)})`
            : `rgba(255, 244, 232, ${bAlpha.toFixed(2)})`;
      const r = Math.round(state.cornerRadius);
      rootVars.push(
        `  --background-modifier-border: ${borderCol};`,
        `  --divider-color: ${borderCol};`,
        `  --divider-width: ${state.borderWidth}px;`,
        `  --radius-s: ${Math.max(0, Math.round(r * 0.55))}px;`,
        `  --radius-m: ${r}px;`,
        `  --radius-l: ${Math.round(r * 1.45)}px;`,
        `  --radius-xl: ${Math.round(r * 1.9)}px;`,
        `  --button-radius: ${Math.max(0, Math.round(r * 0.8))}px;`,
        `  --input-radius: ${Math.max(0, Math.round(r * 0.8))}px;`,
        `  --tag-radius: ${Math.min(999, Math.round(r * 2))}px;`
      );
    } else if (state.enableSurfaceCustomization) {
      const autoBorder = isLight ? 'rgba(42, 30, 22, 0.14)' : 'rgba(255, 244, 232, 0.13)';
      rootVars.push(
        `  --background-modifier-border: ${autoBorder};`,
        `  --divider-color: ${autoBorder};`
      );
    }

    // Typography & Markdown
    if (state.enableTypographyCustomization) {
      if (state.fontInterface) rootVars.push(`  --font-interface: ${state.fontInterface};`);
      if (state.fontText) rootVars.push(`  --font-text: ${state.fontText};`);
      if (state.fontMono) rootVars.push(`  --font-monospace: ${state.fontMono};`);
      rootVars.push(
        // Obsidian sets this (and the accent HSL) inline on <body>; !important is needed to win.
        `  --font-text-size: ${Math.round(state.fontSize)}px !important;`,
        `  --line-height-normal: ${Number(state.lineHeight).toFixed(2)};`,
        `  --file-line-width: ${Math.round(state.lineWidth)}px;`
      );
      rootVars.push(...buildHeadingDeclarations(state));
      if (state.customLinkColor) {
        rootVars.push(
          `  --link-color: ${state.customLinkColor};`,
          `  --link-external-color: ${state.customLinkColor};`
        );
      }
      if (state.customTagColor) {
        rootVars.push(
          `  --tag-color: ${state.customTagColor};`,
          `  --tag-background: ${hexToRgba(state.customTagColor, 0.16)};`
        );
      }
    }

    // Homme Made Optical Bevel & Glass highlight on elevated surfaces
    if (state.enableSurfaceCustomization && bevelRatio > 0) {
      const hi = isLight
        ? `rgba(255, 255, 255, ${clamp(0.55 * bevelRatio, 0, 0.9).toFixed(2)})`
        : `rgba(255, 245, 235, ${clamp(0.18 * bevelRatio, 0, 0.45).toFixed(2)})`;
      const lo = isLight
        ? `rgba(38, 24, 14, ${clamp(0.14 * bevelRatio, 0, 0.35).toFixed(2)})`
        : `rgba(0, 0, 0, ${clamp(0.45 * bevelRatio, 0, 0.75).toFixed(2)})`;
      extraBlocks.push(
        `.modal,
.menu,
.prompt,
.suggestion-container,
.workspace-tab-header.is-active {
  box-shadow: inset 0 1px 0 ${hi}, inset 0 -1px 0 ${lo};
  backdrop-filter: blur(12px) saturate(1.15);
}`
      );
    }

    const backdropCss = buildBackdropCss(state, palette);
    if (backdropCss) extraBlocks.push(backdropCss);

    const rainbowCss = buildRainbowFoldersCss(state, computed);
    if (rainbowCss) extraBlocks.push(rainbowCss);

    const toolbarCss = buildToolbarCss(state);
    if (toolbarCss) extraBlocks.push(toolbarCss);

    const statusBarCss = buildStatusBarCss(state);
    if (statusBarCss) extraBlocks.push(statusBarCss);

    const highlighterCss = buildHighlighterCss(state);
    if (highlighterCss) extraBlocks.push(highlighterCss);

    const embedCss = buildSmartEmbedCss(state);
    if (embedCss) extraBlocks.push(embedCss);

    const packsCss = buildPluginPacksCss(state);
    if (packsCss) extraBlocks.push(packsCss);
  }

  // Inspector per-token overrides always win (placed last in the declaration block)
  if (hasTokenOverrides) {
    for (const [token, val] of overrideEntries) {
      rootVars.push(`  ${token}: ${val};`);
    }
  }

  const blocks = [];
  if (rootVars.length) {
    // Specificity (0,2,1) beats theme selectors like .theme-dark.ctp-mocha (0,2,0) cleanly
    blocks.push(`body.theme-dark.theme-dark, body.theme-light.theme-light, html body {\n${rootVars.join('\n')}\n}`);
  }
  if (extraBlocks.length) {
    blocks.push(...extraBlocks);
  }

  return blocks.join('\n\n');
}

function buildCssSnippet(state, meta = {}) {
  const name = String(meta.name || state.activePreset || 'Custom Theme').trim();
  const css = buildThemeCss(state);
  const header = [
    `/* ==========================================================================`,
    ` * Obsidian Theme Studio Snippet — ${name}`,
    ` * Generated by Homme Made Studios Theme Studio (${new Date().toISOString().slice(0, 10)})`,
    ` * Drop into .obsidian/snippets/ and enable in Settings -> Appearance.`,
    ` * ========================================================================== */`,
    ''
  ].join('\n');
  return header + (css || '/* No active overrides. Enable Theme Studio or edit tokens first. */\n');
}

function applyThemeCss(doc, state) {
  if (!doc || !doc.head) return '';
  const css = buildThemeCss(state);
  let styleEl = doc.getElementById(OWN_STYLE_ID);
  if (!css) {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    return '';
  }
  if (!styleEl) {
    styleEl = doc.createElement('style');
    styleEl.id = OWN_STYLE_ID;
    styleEl.setAttribute('data-source', 'obsidian-theme-studio');
    doc.head.appendChild(styleEl);
  }
  if (styleEl.textContent !== css) {
    styleEl.textContent = css;
  }
  return css;
}

function clearThemeCss(doc) {
  if (!doc) return;
  const styleEl = doc.getElementById(OWN_STYLE_ID);
  if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
}

module.exports = {
  buildThemeCss,
  buildCssSnippet,
  applyThemeCss,
  clearThemeCss
};

};

__otsModules["color-popover.js"] = function(require, module, exports) {
'use strict';

const { clamp, normalizeHex, hexToHsv, hsvToHex } = require('./color.js');
const { createSvgIcon } = require('./icons.js');

const STUDIO_SWATCHES = [
  '#E06A38', '#BD4D28', '#B5332B', '#F0B429', '#6F9B4B', '#4A78A8', '#2AA198',
  '#6C71C4', '#D33682', '#F5EFE5', '#3A2D24', '#1E1814', '#268BD2', '#859900'
];

let activePopover = null;
let activeCleanup = null;

function closeColorPopover() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  if (activePopover && activePopover.parentNode) {
    activePopover.parentNode.removeChild(activePopover);
  }
  activePopover = null;
}

function createNode(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value') node.value = v;
    else node.setAttribute(k, String(v));
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch == null || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
  }
  return node;
}

function openColorPopover(doc, anchorEl, { value, onChange, getLibrary, onRecordRecent, onToggleLibrary }) {
  closeColorPopover();

  const startHex = normalizeHex(value) || '#e06a38';
  let currentHex = startHex;
  // Held separately from the hex so hue survives a trip through black, white or gray
  let hsv = hexToHsv(startHex);

  const pop = createNode(doc, 'div', { className: 'ots-color-pop ots-studio-pop', role: 'dialog', 'aria-label': 'Color picker' });

  const nowHalf = createNode(doc, 'span', { className: 'ots-cp-now' });
  const wasHalf = createNode(doc, 'button', {
    type: 'button',
    className: 'ots-cp-was',
    style: { background: startHex },
    title: `Back to ${startHex.toUpperCase()}`,
    onClick: () => syncUiFromHex(startHex, true, false)
  });
  const hexInput = createNode(doc, 'input', {
    type: 'text',
    className: 'ots-input ots-cp-hex-input',
    maxlength: 7,
    spellcheck: 'false'
  });

  const knob = createNode(doc, 'span', { className: 'ots-cp-knob' });
  const field = createNode(
    doc,
    'div',
    { className: 'ots-cp-field', tabindex: 0, role: 'application', title: 'Drag, or use arrow keys (Shift for bigger steps)' },
    [knob]
  );
  const hueSlider = createNode(doc, 'input', { type: 'range', className: 'ots-cp-hue', min: 0, max: 359, value: 0 });

  const nativeInput = createNode(doc, 'input', { type: 'color', className: 'ots-cp-native-hidden', value: startHex });

  const recentsHost = createNode(doc, 'div', { className: 'ots-cp-grid' });
  const libraryHost = createNode(doc, 'div', { className: 'ots-cp-grid' });
  const studioHost = createNode(doc, 'div', { className: 'ots-cp-grid' });
  const pinBtn = createNode(doc, 'button', {
    type: 'button',
    className: 'ots-btn ots-btn-xs',
    text: 'Save',
    title: 'Save color to library'
  });

  function paint() {
    nowHalf.style.background = currentHex;
    nativeInput.value = currentHex;
    field.style.background = `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex(hsv.h, 100, 100)})`;
    knob.style.left = `${hsv.s}%`;
    knob.style.top = `${100 - hsv.v}%`;
    knob.style.background = currentHex;
    hueSlider.value = String(Math.round(hsv.h) % 360);
  }

  function emit() {
    if (typeof onChange === 'function') onChange(currentHex);
  }

  function commit() {
    if (typeof onRecordRecent === 'function') onRecordRecent(currentHex);
    refreshLibraryState();
  }

  function setHsv(next) {
    hsv = { ...hsv, ...next };
    currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);
    hexInput.value = currentHex.toUpperCase();
    paint();
    emit();
  }

  function syncUiFromHex(hex, send = true, record = false, keepText = false) {
    const clean = normalizeHex(hex);
    if (!clean) return;
    currentHex = clean;
    const next = hexToHsv(clean);
    hsv = next.s ? next : { ...next, h: hsv.h };
    if (!keepText) hexInput.value = clean.toUpperCase();
    paint();
    if (send) emit();
    if (record) commit();
    else refreshLibraryState();
  }

  function makeSwatch(hex, removable = false) {
    const clean = normalizeHex(hex);
    if (!clean) return null;
    const isActive = clean === currentHex;
    const btn = createNode(doc, 'button', {
      type: 'button',
      className: `ots-cp-swatch${isActive ? ' is-active' : ''}`,
      style: { background: clean },
      title: removable ? `${clean.toUpperCase()} (Right-click to remove)` : clean.toUpperCase(),
      onClick: () => syncUiFromHex(clean, true, true)
    });
    if (removable && typeof onToggleLibrary === 'function') {
      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        onToggleLibrary(clean, true);
        refreshLibraryState();
      });
    }
    return btn;
  }

  function fillGrid(host, hexes, removable, emptyText) {
    host.replaceChildren(...hexes.map((hex) => makeSwatch(hex, removable)).filter(Boolean));
    if (!hexes.length) host.appendChild(createNode(doc, 'span', { className: 'ots-hint', text: emptyText }));
  }

  function refreshLibraryState() {
    const lib = typeof getLibrary === 'function' ? getLibrary() : { recentColors: [], colorLibrary: [] };
    const saved = (lib.colorLibrary || []).includes(currentHex);
    pinBtn.textContent = saved ? 'Saved' : 'Save';
    pinBtn.classList.toggle('is-primary', saved);

    fillGrid(recentsHost, (lib.recentColors || []).slice(0, 12), false, 'None yet');
    fillGrid(libraryHost, (lib.colorLibrary || []).slice(0, 18), true, 'Click Save to pin colors');
    fillGrid(studioHost, STUDIO_SWATCHES, false, '');
  }

  const pickAt = (e) => {
    const box = field.getBoundingClientRect();
    if (!box.width || !box.height) return;
    setHsv({
      s: clamp(((e.clientX - box.left) / box.width) * 100, 0, 100),
      v: clamp(100 - ((e.clientY - box.top) / box.height) * 100, 0, 100)
    });
  };
  let dragging = false;
  field.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragging = true;
    field.focus();
    field.setPointerCapture?.(e.pointerId);
    pickAt(e);
  });
  field.addEventListener('pointermove', (e) => {
    if (dragging) pickAt(e);
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    commit();
  };
  field.addEventListener('pointerup', endDrag);
  field.addEventListener('pointercancel', endDrag);
  field.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 1;
    const move = { ArrowLeft: ['s', -step], ArrowRight: ['s', step], ArrowDown: ['v', -step], ArrowUp: ['v', step] }[e.key];
    if (!move) return;
    e.preventDefault();
    const [axis, delta] = move;
    setHsv({ [axis]: clamp(hsv[axis] + delta, 0, 100) });
  });

  hueSlider.addEventListener('input', () => setHsv({ h: Number(hueSlider.value) }));
  hueSlider.addEventListener('change', commit);

  hexInput.addEventListener('focus', () => hexInput.select());
  // Apply as soon as a full code is typed or pasted
  hexInput.addEventListener('input', () => {
    if (/^#?[0-9a-f]{6}$/i.test(hexInput.value.trim())) syncUiFromHex(hexInput.value, true, false, true);
  });
  hexInput.addEventListener('change', () => {
    const parsed = normalizeHex(hexInput.value);
    if (parsed) syncUiFromHex(parsed, true, true);
    else hexInput.value = currentHex.toUpperCase();
  });

  nativeInput.addEventListener('input', () => syncUiFromHex(nativeInput.value, true, false));
  nativeInput.addEventListener('change', () => syncUiFromHex(nativeInput.value, true, true));

  pinBtn.addEventListener('click', () => {
    if (typeof onToggleLibrary === 'function') onToggleLibrary(currentHex, false);
    refreshLibraryState();
  });

  pop.appendChild(
    createNode(doc, 'div', { className: 'ots-cp-top' }, [
      createNode(doc, 'div', { className: 'ots-cp-preview' }, [wasHalf, nowHalf]),
      hexInput,
      createNode(
        doc,
        'button',
        {
          type: 'button',
          className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
          title: 'Close',
          onClick: closeColorPopover
        },
        [createSvgIcon(doc, 'close', 12)]
      )
    ])
  );
  pop.appendChild(field);
  pop.appendChild(hueSlider);
  pop.appendChild(
    createNode(doc, 'div', { className: 'ots-cp-actions' }, [
      pinBtn,
      nativeInput,
      createNode(doc, 'button', {
        type: 'button',
        className: 'ots-btn ots-btn-xs',
        text: 'System picker',
        title: 'Open the macOS color panel (includes an eyedropper)',
        onClick: () => nativeInput.click()
      })
    ])
  );

  pop.appendChild(createNode(doc, 'div', { className: 'ots-cp-sec-lbl', text: 'Recents' }));
  pop.appendChild(recentsHost);
  pop.appendChild(createNode(doc, 'div', { className: 'ots-cp-sec-lbl', text: 'Saved Library' }));
  pop.appendChild(libraryHost);
  pop.appendChild(createNode(doc, 'div', { className: 'ots-cp-sec-lbl', text: 'Studio Palette' }));
  pop.appendChild(studioHost);

  hexInput.value = currentHex.toUpperCase();
  paint();
  refreshLibraryState();
  doc.body.appendChild(pop);

  // Below the anchor if it fits, else above, else pinned inside the viewport
  const rect = anchorEl.getBoundingClientRect();
  const win = doc.defaultView || window;
  const popW = pop.offsetWidth || 272;
  const popH = Math.min(pop.offsetHeight || 460, win.innerHeight - 20);
  const left = Math.max(10, Math.min(win.innerWidth - popW - 10, rect.right - popW));
  let top = rect.bottom + 6;
  if (top + popH > win.innerHeight - 10) {
    top = rect.top - popH - 6 >= 10 ? rect.top - popH - 6 : Math.max(10, win.innerHeight - popH - 10);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;

  const onOutside = (e) => {
    if (!pop.contains(e.target) && !anchorEl.contains(e.target)) closeColorPopover();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closeColorPopover();
  };

  setTimeout(() => {
    doc.addEventListener('pointerdown', onOutside);
    doc.addEventListener('keydown', onKey);
  }, 0);

  activePopover = pop;
  activeCleanup = () => {
    doc.removeEventListener('pointerdown', onOutside);
    doc.removeEventListener('keydown', onKey);
  };
}

module.exports = {
  STUDIO_SWATCHES,
  openColorPopover,
  closeColorPopover
};

};

__otsModules["ui-helpers.js"] = function(require, module, exports) {
'use strict';

const { createSvgIcon } = require('./icons.js');
const { openColorPopover } = require('./color-popover.js');

let colorLibraryBridge = {
  getLibrary: () => ({ recentColors: [], colorLibrary: [] }),
  onRecordRecent: () => {},
  onToggleLibrary: () => {}
};

function setColorLibraryBridge(bridge) {
  if (bridge && typeof bridge === 'object') colorLibraryBridge = bridge;
}

function el(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (k === 'checked' || k === 'disabled' || k === 'value' || k === 'selected') {
      node[k] = v;
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? doc.createTextNode(child) : child);
  }
  return node;
}

function sliderRow(doc, { label, min, max, step = 1, value, format, onInput }) {
  const fmt = format || ((v) => String(v));
  const readout = el(doc, 'span', { className: 'ots-val', text: fmt(value) });
  const input = el(doc, 'input', {
    type: 'range',
    className: 'ots-range',
    min,
    max,
    step,
    value
  });
  input.addEventListener('input', () => {
    const num = Number(input.value);
    readout.textContent = fmt(num);
    onInput(num);
  });
  return el(doc, 'label', { className: 'ots-slider-row' }, [
    el(doc, 'div', { className: 'ots-row-head' }, [
      el(doc, 'span', { className: 'ots-row-label', text: label }),
      readout
    ]),
    input
  ]);
}

function toggleRow(doc, { label, hint, checked, onChange }) {
  const input = el(doc, 'input', { type: 'checkbox', className: 'ots-check', checked });
  input.addEventListener('change', () => onChange(Boolean(input.checked)));
  return el(doc, 'label', { className: 'ots-toggle-row' }, [
    el(doc, 'div', { className: 'ots-toggle-copy' }, [
      el(doc, 'span', { className: 'ots-row-label', text: label }),
      hint ? el(doc, 'span', { className: 'ots-hint', text: hint }) : null
    ]),
    el(doc, 'span', { className: 'ots-switch' }, [
      input,
      el(doc, 'span', { className: 'ots-switch-track' })
    ])
  ]);
}

function segmentedControl(doc, options, current, onSelect) {
  return el(
    doc,
    'div',
    { className: 'ots-seg' },
    options.map((o) =>
      el(
        doc,
        'button',
        {
          type: 'button',
          className: `ots-btn${o.value === current ? ' is-active' : ''}`,
          // Obsidian turns aria-label into a tooltip, so only name buttons without visible text
          title: o.icon ? o.title || o.label || '' : null,
          'aria-label': o.icon ? o.title || o.label || String(o.value) : null,
          onClick: () => onSelect(o.value)
        },
        o.icon ? [createSvgIcon(doc, o.icon, 13)] : [o.label]
      )
    )
  );
}

function colorRow(doc, { label, value, onInput, allowClear, onClear }) {
  const hasVal = /^#[0-9a-f]{6}$/i.test(String(value || ''));
  // Updated on every pick so reopening the picker starts from the latest color
  let current = hasVal ? value.toLowerCase() : '#e06a38';
  const swatch = el(doc, 'span', {
    className: `ots-swatch-chip${hasVal ? '' : ' is-auto'}`,
    style: hasVal ? { background: current } : null
  });
  const hexLabel = el(doc, 'code', { className: 'ots-hex', text: hasVal ? current.toUpperCase() : 'Auto' });

  const trigger = el(
    doc,
    'button',
    {
      type: 'button',
      className: 'ots-color-trigger',
      title: 'Change color',
      onClick: () => {
        openColorPopover(doc, trigger, {
          value: current,
          onChange: (hex) => {
            current = hex;
            swatch.classList.remove('is-auto');
            swatch.style.background = hex;
            hexLabel.textContent = hex.toUpperCase();
            onInput(hex);
          },
          getLibrary: () => colorLibraryBridge.getLibrary(),
          onRecordRecent: (hex) => colorLibraryBridge.onRecordRecent(hex),
          onToggleLibrary: (hex, removeOnly) => colorLibraryBridge.onToggleLibrary(hex, removeOnly)
        });
      }
    },
    [
      swatch,
      el(doc, 'span', { className: 'ots-color-copy' }, [
        el(doc, 'span', { className: 'ots-row-label', text: label }),
        hexLabel
      ])
    ]
  );

  return el(doc, 'div', { className: 'ots-color-row' }, [
    trigger,
    allowClear && value
      ? el(
          doc,
          'button',
          {
            type: 'button',
            className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
            title: 'Reset to auto',
            'aria-label': 'Reset to auto',
            onClick: () => onClear && onClear()
          },
          [createSvgIcon(doc, 'reset', 12)]
        )
      : null
  ]);
}

function section(doc, title, children, badgeText) {
  return el(doc, 'section', { className: 'ots-section' }, [
    el(doc, 'div', { className: 'ots-section-head' }, [
      el(doc, 'h4', { className: 'ots-section-title', text: title }),
      badgeText ? el(doc, 'span', { className: 'ots-badge', text: badgeText }) : null
    ]),
    el(doc, 'div', { className: 'ots-section-body' }, children)
  ]);
}

function collapsibleFolder(doc, {
  title,
  subtitle,
  badge,
  accentBadge,
  swatches = [],
  open = false,
  onToggle,
  children = []
}) {
  const details = el(doc, 'details', { className: 'ots-folder' });
  details.open = Boolean(open);

  const swatchNodes = swatches.slice(0, 4).map((hex) =>
    el(doc, 'span', { className: 'ots-folder-swatch', style: { background: hex } })
  );

  const summary = el(doc, 'summary', { className: 'ots-folder-head' }, [
    el(doc, 'div', { className: 'ots-folder-left' }, [
      el(doc, 'span', { className: 'ots-folder-chevron', 'aria-hidden': 'true' }, [
        createSvgIcon(doc, 'chevron-right', 13)
      ]),
      el(doc, 'div', { className: 'ots-folder-titles' }, [
        el(doc, 'span', { className: 'ots-folder-title', text: title }),
        subtitle ? el(doc, 'span', { className: 'ots-folder-sub', text: subtitle }) : null
      ])
    ]),
    el(doc, 'div', { className: 'ots-folder-right' }, [
      swatchNodes.length ? el(doc, 'span', { className: 'ots-folder-swatches' }, swatchNodes) : null,
      accentBadge ? el(doc, 'span', { className: 'ots-badge is-accent', text: accentBadge }) : null,
      badge ? el(doc, 'span', { className: 'ots-badge', text: badge }) : null
    ])
  ]);

  details.appendChild(summary);
  details.appendChild(el(doc, 'div', { className: 'ots-folder-body' }, children));

  if (typeof onToggle === 'function') {
    details.addEventListener('toggle', () => onToggle(details.open));
  }
  return details;
}

function downscaleImageFile(doc, file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1440;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = doc.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => resolve('');
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

module.exports = {
  el,
  sliderRow,
  toggleRow,
  segmentedControl,
  colorRow,
  setColorLibraryBridge,
  section,
  collapsibleFolder,
  downscaleImageFile
};

};

__otsModules["tab-presets.js"] = function(require, module, exports) {
'use strict';

const { el, segmentedControl, collapsibleFolder } = require('./ui-helpers.js');
const { createSvgIcon } = require('./icons.js');
const { HOMME_PRESETS, SOLARIZED_ACCENTS, PRESETS, applyPreset } = require('./presets.js');
const { hexToHsl, hslToHex } = require('./color.js');

function getThemeSwatches(appearance) {
  if (!appearance) return ['#1e1915', '#e06a38'];
  const surf = hslToHex(appearance.glassHue ?? 25, appearance.glassSaturation ?? 30, appearance.glassLightness ?? 14);
  const acc = hslToHex(appearance.accentHue ?? 18, appearance.accentSaturation ?? 73, appearance.accentLightness ?? 55);
  return [surf, acc];
}

function renderPresetsTab(doc, ctx) {
  const {
    state,
    snapshot,
    uiState,
    isFolderOpen,
    setFolderOpen,
    patchState,
    replaceState,
    switchTab,
    onRescan,
    onAdoptLive,
    onSaveTheme,
    onDeleteTheme,
    onApplySaved,
    onTweakSaved,
    onExportSnippet,
    onCopyCss,
    onExportJson,
    onImportJson,
    render
  } = ctx;

  // 1. Live Obsidian Run Banner + Collapsible Palette Sampler
  const detectedSwatches = (snapshot?.palette || []).slice(0, 14);
  const swatchButtons = detectedSwatches.map((sw) =>
    el(doc, 'button', {
      type: 'button',
      className: 'ots-live-swatch',
      style: { background: sw.hex },
      title: `${sw.hex.toUpperCase()} (${sw.sampleToken}) — Click to use as Accent`,
      'aria-label': `Use ${sw.hex} as accent`,
      onClick: () => {
        const hsl = hexToHsl(sw.hex);
        patchState(
          {
            customizationEnabled: true,
            enableAccentCustomization: true,
            activePreset: 'custom',
            accentHue: Math.round(hsl.h),
            accentSaturation: Math.round(hsl.s),
            accentLightness: Math.min(84, Math.max(18, Math.round(hsl.l))),
            dotColor: sw.hex
          },
          { rerender: true }
        );
      }
    })
  );

  const liveRunFolder = collapsibleFolder(doc, {
    title: snapshot?.activeThemeName || 'Obsidian Default',
    subtitle: `${snapshot?.isDark ? 'Dark' : 'Light'} · ${snapshot?.totalTokens || 0} tokens · ${snapshot?.enabledSnippets?.length || 0} snippets`,
    swatches: detectedSwatches.slice(0, 4).map((s) => s.hex),
    open: isFolderOpen('themes-run', false),
    onToggle: (open) => setFolderOpen('themes-run', open),
    children: [
      swatchButtons.length
        ? el(doc, 'div', { className: 'ots-field' }, [
            el(doc, 'span', { className: 'ots-hint', text: 'Detected live palette (click any swatch to set Accent):' }),
            el(doc, 'div', { className: 'ots-swatch-strip' }, swatchButtons)
          ])
        : null,
      el(doc, 'div', { className: 'ots-btn-row' }, [
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn is-primary',
          text: 'Adopt & Tweak Live',
          title: 'Seed sliders from the currently running Obsidian theme and open Customize',
          onClick: onAdoptLive
        }),
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn',
          text: 'Rescan',
          onClick: onRescan
        })
      ])
    ]
  });

  // 2. My Custom Themes (with Tweak action on every saved theme)
  const nameInput = el(doc, 'input', {
    type: 'text',
    className: 'ots-input',
    placeholder: 'Save current look as…',
    maxlength: 48
  });

  const saveForm = el(
    doc,
    'form',
    {
      className: 'ots-save-form',
      onSubmit: (e) => {
        e.preventDefault();
        if (onSaveTheme(nameInput.value)) {
          nameInput.value = '';
        }
      }
    },
    [
      nameInput,
      el(doc, 'button', { type: 'submit', className: 'ots-btn', text: 'Save' })
    ]
  );

  const savedList = el(
    doc,
    'div',
    { className: 'ots-saved-list' },
    state.savedThemes.length
      ? state.savedThemes.map((t) => {
          const [surfHex, accHex] = getThemeSwatches(t.appearance);
          const isActive = state.activeCustomThemeId === t.id;
          return el(doc, 'div', { className: `ots-saved-chip${isActive ? ' is-active' : ''}` }, [
            el(
              doc,
              'button',
              {
                type: 'button',
                className: `ots-preset-btn ots-saved-apply${isActive ? ' is-active' : ''}`,
                title: `Apply "${t.name}"`,
                onClick: () => onApplySaved(t.id)
              },
              [
                el(doc, 'span', { className: 'ots-dual-swatch' }, [
                  el(doc, 'span', { style: { background: surfHex } }),
                  el(doc, 'span', { style: { background: accHex } })
                ]),
                el(doc, 'span', { className: 'ots-saved-name', text: t.name })
              ]
            ),
            el(doc, 'button', {
              type: 'button',
              className: 'ots-btn ots-btn-xs',
              text: 'Tweak',
              title: `Open "${t.name}" in Customize to tweak and update`,
              onClick: () => onTweakSaved(t.id)
            }),
            el(
              doc,
              'button',
              {
                type: 'button',
                className: 'ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn',
                title: `Delete "${t.name}"`,
                'aria-label': `Delete ${t.name}`,
                onClick: () => onDeleteTheme(t.id)
              },
              [createSvgIcon(doc, 'close', 12)]
            )
          ]);
        })
      : [
          el(doc, 'span', {
            className: 'ots-hint',
            text: 'Save any palette or custom tweak below to build your reusable theme library.'
          })
        ]
  );

  const customThemesFolder = collapsibleFolder(doc, {
    title: 'My Custom Themes',
    badge: `${state.savedThemes.length}/24`,
    open: isFolderOpen('themes-custom', true),
    onToggle: (open) => setFolderOpen('themes-custom', open),
    children: [savedList, saveForm]
  });

  // 3. Built-in Homme Made & Solarized Palettes, shown as swatch cards
  const presetCard = (key, name, title = name) => {
    const p = PRESETS[key];
    const active = state.customizationEnabled && state.activePreset === key && !state.activeCustomThemeId;
    return el(
      doc,
      'button',
      {
        type: 'button',
        className: `ots-card${active ? ' is-active' : ''}`,
        'aria-pressed': active ? 'true' : 'false',
        title: `Apply ${title}`,
        onClick: () => replaceState(applyPreset(state, key), { rerender: true })
      },
      [
        el(doc, 'span', { className: 'ots-card-color', style: { background: p.swatch } }),
        el(doc, 'span', { className: 'ots-card-name', text: name }),
        el(doc, 'span', { className: 'ots-card-code', text: p.swatch.toUpperCase() })
      ]
    );
  };

  const hommeGrid = el(
    doc,
    'div',
    { className: 'ots-card-grid' },
    Object.entries(HOMME_PRESETS).map(([key, p]) => presetCard(key, p.label))
  );

  const solMode = uiState.solarizedMode || (snapshot?.isDark === false ? 'light' : 'dark');
  const solGrid = el(
    doc,
    'div',
    { className: 'ots-card-grid' },
    Object.keys(SOLARIZED_ACCENTS).map((accent) => {
      const key = `solarized-${solMode}-${accent}`;
      return presetCard(key, accent.charAt(0).toUpperCase() + accent.slice(1), PRESETS[key].label);
    })
  );

  const palettesFolder = collapsibleFolder(doc, {
    title: 'Homme Made & Solarized',
    badge: '23',
    open: isFolderOpen('themes-palettes', true),
    onToggle: (open) => setFolderOpen('themes-palettes', open),
    children: [
      hommeGrid,
      el(doc, 'div', { className: 'ots-sol-head' }, [
        el(doc, 'span', { className: 'ots-row-label', text: 'Solarized' }),
        segmentedControl(
          doc,
          [
            { label: 'Dark', value: 'dark' },
            { label: 'Light', value: 'light' }
          ],
          solMode,
          (mode) => {
            uiState.solarizedMode = mode;
            render();
          }
        )
      ]),
      solGrid,
      el(doc, 'button', {
        type: 'button',
        className: 'ots-btn ots-btn-full',
        text: 'Open in Customize',
        onClick: () => switchTab('customize')
      })
    ]
  });

  // 4. Export & Import
  const jsonInput = el(doc, 'input', {
    type: 'file',
    accept: '.json,application/json',
    style: { display: 'none' }
  });
  jsonInput.addEventListener('change', async () => {
    const file = jsonInput.files && jsonInput.files[0];
    if (!file) return;
    const text = await file.text();
    onImportJson(text);
    jsonInput.value = '';
  });

  const exportFolder = collapsibleFolder(doc, {
    title: 'Export & Backup',
    subtitle: 'Obsidian CSS snippets & JSON',
    open: isFolderOpen('themes-export', false),
    onToggle: (open) => setFolderOpen('themes-export', open),
    children: [
      jsonInput,
      el(doc, 'div', { className: 'ots-btn-row ots-btn-wrap' }, [
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn is-primary',
          text: 'Save CSS Snippet',
          title: 'Write standalone .css file directly into .obsidian/snippets/',
          onClick: onExportSnippet
        }),
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn',
          text: 'Copy CSS',
          onClick: onCopyCss
        }),
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn',
          text: 'Export JSON',
          onClick: onExportJson
        }),
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn',
          text: 'Import JSON',
          onClick: () => jsonInput.click()
        })
      ])
    ]
  });

  return el(doc, 'div', { className: 'ots-stack' }, [
    liveRunFolder,
    customThemesFolder,
    palettesFolder,
    exportFolder
  ]);
}

module.exports = { renderPresetsTab };

};

__otsModules["tab-surfaces.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, colorRow, collapsibleFolder } = require('./ui-helpers.js');
const { hslToHex, hexToHsl } = require('./color.js');
const { computeObsidianColors, checkManualText, AA_TEXT, AA_UI } = require('./contrast.js');

function renderContrastCard(doc, state) {
  const computed = computeObsidianColors(state);
  const pill = (label, ratio, min) => {
    const pass = ratio >= min;
    return el(doc, 'div', { className: `ots-wcag-pill ${pass ? 'is-pass' : 'is-warn'}` }, [
      el(doc, 'span', { text: label }),
      el(doc, 'strong', { text: `${ratio.toFixed(1)}:1` })
    ]);
  };
  return el(doc, 'div', { className: 'ots-wcag-grid', 'data-ots-wcag': '1' }, [
    pill('Body Text', computed.ratios.text, AA_TEXT),
    pill('Muted', computed.ratios.muted, AA_TEXT),
    pill('On Accent', computed.ratios.onAccent, AA_TEXT),
    pill('Accent UI', computed.ratios.accent, AA_UI)
  ]);
}

function buildSurfaceFolders(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;
  const wcagHost = el(doc, 'div', {}, [renderContrastCard(doc, state)]);

  const refreshWcag = (nextState) => {
    wcagHost.replaceChildren(renderContrastCard(doc, nextState));
  };

  // Preserves activeCustomThemeId so tweaking a saved custom theme stays linked for 1-click Update!
  const liveSurfacePatch = (patch) => {
    const next = patchState(
      {
        customizationEnabled: true,
        enableSurfaceCustomization: true,
        activePreset: state.activeCustomThemeId ? state.activePreset : 'custom',
        ...patch
      },
      { rerender: false }
    );
    refreshWcag(next);
  };

  const liveAccentPatch = (patch) => {
    const next = patchState(
      {
        customizationEnabled: true,
        enableAccentCustomization: true,
        activePreset: state.activeCustomThemeId ? state.activePreset : 'custom',
        ...patch
      },
      { rerender: false }
    );
    refreshWcag(next);
  };

  const surfaceHex = hslToHex(state.glassHue, state.glassSaturation, state.glassLightness);
  const sidebarHex = hslToHex(state.sidebarHue, state.glassSaturation, Math.max(4, state.glassLightness - state.surfaceContrast));
  const accentHex = hslToHex(state.accentHue, state.accentSaturation, state.accentLightness);

  const surfaceFolder = collapsibleFolder(doc, {
    title: 'Surfaces & Glass',
    swatches: [surfaceHex, sidebarHex],
    accentBadge: state.customizationEnabled && state.enableSurfaceCustomization ? 'Custom' : null,
    badge: state.customizationEnabled && state.enableSurfaceCustomization ? null : 'Inherited',
    open: isFolderOpen('cust-surfaces', true),
    onToggle: (open) => setFolderOpen('cust-surfaces', open),
    children: [
      toggleRow(doc, {
        label: 'Customize Surfaces',
        hint: 'Off = inherit your running Obsidian theme backgrounds',
        checked: state.enableSurfaceCustomization,
        onChange: (enableSurfaceCustomization) =>
          patchState(
            { customizationEnabled: enableSurfaceCustomization ? true : state.customizationEnabled, enableSurfaceCustomization },
            { rerender: true }
          )
      }),
      sliderRow(doc, {
        label: 'Surface Hue',
        min: 0,
        max: 360,
        step: 1,
        value: state.glassHue,
        format: (v) => `${v}°`,
        onInput: (glassHue) => liveSurfacePatch(state.linkSidebarHue ? { glassHue, sidebarHue: glassHue } : { glassHue })
      }),
      sliderRow(doc, {
        label: 'Surface Saturation',
        min: 0,
        max: 100,
        step: 1,
        value: state.glassSaturation,
        format: (v) => `${v}%`,
        onInput: (glassSaturation) => liveSurfacePatch({ glassSaturation })
      }),
      sliderRow(doc, {
        label: 'Surface Lightness',
        min: 4,
        max: 96,
        step: 1,
        value: state.glassLightness,
        format: (v) => `${v}%`,
        onInput: (glassLightness) => liveSurfacePatch({ glassLightness })
      }),
      sliderRow(doc, {
        label: 'Surface Depth Contrast',
        min: 0,
        max: 16,
        step: 1,
        value: state.surfaceContrast,
        format: (v) => `${v}%`,
        onInput: (surfaceContrast) => liveSurfacePatch({ surfaceContrast })
      }),
      sliderRow(doc, {
        label: 'Elevated Glass Opacity',
        min: 10,
        max: 100,
        step: 1,
        value: state.glassOpacity,
        format: (v) => `${v}%`,
        onInput: (glassOpacity) => liveSurfacePatch({ glassOpacity })
      }),
      sliderRow(doc, {
        label: 'Optical Bevel Depth',
        min: 0,
        max: 140,
        step: 1,
        value: state.bevelStrength,
        format: (v) => `${v}%`,
        onInput: (bevelStrength) => liveSurfacePatch({ bevelStrength })
      }),
      sliderRow(doc, {
        label: 'Button Glass Opacity',
        min: 15,
        max: 100,
        step: 1,
        value: state.buttonGlassOpacity,
        format: (v) => `${v}%`,
        onInput: (buttonGlassOpacity) => liveSurfacePatch({ buttonGlassOpacity })
      }),
      toggleRow(doc, {
        label: 'Link Sidebar Hue to Editor',
        hint: 'Unlink for two-tone sidebar/editor split',
        checked: state.linkSidebarHue,
        onChange: (linkSidebarHue) =>
          patchState(
            {
              customizationEnabled: true,
              enableSurfaceCustomization: true,
              linkSidebarHue,
              sidebarHue: linkSidebarHue ? state.glassHue : state.sidebarHue
            },
            { rerender: true }
          )
      }),
      !state.linkSidebarHue
        ? sliderRow(doc, {
            label: 'Sidebar Hue',
            min: 0,
            max: 360,
            step: 1,
            value: state.sidebarHue,
            format: (v) => `${v}°`,
            onInput: (sidebarHue) => liveSurfacePatch({ sidebarHue })
          })
        : null
    ]
  });

  const accentFolder = collapsibleFolder(doc, {
    title: 'Accent & Interactive',
    swatches: [accentHex],
    accentBadge: state.customizationEnabled && state.enableAccentCustomization ? 'Custom' : null,
    badge: state.customizationEnabled && state.enableAccentCustomization ? null : 'Inherited',
    open: isFolderOpen('cust-accent', true),
    onToggle: (open) => setFolderOpen('cust-accent', open),
    children: [
      toggleRow(doc, {
        label: 'Customize Accent Color',
        checked: state.enableAccentCustomization,
        onChange: (enableAccentCustomization) =>
          patchState(
            { customizationEnabled: enableAccentCustomization ? true : state.customizationEnabled, enableAccentCustomization },
            { rerender: true }
          )
      }),
      state.enableAccentCustomization
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            colorRow(doc, {
              label: 'Quick Hex Picker',
              value: accentHex,
              onInput: (hex) => {
                const hsl = hexToHsl(hex);
                patchState(
                  {
                    customizationEnabled: true,
                    enableAccentCustomization: true,
                    activePreset: state.activeCustomThemeId ? state.activePreset : 'custom',
                    accentHue: Math.round(hsl.h),
                    accentSaturation: Math.round(hsl.s),
                    accentLightness: Math.min(88, Math.max(12, Math.round(hsl.l)))
                  },
                  { rerender: true }
                );
              }
            }),
            sliderRow(doc, {
              label: 'Accent Hue',
              min: 0,
              max: 360,
              step: 1,
              value: state.accentHue,
              format: (v) => `${v}°`,
              onInput: (accentHue) => liveAccentPatch({ accentHue })
            }),
            sliderRow(doc, {
              label: 'Accent Saturation',
              min: 0,
              max: 100,
              step: 1,
              value: state.accentSaturation,
              format: (v) => `${v}%`,
              onInput: (accentSaturation) => liveAccentPatch({ accentSaturation })
            }),
            sliderRow(doc, {
              label: 'Accent Lightness',
              min: 12,
              max: 88,
              step: 1,
              value: state.accentLightness,
              format: (v) => `${v}%`,
              onInput: (accentLightness) => liveAccentPatch({ accentLightness })
            })
          ])
        : null
    ]
  });

  const manualPrimary = state.enableTextCustomization ? checkManualText(state, 'Primary') : null;
  const manualSecondary = state.enableTextCustomization ? checkManualText(state, 'Secondary') : null;

  const textFolder = collapsibleFolder(doc, {
    title: 'Text & WCAG Contrast',
    badge: state.enableTextCustomization ? 'Manual' : 'WCAG AA',
    accentBadge: state.enableTextCustomization ? 'Custom' : null,
    open: isFolderOpen('cust-text', false),
    onToggle: (open) => setFolderOpen('cust-text', open),
    children: [
      wcagHost,
      toggleRow(doc, {
        label: 'Manual Text Colors',
        hint: 'Off = inherit theme ink or auto-solve WCAG AA',
        checked: state.enableTextCustomization,
        onChange: (enableTextCustomization) =>
          patchState(
            { customizationEnabled: enableTextCustomization ? true : state.customizationEnabled, enableTextCustomization },
            { rerender: true }
          )
      }),
      state.enableTextCustomization
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            colorRow(doc, {
              label: `Primary Ink (${manualPrimary.ratio}:1)`,
              value: hslToHex(state.textPrimaryHue, state.textPrimarySaturation, state.textPrimaryLightness),
              onInput: (hex) => {
                const hsl = hexToHsl(hex);
                patchState(
                  {
                    customizationEnabled: true,
                    textPrimaryHue: Math.round(hsl.h),
                    textPrimarySaturation: Math.round(hsl.s),
                    textPrimaryLightness: Math.round(hsl.l)
                  },
                  { rerender: true }
                );
              }
            }),
            !manualPrimary.pass && manualPrimary.fixed
              ? el(doc, 'button', {
                  type: 'button',
                  className: 'ots-btn ots-btn-warn',
                  text: `Fix Primary Contrast (${manualPrimary.ratio}:1 → AA 4.5:1)`,
                  onClick: () =>
                    patchState(
                      {
                        textPrimaryHue: manualPrimary.fixed.h,
                        textPrimarySaturation: manualPrimary.fixed.s,
                        textPrimaryLightness: manualPrimary.fixed.l
                      },
                      { rerender: true }
                    )
                })
              : null,
            colorRow(doc, {
              label: `Muted Ink (${manualSecondary.ratio}:1)`,
              value: hslToHex(state.textSecondaryHue, state.textSecondarySaturation, state.textSecondaryLightness),
              onInput: (hex) => {
                const hsl = hexToHsl(hex);
                patchState(
                  {
                    customizationEnabled: true,
                    textSecondaryHue: Math.round(hsl.h),
                    textSecondarySaturation: Math.round(hsl.s),
                    textSecondaryLightness: Math.round(hsl.l)
                  },
                  { rerender: true }
                );
              }
            }),
            !manualSecondary.pass && manualSecondary.fixed
              ? el(doc, 'button', {
                  type: 'button',
                  className: 'ots-btn ots-btn-warn',
                  text: `Fix Muted Contrast (${manualSecondary.ratio}:1 → AA 4.5:1)`,
                  onClick: () =>
                    patchState(
                      {
                        textSecondaryHue: manualSecondary.fixed.h,
                        textSecondarySaturation: manualSecondary.fixed.s,
                        textSecondaryLightness: manualSecondary.fixed.l
                      },
                      { rerender: true }
                    )
                })
              : null
          ])
        : null
    ]
  });

  return [surfaceFolder, accentFolder, textFolder];
}

module.exports = { buildSurfaceFolders };

};

__otsModules["tab-rainbow.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, segmentedControl, colorRow, collapsibleFolder } = require('./ui-helpers.js');
const { computeRainbowPalette } = require('./rainbow-folders.js');

function renderPreviewStrip(doc, state) {
  const slots = computeRainbowPalette(state);
  const alpha = Math.max(0.18, Math.min(1, (state.rainbowOpacity ?? 34) / 100));
  return el(
    doc,
    'div',
    { className: 'ots-rainbow-strip', title: 'Live 11-folder hue & tint progression' },
    slots.map((slot) =>
      el(doc, 'span', {
        className: 'ots-rainbow-chip',
        style: {
          background:
            state.rainbowStyle === 'text'
              ? 'transparent'
              : `rgba(${slot.rgb}, ${state.rainbowStyle === 'accent-bar' ? Math.min(0.35, alpha * 0.6) : alpha})`,
          borderColor: `rgb(${slot.rgb})`,
          borderLeftWidth: state.rainbowStyle === 'accent-bar' ? '3px' : '1px'
        },
        title: `Folder #${slot.index + 1}: ${slot.hex.toUpperCase()}`
      })
    )
  );
}

function buildRainbowFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;
  const slots = computeRainbowPalette(state);
  const previewHost = el(doc, 'div', {}, [renderPreviewStrip(doc, state)]);

  const refreshPreview = (nextState) => {
    previewHost.replaceChildren(renderPreviewStrip(doc, nextState));
  };

  const livePatch = (patch) => {
    const next = patchState(
      { customizationEnabled: true, enableRainbowFolders: true, ...patch },
      { rerender: false }
    );
    refreshPreview(next);
  };

  const rerenderPatch = (patch) =>
    patchState(
      { customizationEnabled: true, enableRainbowFolders: true, ...patch },
      { rerender: true }
    );

  const harmonyLabelMap = {
    analogous: 'Analogous',
    monochrome: 'Monochrome',
    homme: 'Homme Earth',
    spectrum: 'Spectrum',
    native: 'Theme Native'
  };

  return collapsibleFolder(doc, {
    title: 'Rainbow Folders',
    swatches: [slots[0].hex, slots[3].hex, slots[6].hex, slots[9].hex],
    accentBadge: state.enableRainbowFolders ? harmonyLabelMap[state.rainbowHarmony] || 'Custom' : null,
    badge: state.enableRainbowFolders ? null : 'Inherited',
    open: isFolderOpen('cust-rainbow', false),
    onToggle: (open) => setFolderOpen('cust-rainbow', open),
    children: [
      toggleRow(doc, {
        label: 'Customize Rainbow Folders',
        hint: 'Builds on AnuPpuccin rainbow folders & works on any theme',
        checked: state.enableRainbowFolders,
        onChange: (enableRainbowFolders) =>
          patchState(
            {
              customizationEnabled: enableRainbowFolders ? true : state.customizationEnabled,
              enableRainbowFolders
            },
            { rerender: true }
          )
      }),
      previewHost,
      state.enableRainbowFolders
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Folder Style' }),
              segmentedControl(
                doc,
                [
                  { label: 'Tinted Pills', value: 'pills' },
                  { label: 'Accent Bar', value: 'accent-bar' },
                  { label: 'Text & Icon', value: 'text' }
                ],
                state.rainbowStyle,
                (rainbowStyle) => rerenderPatch({ rainbowStyle })
              )
            ]),
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Hue & Tint Harmony' }),
              segmentedControl(
                doc,
                [
                  { label: 'Analog', value: 'analogous' },
                  { label: 'Mono', value: 'monochrome' },
                  { label: 'Earth', value: 'homme' },
                  { label: 'Full', value: 'spectrum' },
                  { label: 'Theme', value: 'native' }
                ],
                state.rainbowHarmony,
                (rainbowHarmony) => rerenderPatch({ rainbowHarmony })
              )
            ]),
            state.rainbowHarmony !== 'native'
              ? el(doc, 'div', { className: 'ots-stack-tight' }, [
                  toggleRow(doc, {
                    label: 'Anchor to Active Accent Hue',
                    hint: 'Shifts folder harmony automatically with your theme accent',
                    checked: state.rainbowFollowAccent,
                    onChange: (rainbowFollowAccent) => rerenderPatch({ rainbowFollowAccent })
                  }),
                  !state.rainbowFollowAccent
                    ? sliderRow(doc, {
                        label: 'Base Start Hue',
                        min: 0,
                        max: 360,
                        step: 1,
                        value: state.rainbowStartHue,
                        format: (v) => `${v}°`,
                        onInput: (rainbowStartHue) => livePatch({ rainbowStartHue })
                      })
                    : null,
                  state.rainbowHarmony === 'analogous'
                    ? sliderRow(doc, {
                        label: 'Hue Spread',
                        min: 15,
                        max: 360,
                        step: 5,
                        value: state.rainbowSpread,
                        format: (v) => `${v}°`,
                        onInput: (rainbowSpread) => livePatch({ rainbowSpread })
                      })
                    : null,
                  sliderRow(doc, {
                    label: 'Tint Saturation',
                    min: 5,
                    max: 100,
                    step: 1,
                    value: state.rainbowSaturation,
                    format: (v) => `${v}%`,
                    onInput: (rainbowSaturation) => livePatch({ rainbowSaturation })
                  }),
                  sliderRow(doc, {
                    label: 'Tint Lightness',
                    min: 18,
                    max: 86,
                    step: 1,
                    value: state.rainbowLightness,
                    format: (v) => `${v}%`,
                    onInput: (rainbowLightness) => livePatch({ rainbowLightness })
                  })
                ])
              : null,
            state.rainbowStyle !== 'text'
              ? sliderRow(doc, {
                  label: 'Folder Fill Opacity',
                  min: 8,
                  max: 100,
                  step: 2,
                  value: state.rainbowOpacity,
                  format: (v) => `${v}%`,
                  onInput: (rainbowOpacity) => livePatch({ rainbowOpacity })
                })
              : null,
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Folder Text & Icon Color' }),
              segmentedControl(
                doc,
                [
                  { label: 'Auto WCAG', value: 'auto' },
                  { label: 'Theme Ink', value: 'theme' },
                  { label: 'Custom', value: 'custom' }
                ],
                state.rainbowTextMode,
                (rainbowTextMode) => rerenderPatch({ rainbowTextMode })
              )
            ]),
            state.rainbowTextMode === 'custom'
              ? colorRow(doc, {
                  label: 'Custom Folder Text',
                  value: state.rainbowTextColor,
                  onInput: (rainbowTextColor) => livePatch({ rainbowTextColor })
                })
              : null,
            toggleRow(doc, {
              label: 'Subfolders Inherit Parent Color',
              checked: state.rainbowInheritSubfolders,
              onChange: (rainbowInheritSubfolders) => rerenderPatch({ rainbowInheritSubfolders })
            })
          ])
        : null
    ]
  });
}

module.exports = { buildRainbowFolder };

};

__otsModules["tab-toolbar.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, segmentedControl, colorRow, collapsibleFolder } = require('./ui-helpers.js');
const { HIGHLIGHT_PENS, HIGHLIGHT_STYLES } = require('./highlighter.js');

function buildToolbarFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen, onApplySwissToolbar, onRestoreToolbar } = ctx;

  const live = (patch) =>
    patchState({ customizationEnabled: true, enableToolbarCustomization: true, ...patch }, { rerender: false });
  const rerenderPatch = (patch) =>
    patchState({ customizationEnabled: true, enableToolbarCustomization: true, ...patch }, { rerender: true });

  const layoutLabels = {
    floating: 'Floating',
    docked: 'Docked',
    'rail-left': 'Left Rail',
    'rail-right': 'Right Rail',
    'free-float': 'Free Float'
  };

  return collapsibleFolder(doc, {
    title: 'Editor Toolbar',
    subtitle: 'Live style indicator, hoverable & draggable',
    accentBadge: state.enableToolbarCustomization ? layoutLabels[state.toolbarLayout] || 'Active' : null,
    badge: state.enableToolbarCustomization ? null : 'Default',
    open: isFolderOpen('cust-toolbar', false),
    onToggle: (open) => setFolderOpen('cust-toolbar', open),
    children: [
      toggleRow(doc, {
        label: 'Enable Typist Toolbar',
        hint: 'Frosted glass pill, hairline dividers, drag & resize',
        checked: state.enableToolbarCustomization,
        onChange: (enableToolbarCustomization) =>
          patchState(
            {
              customizationEnabled: enableToolbarCustomization ? true : state.customizationEnabled,
              enableToolbarCustomization
            },
            { rerender: true }
          )
      }),
      state.enableToolbarCustomization
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            toggleRow(doc, {
              label: 'Live Typing Style Indicator',
              hint: 'Shows Paragraph / Heading 1–6 & active Bold/Italic as you type',
              checked: state.toolbarLiveIndicator,
              onChange: (toolbarLiveIndicator) => rerenderPatch({ toolbarLiveIndicator })
            }),
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Streamline Layout' }),
              segmentedControl(
                doc,
                [
                  { label: 'Float', value: 'floating' },
                  { label: 'Dock', value: 'docked' },
                  { label: 'Left', value: 'rail-left' },
                  { label: 'Right', value: 'rail-right' },
                  { label: 'Free', value: 'free-float' }
                ],
                state.toolbarLayout,
                (toolbarLayout) =>
                  rerenderPatch({
                    toolbarLayout,
                    toolbarOrientation:
                      toolbarLayout === 'rail-left' || toolbarLayout === 'rail-right'
                        ? 'vertical'
                        : toolbarLayout === 'free-float'
                          ? state.toolbarOrientation
                          : 'horizontal'
                  })
              )
            ]),
            state.toolbarLayout === 'free-float'
              ? el(doc, 'div', { className: 'ots-stack-tight' }, [
                  el(doc, 'div', { className: 'ots-field' }, [
                    el(doc, 'span', { className: 'ots-row-label', text: 'Free Float Orientation' }),
                    segmentedControl(
                      doc,
                      [
                        { label: 'Horizontal', value: 'horizontal' },
                        { label: 'Vertical', value: 'vertical' }
                      ],
                      state.toolbarOrientation,
                      (toolbarOrientation) => rerenderPatch({ toolbarOrientation })
                    )
                  ]),
                  sliderRow(doc, {
                    label: 'Palette Wrap Width',
                    min: 0,
                    max: 900,
                    step: 20,
                    value: state.toolbarMaxWidth,
                    format: (v) => (v === 0 ? 'Single line' : `${v}px`),
                    onInput: (toolbarMaxWidth) => live({ toolbarMaxWidth })
                  }),
                  el(doc, 'button', {
                    type: 'button',
                    className: 'ots-btn ots-btn-xs',
                    text: 'Snap Back to Centered Floating Pill',
                    onClick: () =>
                      rerenderPatch({
                        toolbarLayout: 'floating',
                        toolbarOrientation: 'horizontal',
                        toolbarMaxWidth: 0
                      })
                  })
                ])
              : null,
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Hover Behavior' }),
              segmentedControl(
                doc,
                [
                  { label: 'Always On', value: 'always' },
                  { label: 'Quiet Hover', value: 'quiet' },
                  { label: 'Edge Peek', value: 'peek' }
                ],
                state.toolbarHoverMode,
                (toolbarHoverMode) => rerenderPatch({ toolbarHoverMode })
              )
            ]),
            sliderRow(doc, {
              label: 'Icon Size',
              min: 13,
              max: 22,
              step: 1,
              value: state.toolbarIconSize,
              format: (v) => `${v}px`,
              onInput: (toolbarIconSize) => live({ toolbarIconSize })
            }),
            sliderRow(doc, {
              label: 'Toolbar Scale',
              min: 78,
              max: 135,
              step: 2,
              value: Math.round((state.toolbarScale || 1) * 100),
              format: (v) => `${v}%`,
              onInput: (pct) => live({ toolbarScale: Number((pct / 100).toFixed(2)) })
            }),
            sliderRow(doc, {
              label: 'Bar Glass Opacity',
              min: 12,
              max: 100,
              step: 2,
              value: state.toolbarGlassOpacity,
              format: (v) => `${v}%`,
              onInput: (toolbarGlassOpacity) => live({ toolbarGlassOpacity })
            }),
            sliderRow(doc, {
              label: 'Bar Corner Radius',
              min: 0,
              max: 24,
              step: 1,
              value: state.toolbarRadius,
              format: (v) => `${v}px`,
              onInput: (toolbarRadius) => live({ toolbarRadius })
            }),
            el(doc, 'span', {
              className: 'ots-hint',
              text: 'Tip: Drag the grip handle or bar padding anywhere · Double-click the grip to flip Horizontal / Vertical · Drag the corner handle to resize.'
            })
          ])
        : null,
      el(doc, 'div', { className: 'ots-btn-row ots-btn-wrap' }, [
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn is-primary',
          text: 'Apply Typist Icons & Groups',
          title: 'Backs up your current editing-toolbar layout and installs Phosphor Light (MIT) icons + 7 grouped clusters',
          onClick: onApplySwissToolbar
        }),
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn',
          text: 'Restore Original',
          title: 'Restore your backed-up editing-toolbar commands',
          onClick: onRestoreToolbar
        })
      ])
    ]
  });
}

function buildStatusBarFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;
  const rerenderPatch = (patch) =>
    patchState({ customizationEnabled: true, enableStatusBarCleanup: true, ...patch }, { rerender: true });

  const labels = { pill: 'Glass Pill', minimal: 'Minimal', hidden: 'Hidden' };

  return collapsibleFolder(doc, {
    title: 'Status Bar',
    subtitle: 'Tidy word count, sync & plugin badges',
    accentBadge: state.enableStatusBarCleanup ? labels[state.statusBarStyle] || 'Clean' : null,
    badge: state.enableStatusBarCleanup ? null : 'Default',
    open: isFolderOpen('cust-statusbar', false),
    onToggle: (open) => setFolderOpen('cust-statusbar', open),
    children: [
      toggleRow(doc, {
        label: 'Clean Up Bottom-Right Status Bar',
        hint: 'Uniform spacing, tabular numbers & removes clunky widget boxes',
        checked: state.enableStatusBarCleanup,
        onChange: (enableStatusBarCleanup) =>
          patchState(
            {
              customizationEnabled: enableStatusBarCleanup ? true : state.customizationEnabled,
              enableStatusBarCleanup
            },
            { rerender: true }
          )
      }),
      state.enableStatusBarCleanup
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Status Bar Style' }),
              segmentedControl(
                doc,
                [
                  { label: 'Glass Pill', value: 'pill' },
                  { label: 'Minimal', value: 'minimal' },
                  { label: 'Hidden', value: 'hidden' }
                ],
                state.statusBarStyle,
                (statusBarStyle) => rerenderPatch({ statusBarStyle })
              )
            ]),
            state.statusBarStyle !== 'hidden'
              ? toggleRow(doc, {
                  label: 'Quiet Until Hover',
                  hint: 'Stays faint while writing and brightens on hover',
                  checked: state.statusBarQuietHover,
                  onChange: (statusBarQuietHover) => rerenderPatch({ statusBarQuietHover })
                })
              : null,
            state.statusBarStyle !== 'hidden'
              ? toggleRow(doc, {
                  label: 'Compact Readout',
                  hint: 'Hides redundant character count & backlink noise',
                  checked: state.statusBarCompact,
                  onChange: (statusBarCompact) => rerenderPatch({ statusBarCompact })
                })
              : null
          ])
        : null
    ]
  });
}

function buildHighlighterFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;
  const live = (patch) =>
    patchState({ customizationEnabled: true, enableHighlighterStudio: true, ...patch }, { rerender: false });
  const rerenderPatch = (patch) =>
    patchState({ customizationEnabled: true, enableHighlighterStudio: true, ...patch }, { rerender: true });

  const styleLabels = { marker: 'Marker', pill: 'Pill', sweep: 'Sweep', tint: 'Tint', glow: 'Glow' };

  return collapsibleFolder(doc, {
    title: 'Highlighter Studio',
    subtitle: 'Editorial marker pens & glass picker on toolbar',
    swatches: HIGHLIGHT_PENS.slice(0, 4).map((p) => p.hex),
    accentBadge: state.enableHighlighterStudio ? styleLabels[state.highlighterStyle] || 'Marker' : null,
    badge: state.enableHighlighterStudio ? null : 'Default',
    open: isFolderOpen('cust-highlighter', false),
    onToggle: (open) => setFolderOpen('cust-highlighter', open),
    children: [
      toggleRow(doc, {
        label: 'Enable Editorial Highlighter',
        hint: 'Upgrades ==highlights== & adds frosted-glass Pen Picker to the toolbar',
        checked: state.enableHighlighterStudio,
        onChange: (enableHighlighterStudio) =>
          patchState(
            {
              customizationEnabled: enableHighlighterStudio ? true : state.customizationEnabled,
              enableHighlighterStudio
            },
            { rerender: true }
          )
      }),
      state.enableHighlighterStudio
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Marker Style' }),
              segmentedControl(
                doc,
                HIGHLIGHT_STYLES.map((s) => ({ label: s.label, value: s.id })),
                state.highlighterStyle,
                (highlighterStyle) => rerenderPatch({ highlighterStyle })
              )
            ]),
            colorRow(doc, {
              label: 'Default ==Highlight== Ink',
              value: state.highlighterDefaultColor,
              onInput: (highlighterDefaultColor) => live({ highlighterDefaultColor })
            }),
            sliderRow(doc, {
              label: 'Ink Intensity',
              min: 14,
              max: 85,
              step: 2,
              value: state.highlighterIntensity,
              format: (v) => `${v}%`,
              onInput: (highlighterIntensity) => live({ highlighterIntensity })
            }),
            el(doc, 'span', {
              className: 'ots-hint',
              text: 'Click the Highlight Color icon on the Editor Toolbar to open the 8-pen glass Highlighter Studio.'
            })
          ])
        : null
    ]
  });
}

module.exports = { buildToolbarFolder, buildStatusBarFolder, buildHighlighterFolder };

};

__otsModules["tab-embeds.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, segmentedControl, collapsibleFolder } = require('./ui-helpers.js');

function buildSmartEmbedsFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;

  const live = (patch) => patchState(patch, { rerender: false });
  const rerenderPatch = (patch) => patchState(patch, { rerender: true });

  const triggerLabels = {
    hover: 'Hover Peek',
    'mod-hover': '⌘/Ctrl + Hover',
    off: 'Command Only'
  };

  return collapsibleFolder(doc, {
    title: 'Smart Link Embeds',
    subtitle: 'Floating iframe peek for inline links — zero Markdown clutter',
    accentBadge: state.enableSmartLinkEmbeds ? triggerLabels[state.smartEmbedTrigger] || 'Active' : null,
    badge: state.enableSmartLinkEmbeds ? null : 'Off',
    open: isFolderOpen('cust-embeds', false),
    onToggle: (open) => setFolderOpen('cust-embeds', open),
    children: [
      toggleRow(doc, {
        label: 'Enable Smart Inline Link Embeds',
        hint: 'Auto-resolves YouTube, Vimeo, Loom, Figma, Spotify, Docs, media & web pages',
        checked: state.enableSmartLinkEmbeds,
        onChange: (enableSmartLinkEmbeds) => rerenderPatch({ enableSmartLinkEmbeds })
      }),
      state.enableSmartLinkEmbeds
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Peek Trigger' }),
              segmentedControl(
                doc,
                [
                  { label: 'Hover', value: 'hover' },
                  { label: '⌘/Ctrl+Hover', value: 'mod-hover' },
                  { label: 'Command Only', value: 'off' }
                ],
                state.smartEmbedTrigger,
                (smartEmbedTrigger) => rerenderPatch({ smartEmbedTrigger })
              )
            ]),
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Inline Link Style' }),
              segmentedControl(
                doc,
                [
                  { label: 'Theme Default', value: 'inherit' },
                  { label: 'Editorial', value: 'editorial' },
                  { label: 'Clean Pill', value: 'pill' }
                ],
                state.smartEmbedInlineStyle,
                (smartEmbedInlineStyle) =>
                  patchState(
                    {
                      customizationEnabled: smartEmbedInlineStyle !== 'inherit' ? true : state.customizationEnabled,
                      smartEmbedInlineStyle
                    },
                    { rerender: true }
                  )
              )
            ]),
            toggleRow(doc, {
              label: 'Smart Webview for Websites',
              hint: 'Uses desktop Webview for general web pages (loads GitHub, Notion, docs) and iframe for media embeds',
              checked: state.smartEmbedUseWebview,
              onChange: (smartEmbedUseWebview) => rerenderPatch({ smartEmbedUseWebview })
            }),
            state.smartEmbedTrigger !== 'off'
              ? sliderRow(doc, {
                  label: 'Hover Delay',
                  min: 120,
                  max: 900,
                  step: 20,
                  value: state.smartEmbedHoverDelay,
                  format: (v) => `${v}ms`,
                  onInput: (smartEmbedHoverDelay) => live({ smartEmbedHoverDelay })
                })
              : null,
            sliderRow(doc, {
              label: 'Frame Width',
              min: 340,
              max: 860,
              step: 20,
              value: state.smartEmbedWidth,
              format: (v) => `${v}px`,
              onInput: (smartEmbedWidth) => live({ smartEmbedWidth })
            }),
            sliderRow(doc, {
              label: 'Frame Height',
              min: 220,
              max: 680,
              step: 20,
              value: state.smartEmbedHeight,
              format: (v) => `${v}px`,
              onInput: (smartEmbedHeight) => live({ smartEmbedHeight })
            }),
            sliderRow(doc, {
              label: 'Web Page Zoom',
              min: 55,
              max: 115,
              step: 5,
              value: state.smartEmbedZoom,
              format: (v) => `${v}%`,
              onInput: (smartEmbedZoom) => live({ smartEmbedZoom })
            }),
            el(doc, 'span', {
              className: 'ots-hint',
              text: 'Tip: Click the Pin icon (or drag the header) to keep an embed floating while you write. Also available via Command Palette: "Peek / Smart Embed Link Under Cursor".'
            })
          ])
        : null
    ]
  });
}

module.exports = { buildSmartEmbedsFolder };

};

__otsModules["tab-plugins.js"] = function(require, module, exports) {
'use strict';

const { el, toggleRow, collapsibleFolder } = require('./ui-helpers.js');
const { PLUGIN_PACK_META } = require('./plugin-packs.js');

function buildPluginPolishFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen, enabledPlugins } = ctx;
  const installedSet = enabledPlugins instanceof Set ? enabledPlugins : new Set();

  // Only surface packs that are either core/universal or actually installed in this vault
  // (keeps Theme Studio 100% independent of Mosaix, Kanban, etc.)
  const visiblePacks = PLUGIN_PACK_META.filter((pack) => {
    if (pack.alwaysAvailable) return true;
    if (installedSet.size === 0) return true; // Fallback when plugin list unavailable
    return pack.pluginIds.some((id) => installedSet.has(id)) || Boolean(state[pack.key]);
  });

  const activeCount = visiblePacks.filter((p) => Boolean(state[p.key])).length;

  return collapsibleFolder(doc, {
    title: 'Plugin Polish',
    subtitle: 'Calendar-inspired editorial styling for companion plugins',
    accentBadge: activeCount > 0 ? `${activeCount} active` : null,
    badge: activeCount === 0 ? 'Optional' : null,
    open: isFolderOpen('cust-plugins', false),
    onToggle: (open) => setFolderOpen('cust-plugins', open),
    children: [
      el(doc, 'div', { className: 'ots-subbar' }, [
        el(doc, 'span', {
          className: 'ots-hint',
          text: 'Leaves native & Mosaix calendars untouched'
        }),
        el(doc, 'div', { className: 'ots-btn-row' }, [
          el(doc, 'button', {
            type: 'button',
            className: 'ots-btn ots-btn-ghost ots-btn-xs',
            text: activeCount === visiblePacks.length ? 'All Off' : 'Enable All',
            onClick: () => {
              const turnOn = activeCount < visiblePacks.length;
              const patch = turnOn ? { customizationEnabled: true } : {};
              for (const pack of visiblePacks) patch[pack.key] = turnOn;
              patchState(patch, { rerender: true });
            }
          })
        ])
      ]),
      ...visiblePacks.map((pack) =>
        toggleRow(doc, {
          label: pack.label,
          hint: pack.hint,
          checked: Boolean(state[pack.key]),
          onChange: (checked) =>
            patchState(
              {
                customizationEnabled: checked ? true : state.customizationEnabled,
                [pack.key]: checked
              },
              { rerender: true }
            )
        })
      )
    ]
  });
}

module.exports = { buildPluginPolishFolder };

};

__otsModules["tab-pomodoro.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, segmentedControl, colorRow, collapsibleFolder } = require('./ui-helpers.js');

function buildPomodoroFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen, onOpenPomodoro } = ctx;

  const live = (patch) => patchState(patch, { rerender: false });
  const rerenderPatch = (patch) => patchState(patch, { rerender: true });

  const colorLabels = {
    accent: 'Theme Accent',
    classic: 'Classic Red',
    custom: 'Custom'
  };

  const isDefaultLook = state.pomoStyle !== 'minimal' && state.pomoColorMode === 'accent';
  const lookLabel = state.pomoStyle === 'minimal' ? 'Minimal' : colorLabels[state.pomoColorMode] || 'Tomato';

  return collapsibleFolder(doc, {
    title: 'Pomodoro Timer',
    subtitle: 'Tactile Helvetica tomato dial, custom color & audio',
    accentBadge: isDefaultLook ? null : lookLabel,
    open: isFolderOpen('cust-pomodoro', false),
    onToggle: (open) => setFolderOpen('cust-pomodoro', open),
    children: [
      el(doc, 'div', { className: 'ots-field' }, [
        el(doc, 'span', { className: 'ots-row-label', text: 'Sidebar Style' }),
        segmentedControl(
          doc,
          [
            { label: 'Tomato Dial', value: 'tomato' },
            { label: 'Minimal', value: 'minimal' }
          ],
          state.pomoStyle || 'tomato',
          (pomoStyle) => rerenderPatch({ pomoStyle })
        )
      ]),
      el(doc, 'div', { className: 'ots-field' }, [
        el(doc, 'span', { className: 'ots-row-label', text: 'Tomato Color' }),
        segmentedControl(
          doc,
          [
            { label: 'Theme Accent', value: 'accent' },
            { label: 'Classic Red', value: 'classic' },
            { label: 'Custom', value: 'custom' }
          ],
          state.pomoColorMode || 'accent',
          (pomoColorMode) => rerenderPatch({ pomoColorMode })
        )
      ]),
      state.pomoColorMode === 'custom'
        ? colorRow(doc, {
            label: 'Custom Tomato Color',
            value: state.pomoCustomColor || '#e63b2e',
            onInput: (pomoCustomColor) => live({ pomoCustomColor, pomoColorMode: 'custom' })
          })
        : null,
      el(doc, 'div', { className: 'ots-field' }, [
        el(doc, 'span', { className: 'ots-row-label', text: 'Mechanical Audio' }),
        segmentedControl(
          doc,
          [
            { label: 'Ticks + Bell', value: 'full' },
            { label: 'Bell Only', value: 'bell' },
            { label: 'Muted', value: 'mute' }
          ],
          state.pomoTickSound || 'full',
          (pomoTickSound) => rerenderPatch({ pomoTickSound, pomoSound: pomoTickSound !== 'mute' })
        )
      ]),
      el(doc, 'div', { className: 'ots-field' }, [
        el(doc, 'span', { className: 'ots-row-label', text: 'Widget Surface' }),
        segmentedControl(
          doc,
          [
            { label: 'Matte Card', value: 'card' },
            { label: 'Clear', value: 'clear' }
          ],
          state.pomoBgMode || 'card',
          (pomoBgMode) => rerenderPatch({ pomoBgMode })
        )
      ]),
      sliderRow(doc, {
        label: 'Focus Preset',
        min: 5,
        max: 60,
        step: 1,
        value: state.pomoFocusMin || 25,
        format: (v) => `${v}m`,
        onInput: (pomoFocusMin) => live({ pomoFocusMin })
      }),
      sliderRow(doc, {
        label: 'Short Break Preset',
        min: 1,
        max: 25,
        step: 1,
        value: state.pomoShortMin || 5,
        format: (v) => `${v}m`,
        onInput: (pomoShortMin) => live({ pomoShortMin })
      }),
      sliderRow(doc, {
        label: 'Long Break Preset',
        min: 5,
        max: 45,
        step: 1,
        value: state.pomoLongMin || 15,
        format: (v) => `${v}m`,
        onInput: (pomoLongMin) => live({ pomoLongMin })
      }),
      sliderRow(doc, {
        label: 'Deep Focus Preset',
        min: 15,
        max: 60,
        step: 5,
        value: state.pomoDeepMin || 45,
        format: (v) => `${v}m`,
        onInput: (pomoDeepMin) => live({ pomoDeepMin })
      }),
      toggleRow(doc, {
        label: 'Show Pomodoro Pill in Status Bar',
        hint: 'Click the bottom-right pill to pop up the timer · Right-click to Start/Pause',
        checked: state.pomoShowStatusBar !== false,
        onChange: (pomoShowStatusBar) => rerenderPatch({ pomoShowStatusBar })
      }),
      toggleRow(doc, {
        label: 'Pin Pomodoro in Right Sidebar',
        hint: 'Automatically docks & pins the Pomodoro tab in Obsidian’s right sidebar',
        checked: state.pomoPinRightSidebar !== false,
        onChange: (pomoPinRightSidebar) => {
          rerenderPatch({ pomoPinRightSidebar });
          if (pomoPinRightSidebar && onOpenPomodoro) onOpenPomodoro();
        }
      }),
      toggleRow(doc, {
        label: 'Dock Mini Strip in Theme Studio',
        hint: 'Shows a 1-row timer at the bottom of Theme Studio while a session is running or paused',
        checked: state.pomoSidebarStrip !== false,
        onChange: (pomoSidebarStrip) => rerenderPatch({ pomoSidebarStrip })
      }),
      onOpenPomodoro
        ? el(doc, 'button', {
            type: 'button',
            className: 'ots-btn is-primary ots-btn-full',
            text: 'Open Pomodoro Sidebar Pane',
            onClick: onOpenPomodoro
          })
        : null
    ]
  });
}

module.exports = { buildPomodoroFolder };

};

__otsModules["tab-backdrop.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, segmentedControl, colorRow, collapsibleFolder, downscaleImageFile } = require('./ui-helpers.js');

function buildBackdropFolders(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;
  const live = (patch) => patchState({ customizationEnabled: true, ...patch }, { rerender: false });
  const rerenderPatch = (patch) => patchState({ customizationEnabled: true, ...patch }, { rerender: true });

  const backdropControls = [
    segmentedControl(
      doc,
      [
        { label: 'None', value: 'none' },
        { label: 'Dots', value: 'dots' },
        { label: 'Solid', value: 'solid' },
        { label: 'Grad', value: 'gradient' },
        { label: 'Image', value: 'image' }
      ],
      state.backgroundType,
      (backgroundType) => rerenderPatch({ backgroundType })
    )
  ];

  if (state.backgroundType === 'dots') {
    backdropControls.push(
      colorRow(doc, {
        label: 'Dot Color',
        value: state.dotColor,
        onInput: (dotColor) => live({ dotColor })
      }),
      sliderRow(doc, {
        label: 'Dot Grid Spacing',
        min: 10,
        max: 40,
        step: 2,
        value: state.dotSize,
        format: (v) => `${v}px`,
        onInput: (dotSize) => live({ dotSize })
      }),
      sliderRow(doc, {
        label: 'Dot Opacity',
        min: 4,
        max: 80,
        step: 2,
        value: Math.round(state.dotOpacity * 100),
        format: (v) => `${v}%`,
        onInput: (pct) => live({ dotOpacity: pct / 100 })
      })
    );
  } else if (state.backgroundType === 'solid') {
    backdropControls.push(
      colorRow(doc, {
        label: 'Editor Canvas Color',
        value: state.solidColor,
        onInput: (solidColor) => live({ solidColor })
      })
    );
  } else if (state.backgroundType === 'gradient') {
    backdropControls.push(
      colorRow(doc, {
        label: 'Gradient Start',
        value: state.gradientColor1,
        onInput: (gradientColor1) => live({ gradientColor1 })
      }),
      colorRow(doc, {
        label: 'Gradient End',
        value: state.gradientColor2,
        onInput: (gradientColor2) => live({ gradientColor2 })
      }),
      el(doc, 'div', { className: 'ots-field' }, [
        el(doc, 'span', { className: 'ots-row-label', text: 'Gradient Direction' }),
        segmentedControl(
          doc,
          [
            { icon: 'arrow-br', title: 'Diagonal bottom-right', value: 'to bottom right' },
            { icon: 'arrow-down', title: 'Top to bottom', value: 'to bottom' },
            { icon: 'arrow-right', title: 'Left to right', value: 'to right' },
            { icon: 'arrow-tr', title: 'Diagonal top-right', value: '45deg' }
          ],
          state.gradientDirection,
          (gradientDirection) => rerenderPatch({ gradientDirection })
        )
      ])
    );
  } else if (state.backgroundType === 'image') {
    const fileInput = el(doc, 'input', {
      type: 'file',
      accept: 'image/*',
      style: { display: 'none' }
    });
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const dataUrl = await downscaleImageFile(doc, f);
      if (dataUrl) rerenderPatch({ backgroundImage: dataUrl });
    });
    backdropControls.push(
      fileInput,
      el(doc, 'div', { className: 'ots-btn-row' }, [
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn is-primary',
          text: state.backgroundImage ? 'Change Wallpaper…' : 'Choose Wallpaper…',
          onClick: () => fileInput.click()
        }),
        state.backgroundImage
          ? el(doc, 'button', {
              type: 'button',
              className: 'ots-btn',
              text: 'Clear',
              onClick: () => rerenderPatch({ backgroundImage: '' })
            })
          : null
      ]),
      sliderRow(doc, {
        label: 'Wallpaper Visibility',
        min: 5,
        max: 85,
        step: 5,
        value: Math.round(state.imageOpacity * 100),
        format: (v) => `${v}%`,
        onInput: (pct) => live({ imageOpacity: pct / 100 })
      })
    );
  }

  const canvasFolder = collapsibleFolder(doc, {
    title: 'Canvas Backdrop',
    accentBadge: state.backgroundType !== 'none' ? state.backgroundType : null,
    badge: state.backgroundType === 'none' ? 'Native' : null,
    open: isFolderOpen('cust-canvas', false),
    onToggle: (open) => setFolderOpen('cust-canvas', open),
    children: backdropControls
  });

  const geometryFolder = collapsibleFolder(doc, {
    title: 'Borders & Corner Radii',
    accentBadge: state.enableGeometryCustomization ? `${state.cornerRadius}px` : null,
    badge: state.enableGeometryCustomization ? null : 'Inherited',
    open: isFolderOpen('cust-geometry', false),
    onToggle: (open) => setFolderOpen('cust-geometry', open),
    children: [
      toggleRow(doc, {
        label: 'Customize Borders & Corners',
        hint: 'Overrides --radius-*, --divider-width, and border alpha',
        checked: state.enableGeometryCustomization,
        onChange: (enableGeometryCustomization) =>
          patchState(
            { customizationEnabled: enableGeometryCustomization ? true : state.customizationEnabled, enableGeometryCustomization },
            { rerender: true }
          )
      }),
      state.enableGeometryCustomization
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            sliderRow(doc, {
              label: 'Corner Radius Scale',
              min: 0,
              max: 24,
              step: 1,
              value: state.cornerRadius,
              format: (v) => `${v}px`,
              onInput: (cornerRadius) => live({ cornerRadius })
            }),
            sliderRow(doc, {
              label: 'Divider Width',
              min: 0,
              max: 4,
              step: 1,
              value: state.borderWidth,
              format: (v) => `${v}px`,
              onInput: (borderWidth) => live({ borderWidth })
            }),
            sliderRow(doc, {
              label: 'Border Opacity',
              min: 0,
              max: 100,
              step: 2,
              value: state.borderOpacity,
              format: (v) => `${v}%`,
              onInput: (borderOpacity) => live({ borderOpacity })
            }),
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Border Color Mode' }),
              segmentedControl(
                doc,
                [
                  { label: 'Auto Adaptive', value: 'auto' },
                  { label: 'Custom Color', value: 'custom' }
                ],
                state.borderColorMode,
                (borderColorMode) => rerenderPatch({ borderColorMode })
              )
            ]),
            state.borderColorMode === 'custom'
              ? colorRow(doc, {
                  label: 'Border Tint',
                  value: state.borderColor,
                  onInput: (borderColor) => live({ borderColor })
                })
              : null
          ])
        : null
    ]
  });

  return [canvasFolder, geometryFolder];
}

module.exports = { buildBackdropFolders };

};

__otsModules["tab-typography.js"] = function(require, module, exports) {
'use strict';

const { el, sliderRow, toggleRow, segmentedControl, colorRow, collapsibleFolder } = require('./ui-helpers.js');

const FONT_STACKS = [
  { label: 'Theme Default', iface: '', text: '', mono: '' },
  {
    label: 'Editorial Serif',
    iface: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
    text: '"Iowan Old Style", "New York", Georgia, serif',
    mono: '"JetBrains Mono", "SF Mono", ui-monospace, monospace'
  },
  {
    label: 'Clean Sans',
    iface: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
    text: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
    mono: '"SF Mono", ui-monospace, Menlo, monospace'
  },
  {
    label: 'Studio Mono',
    iface: '"SF Mono", "JetBrains Mono", ui-monospace, monospace',
    text: '"SF Mono", "JetBrains Mono", ui-monospace, monospace',
    mono: '"SF Mono", "JetBrains Mono", ui-monospace, monospace'
  }
];

function buildTypographyFolder(doc, ctx) {
  const { state, patchState, isFolderOpen, setFolderOpen } = ctx;
  // Kept across picks: live() does not re-render, so `state` goes stale.
  const headingColors = { ...state.headingColors };
  const live = (patch) => patchState({ customizationEnabled: true, ...patch }, { rerender: false });
  const rerenderPatch = (patch) => patchState({ customizationEnabled: true, ...patch }, { rerender: true });

  const fontField = (label, key, placeholder) => {
    const input = el(doc, 'input', {
      type: 'text',
      className: 'ots-input',
      value: state[key] || '',
      placeholder
    });
    input.addEventListener('change', () => live({ [key]: input.value.trim() }));
    return el(doc, 'label', { className: 'ots-field' }, [
      el(doc, 'span', { className: 'ots-row-label', text: label }),
      input
    ]);
  };

  const quickStacks = el(
    doc,
    'div',
    { className: 'ots-btn-row ots-btn-wrap' },
    FONT_STACKS.map((stack) =>
      el(doc, 'button', {
        type: 'button',
        className: 'ots-btn ots-btn-xs',
        text: stack.label,
        onClick: () =>
          rerenderPatch({
            enableTypographyCustomization: true,
            fontInterface: stack.iface,
            fontText: stack.text,
            fontMono: stack.mono
          })
      })
    )
  );

  return collapsibleFolder(doc, {
    title: 'Typography & Markdown',
    accentBadge: state.enableTypographyCustomization ? `${state.fontSize}px` : null,
    badge: state.enableTypographyCustomization ? null : 'Inherited',
    open: isFolderOpen('cust-typography', false),
    onToggle: (open) => setFolderOpen('cust-typography', open),
    children: [
      toggleRow(doc, {
        label: 'Customize Fonts, Headings & Links',
        hint: 'Off = inherit your running Obsidian typography',
        checked: state.enableTypographyCustomization,
        onChange: (enableTypographyCustomization) =>
          patchState(
            { customizationEnabled: enableTypographyCustomization ? true : state.customizationEnabled, enableTypographyCustomization },
            { rerender: true }
          )
      }),
      state.enableTypographyCustomization
        ? el(doc, 'div', { className: 'ots-stack-tight' }, [
            el(doc, 'span', { className: 'ots-hint', text: 'Quick font pairings:' }),
            quickStacks,
            fontField('Interface Font', 'fontInterface', 'Theme default'),
            fontField('Editor / Note Font', 'fontText', 'Theme default'),
            fontField('Monospace / Code Font', 'fontMono', 'Theme default'),
            sliderRow(doc, {
              label: 'Base Text Size',
              min: 12,
              max: 24,
              step: 1,
              value: state.fontSize,
              format: (v) => `${v}px`,
              onInput: (fontSize) => live({ fontSize })
            }),
            sliderRow(doc, {
              label: 'Line Height',
              min: 1.2,
              max: 2.0,
              step: 0.05,
              value: state.lineHeight,
              format: (v) => Number(v).toFixed(2),
              onInput: (lineHeight) => live({ lineHeight })
            }),
            sliderRow(doc, {
              label: 'Readable Line Length',
              min: 500,
              max: 1200,
              step: 20,
              value: state.lineWidth,
              format: (v) => `${v}px`,
              onInput: (lineWidth) => live({ lineWidth })
            }),
            el(doc, 'div', { className: 'ots-field' }, [
              el(doc, 'span', { className: 'ots-row-label', text: 'Heading Colors' }),
              segmentedControl(
                doc,
                [
                  { label: 'Inherit', value: 'inherit' },
                  { label: 'Accent', value: 'accent' },
                  { label: 'Cascade', value: 'cascade' },
                  { label: 'Custom', value: 'custom' }
                ],
                state.headingMode,
                (headingMode) => rerenderPatch({ headingMode })
              )
            ]),
            state.headingMode === 'custom'
              ? el(
                  doc,
                  'div',
                  { className: 'ots-stack-tight' },
                  [1, 2, 3, 4, 5, 6].map((n) =>
                    colorRow(doc, {
                      label: `Heading ${n} (H${n})`,
                      value: state.headingColors[`h${n}`],
                      onInput: (hex) =>
                        live({
                          headingColors: Object.assign(headingColors, { [`h${n}`]: hex })
                        })
                    })
                  )
                )
              : null,
            colorRow(doc, {
              label: 'Custom Link Color',
              value: state.customLinkColor,
              allowClear: true,
              onInput: (customLinkColor) => live({ customLinkColor }),
              onClear: () => rerenderPatch({ customLinkColor: '' })
            }),
            colorRow(doc, {
              label: 'Custom Tag Color',
              value: state.customTagColor,
              allowClear: true,
              onInput: (customTagColor) => live({ customTagColor }),
              onClear: () => rerenderPatch({ customTagColor: '' })
            })
          ])
        : null
    ]
  });
}

module.exports = { buildTypographyFolder };

};

__otsModules["tab-customize.js"] = function(require, module, exports) {
'use strict';

const { el } = require('./ui-helpers.js');
const { buildSurfaceFolders } = require('./tab-surfaces.js');
const { buildRainbowFolder } = require('./tab-rainbow.js');
const { buildToolbarFolder, buildStatusBarFolder, buildHighlighterFolder } = require('./tab-toolbar.js');
const { buildSmartEmbedsFolder } = require('./tab-embeds.js');
const { buildPluginPolishFolder } = require('./tab-plugins.js');
const { buildPomodoroFolder } = require('./tab-pomodoro.js');
const { buildBackdropFolders } = require('./tab-backdrop.js');
const { buildTypographyFolder } = require('./tab-typography.js');

const CUSTOMIZE_FOLDER_KEYS = [
  'cust-surfaces',
  'cust-accent',
  'cust-toolbar',
  'cust-highlighter',
  'cust-embeds',
  'cust-pomodoro',
  'cust-plugins',
  'cust-statusbar',
  'cust-rainbow',
  'cust-text',
  'cust-canvas',
  'cust-geometry',
  'cust-typography'
];

function renderCustomizeTab(doc, ctx) {
  const { isFolderOpen, setFolderOpen, render, onAdoptLive } = ctx;
  const anyClosed = CUSTOMIZE_FOLDER_KEYS.some((k) => !isFolderOpen(k, false));

  const toolbar = el(doc, 'div', { className: 'ots-subbar' }, [
    el(doc, 'button', {
      type: 'button',
      className: 'ots-btn ots-btn-ghost ots-btn-xs',
      text: 'Sync from theme',
      title: 'Re-seed sliders from your currently running Obsidian theme',
      onClick: onAdoptLive
    }),
    el(doc, 'button', {
      type: 'button',
      className: 'ots-btn ots-btn-ghost ots-btn-xs',
      text: anyClosed ? 'Expand all' : 'Collapse all',
      onClick: () => {
        for (const key of CUSTOMIZE_FOLDER_KEYS) setFolderOpen(key, anyClosed);
        render();
      }
    })
  ]);

  const [surfaceFolder, accentFolder, textFolder] = buildSurfaceFolders(doc, ctx);
  const [canvasFolder, geometryFolder] = buildBackdropFolders(doc, ctx);

  const group = (label, folders) =>
    el(doc, 'section', { className: 'ots-group' }, [
      el(doc, 'h4', { className: 'ots-group-label', text: label }),
      el(doc, 'div', { className: 'ots-group-list' }, folders)
    ]);

  return el(doc, 'div', { className: 'ots-stack' }, [
    toolbar,
    group('Look', [
      surfaceFolder,
      accentFolder,
      textFolder,
      buildTypographyFolder(doc, ctx),
      geometryFolder,
      canvasFolder
    ]),
    group('Writing', [
      buildToolbarFolder(doc, ctx),
      buildHighlighterFolder(doc, ctx),
      buildSmartEmbedsFolder(doc, ctx)
    ]),
    group('Workspace', [
      buildRainbowFolder(doc, ctx),
      buildStatusBarFolder(doc, ctx),
      buildPomodoroFolder(doc, ctx)
    ]),
    group('Plugins', [buildPluginPolishFolder(doc, ctx)])
  ]);
}

module.exports = { renderCustomizeTab };

};

__otsModules["tab-inspector.js"] = function(require, module, exports) {
'use strict';

const { el, segmentedControl, collapsibleFolder } = require('./ui-helpers.js');
const { createSvgIcon } = require('./icons.js');
const { openColorPopover } = require('./color-popover.js');
const { CATEGORIES } = require('./token-catalog.js');
const { parseCssColor } = require('./color.js');

const MAX_PER_FOLDER = 60;

function renderInspectorTab(doc, ctx) {
  const { state, snapshot, uiState, isFolderOpen, setFolderOpen, patchState, onRescan, render } = ctx;
  const overrides = state.tokenOverrides || {};
  const overrideCount = Object.keys(overrides).length;
  const filterMode = uiState.inspectorFilter || 'all';
  const allTokens = snapshot?.tokenList || [];

  const foldersHost = el(doc, 'div', { className: 'ots-stack-tight' });
  const countBadge = el(doc, 'span', { className: 'ots-hint', text: '' });

  const setToken = (name, value) => {
    const nextOverrides = { ...ctx.getState().tokenOverrides };
    if (!value) delete nextOverrides[name];
    else nextOverrides[name] = value;
    patchState({ tokenOverrides: nextOverrides }, { rerender: false });
  };

  function filterTokens(queryText) {
    const q = String(queryText || '').trim().toLowerCase();
    const activeOverrides = ctx.getState().tokenOverrides || {};
    return allTokens.filter((tok) => {
      if (filterMode === 'colors' && tok.kind !== 'color') return false;
      if (filterMode === 'modified' && !Object.prototype.hasOwnProperty.call(activeOverrides, tok.name)) return false;
      if (filterMode === 'theme' && tok.source !== 'theme') return false;
      if (filterMode === 'snippet' && tok.source !== 'snippet') return false;
      if (q) {
        const hay = `${tok.name} ${tok.label} ${tok.value} ${tok.resolvedValue}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function buildTokenRow(tok, activeOverrides) {
    const hasOverride = Object.prototype.hasOwnProperty.call(activeOverrides, tok.name);
    const currentVal = hasOverride ? activeOverrides[tok.name] : tok.value;
    const parsed = parseCssColor(currentVal) || tok.parsedColor;
    const isColor = tok.kind === 'color' || Boolean(parsed);

    const textInput = el(doc, 'input', {
      type: 'text',
      className: 'ots-input ots-token-val-input',
      value: currentVal || '',
      placeholder: tok.value || 'unset'
    });

    let swatchHex = parsed ? parsed.hex : '#888888';
    const swatchBtn = isColor
      ? el(doc, 'button', {
          type: 'button',
          className: 'ots-swatch-chip ots-token-swatch',
          style: { background: swatchHex },
          title: `Pick color for ${tok.name}`,
          'aria-label': `Pick color for ${tok.name}`
        })
      : null;

    const resetBtn = el(
      doc,
      'button',
      {
        type: 'button',
        className: `ots-btn ots-btn-ghost ots-btn-xs ots-icon-btn${hasOverride ? '' : ' is-hidden'}`,
        title: `Reset ${tok.name} to live theme value`,
        'aria-label': `Reset ${tok.name}`,
        onClick: () => {
          setToken(tok.name, '');
          textInput.value = tok.value || '';
          if (swatchBtn && tok.parsedColor) {
            swatchHex = tok.parsedColor.hex;
            swatchBtn.style.background = swatchHex;
          }
          row.classList.remove('is-modified');
          resetBtn.classList.add('is-hidden');
        }
      },
      [createSvgIcon(doc, 'reset', 12)]
    );

    const markModified = () => {
      row.classList.add('is-modified');
      resetBtn.classList.remove('is-hidden');
    };

    if (swatchBtn) {
      swatchBtn.addEventListener('click', () => {
        openColorPopover(doc, swatchBtn, {
          value: swatchHex,
          onChange: (hex) => {
            swatchHex = hex;
            swatchBtn.style.background = hex;
            textInput.value = hex;
            setToken(tok.name, hex);
            markModified();
          },
          getLibrary: () => {
            const s = ctx.getState();
            return { recentColors: s.recentColors || [], colorLibrary: s.colorLibrary || [] };
          },
          onRecordRecent: (hex) => {
            const s = ctx.getState();
            const next = [hex, ...(s.recentColors || []).filter((c) => c !== hex)].slice(0, 12);
            patchState({ recentColors: next }, { rerender: false });
          },
          onToggleLibrary: (hex, removeOnly) => {
            const s = ctx.getState();
            const list = s.colorLibrary || [];
            const exists = list.includes(hex);
            const next = exists || removeOnly ? list.filter((c) => c !== hex) : [hex, ...list].slice(0, 18);
            patchState({ colorLibrary: next }, { rerender: false });
          }
        });
      });
    }

    textInput.addEventListener('change', () => {
      const val = textInput.value.trim();
      if (!val || val === tok.value) {
        setToken(tok.name, '');
        row.classList.remove('is-modified');
        resetBtn.classList.add('is-hidden');
      } else {
        setToken(tok.name, val);
        const p = parseCssColor(val);
        if (swatchBtn && p) {
          swatchHex = p.hex;
          swatchBtn.style.background = swatchHex;
        }
        markModified();
      }
    });

    textInput.title = currentVal || '';

    const row = el(doc, 'div', { className: `ots-token-row${hasOverride ? ' is-modified' : ''}` }, [
      swatchBtn || el(doc, 'span', { className: 'ots-token-gap' }),
      el(doc, 'div', { className: 'ots-token-meta', title: `${tok.name} · from ${tok.source}` }, [
        el(doc, 'span', { className: 'ots-token-label', text: tok.label }),
        el(doc, 'code', { className: 'ots-token-name', text: tok.name })
      ]),
      textInput,
      resetBtn
    ]);

    return row;
  }

  function renderFolders(queryText) {
    foldersHost.replaceChildren();
    const activeOverrides = ctx.getState().tokenOverrides || {};
    const items = filterTokens(queryText);
    const hasSearch = Boolean(String(queryText || '').trim());

    countBadge.textContent = `${items.length} variables · ${Object.keys(activeOverrides).length} edited`;

    if (!items.length) {
      foldersHost.appendChild(
        el(doc, 'div', { className: 'ots-empty', text: 'No CSS variables match this filter.' })
      );
      return;
    }

    // Group matching tokens cleanly into category folders
    const byCat = new Map();
    for (const cat of CATEGORIES) byCat.set(cat.id, []);
    for (const tok of items) {
      const bucket = byCat.get(tok.category) || byCat.get('other');
      bucket.push(tok);
    }

    for (const cat of CATEGORIES) {
      const group = byCat.get(cat.id) || [];
      if (!group.length) continue;

      const folderKey = `insp-${cat.id}`;
      const editedInGroup = group.filter((t) =>
        Object.prototype.hasOwnProperty.call(activeOverrides, t.name)
      ).length;
      const previewSwatches = group
        .map((t) => parseCssColor(activeOverrides[t.name]) || t.parsedColor)
        .filter(Boolean)
        .map((c) => c.hex)
        .filter((hex, idx, arr) => arr.indexOf(hex) === idx)
        .slice(0, 4);

      const visibleSlice = group.slice(0, MAX_PER_FOLDER);
      const rows = visibleSlice.map((tok) => buildTokenRow(tok, activeOverrides));
      if (group.length > MAX_PER_FOLDER) {
        rows.push(
          el(doc, 'div', {
            className: 'ots-hint',
            text: `Showing first ${MAX_PER_FOLDER} of ${group.length}. Use search to narrow further.`
          })
        );
      }

      const folder = collapsibleFolder(doc, {
        title: cat.label,
        swatches: previewSwatches,
        badge: String(group.length),
        accentBadge: editedInGroup ? `${editedInGroup} edited` : null,
        open: hasSearch || filterMode === 'modified' ? true : isFolderOpen(folderKey, false),
        onToggle: (open) => setFolderOpen(folderKey, open),
        children: rows
      });
      foldersHost.appendChild(folder);
    }
  }

  renderFolders(uiState.inspectorQuery || '');

  const searchInput = el(doc, 'input', {
    type: 'search',
    className: 'ots-input',
    placeholder: 'Search --variable, color, label…',
    value: uiState.inspectorQuery || ''
  });
  searchInput.addEventListener('input', () => {
    uiState.inspectorQuery = searchInput.value;
    renderFolders(searchInput.value);
  });

  const allInspKeys = CATEGORIES.map((c) => `insp-${c.id}`);
  const anyClosed = allInspKeys.some((k) => !isFolderOpen(k, false));

  const controls = el(doc, 'div', { className: 'ots-inspector-controls' }, [
    searchInput,
    segmentedControl(
      doc,
      [
        { label: 'All', value: 'all' },
        { label: 'Colors', value: 'colors' },
        { label: overrideCount ? `Edited ${overrideCount}` : 'Edited', value: 'modified' },
        { label: 'Theme', value: 'theme' },
        { label: 'Snippets', value: 'snippet' }
      ],
      filterMode,
      (val) => {
        uiState.inspectorFilter = val;
        render();
      }
    ),
    el(doc, 'div', { className: 'ots-subbar' }, [
      countBadge,
      el(doc, 'div', { className: 'ots-btn-row' }, [
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn ots-btn-ghost ots-btn-xs',
          text: 'Rescan',
          onClick: onRescan
        }),
        el(doc, 'button', {
          type: 'button',
          className: 'ots-btn ots-btn-xs',
          text: anyClosed ? 'Expand all' : 'Collapse all',
          onClick: () => {
            for (const key of allInspKeys) setFolderOpen(key, anyClosed);
            render();
          }
        }),
        overrideCount
          ? el(doc, 'button', {
              type: 'button',
              className: 'ots-btn ots-btn-xs ots-btn-warn',
              text: 'Clear',
              onClick: () => patchState({ tokenOverrides: {} }, { rerender: true })
            })
          : null
      ])
    ])
  ]);

  return el(doc, 'div', { className: 'ots-stack' }, [controls, foldersHost]);
}

module.exports = { renderInspectorTab };

};

__otsModules["pomodoro-tomato.js"] = function(require, module, exports) {
'use strict';

const { clamp, parseCssColor, hexToRgb, hexToHsl, hslToHex, normalizeHex } = require('./color.js');
const { luminance } = require('./contrast.js');
const { createSvgIcon } = require('./icons.js');
const { openColorPopover } = require('./color-popover.js');

const SVG_NS = 'http://www.w3.org/2000/svg';
const HELVETICA_STACK = '"Helvetica Neue", Helvetica, Arial, -apple-system, sans-serif';
let tomatoInstanceSeq = 0;

// Derives a cohesive matte-satin shading ramp for any custom or inherited accent hex
function computeTomatoPalette(rawHex) {
  const base = normalizeHex(rawHex) || '#e63b2e';
  const { h, s, l } = hexToHsl(base);
  const rgb = hexToRgb(base) || [230, 59, 46];
  const lum = luminance([rgb[0] / 255, rgb[1] / 255, rgb[2] / 255]);
  const ink = lum > 0.62 ? '#221d1a' : '#ffffff';
  const inkShadow = lum > 0.62 ? 'rgba(255, 255, 255, 0.35)' : hslToHex(h, clamp(s + 5, 10, 96), clamp(l - 24, 5, 42));

  return {
    base,
    highlight: hslToHex(h, clamp(s + 4, 12, 98), clamp(l + 8, 16, 86)),
    daylight: hslToHex(h, clamp(s + 8, 14, 100), clamp(l + 24, 34, 92)),
    midDark: hslToHex(h, clamp(s + 2, 10, 96), clamp(l - 10, 8, 70)),
    deep: hslToHex(h, clamp(s + 3, 10, 96), clamp(l - 18, 6, 58)),
    underside: hslToHex(h, clamp(s + 4, 10, 96), clamp(l - 27, 4, 46)),
    contact: hslToHex(h, clamp(s - 10, 5, 65), clamp(l - 38, 3, 22)),
    seamDark: hslToHex(h, clamp(s + 6, 12, 95), clamp(l - 32, 4, 36)),
    ink,
    inkShadow
  };
}

function resolveLiveAccentHex(doc, fallback = '#e63b2e') {
  try {
    const win = doc && doc.defaultView ? doc.defaultView : typeof window !== 'undefined' ? window : null;
    const host = (doc && doc.body) || (doc && doc.documentElement);
    if (win && host && typeof win.getComputedStyle === 'function') {
      const val = win.getComputedStyle(host).getPropertyValue('--interactive-accent').trim();
      const parsed = parseCssColor(val);
      if (parsed && parsed.hex) return parsed.hex;
    }
  } catch {
    // Fallback outside browser DOM
  }
  return normalizeHex(fallback) || '#e63b2e';
}

function svgEl(doc, tag, attrs = {}, children = []) {
  const node = doc.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null) continue;
    node.setAttribute(k, String(v));
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch) node.appendChild(ch);
  }
  return node;
}

function makeEl(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, String(v));
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch == null || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
  }
  return node;
}

function inferModeLabel(mins, state) {
  if (mins === (state.pomoShortMin || 5)) return 'SHORT BREAK';
  if (mins === (state.pomoLongMin || 15)) return 'LONG BREAK';
  if (mins === (state.pomoDeepMin || 45)) return 'DEEP FOCUS';
  return 'FOCUS';
}

// Mounts the Tactile Mechanical Heirloom Tomato Timer with Helvetica typography,
// cylindrical 0-60 drag-to-wind dial, spring inertia, mechanical audio, and live Accent/Custom tinting.
function mountTomatoPomodoro(doc, { controller, getState, patchState }) {
  tomatoInstanceSeq += 1;
  const uid = `ots-tom-${tomatoInstanceSeq}`;
  const idShadow = `${uid}-shadow`;
  const idBody = `${uid}-body`;
  const idDaylight = `${uid}-daylight`;
  const idBottom = `${uid}-bottom`;
  const idCrease = `${uid}-crease`;
  const idLeaf = `${uid}-leaf`;
  const idClipBody = `${uid}-clip-body`;
  const idClipDial = `${uid}-clip-dial`;

  let trayOpen = false;
  let rafId = null;
  let lastFrameTime = null;
  let lastWholeSecond = Math.ceil(controller.snapshot().remainingSec);
  let displayedSeconds = controller.snapshot().remainingSec;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartSeconds = 0;
  let lastMoveX = 0;
  let lastMoveTime = 0;
  let lastRatchetMinute = null;
  let wasRunningBeforeDrag = false;
  let dragVelocity = 0;
  let ringTimeout = null;
  let lastCompletionSeen = controller.snapshot().lastCompletionAt || 0;
  let pointerKickTimer = null;

  const shell = makeEl(doc, 'div', { className: 'ots-tomato-shell' });

  // Top Header Bar: Status Badge + Utility Controls (Bg, Sound, Color/Customize)
  const statusDot = makeEl(doc, 'span', { className: 'ots-tom-dot' });
  const statusText = makeEl(doc, 'span', { text: 'FOCUS' });
  const statusBadge = makeEl(doc, 'div', { className: 'ots-tom-badge', 'data-state': 'idle' }, [statusDot, statusText]);

  const bgBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-tom-util-btn',
    title: 'Toggle Card / Clear Background',
    onClick: () => {
      const next = getState().pomoBgMode === 'clear' ? 'card' : 'clear';
      patchState({ pomoBgMode: next }, { rerender: false });
      controller.notify();
    }
  });

  const soundBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-tom-util-btn',
    title: 'Cycle Sound: Ticks + Bell / Bell Only / Muted',
    onClick: () => {
      const cur = getState().pomoTickSound || 'full';
      const next = cur === 'full' ? 'bell' : cur === 'bell' ? 'mute' : 'full';
      patchState({ pomoTickSound: next, pomoSound: next !== 'mute' }, { rerender: false });
      if (next !== 'mute') {
        controller.sound.ensureContext();
        controller.sound.playRatchetClick();
      }
      controller.notify();
    }
  });

  const colorDot = makeEl(doc, 'span', { className: 'ots-tom-color-dot' });
  const tuneBtn = makeEl(
    doc,
    'button',
    {
      type: 'button',
      className: 'ots-tom-util-btn',
      title: 'Customize Tomato Color & Style',
      onClick: () => {
        trayOpen = !trayOpen;
        customTray.classList.toggle('is-hidden', !trayOpen);
        tuneBtn.classList.toggle('is-active', trayOpen);
      }
    },
    [colorDot]
  );

  const topBar = makeEl(doc, 'header', { className: 'ots-tom-topbar' }, [
    statusBadge,
    makeEl(doc, 'div', { className: 'ots-tom-utils' }, [bgBtn, soundBtn, tuneBtn])
  ]);

  // Inline Quick-Customize Tray (Color Mode: Accent / Red / Custom swatch + Style: Tomato / Minimal)
  const colorModeButtons = [
    { id: 'accent', label: 'Accent' },
    { id: 'classic', label: 'Classic' },
    { id: 'custom', label: 'Custom' }
  ].map((opt) =>
    makeEl(doc, 'button', {
      type: 'button',
      className: 'ots-tom-mini-pill',
      'data-color-mode': opt.id,
      text: opt.label,
      onClick: () => {
        patchState({ pomoColorMode: opt.id }, { rerender: false });
        controller.notify();
      }
    })
  );

  const customSwatchBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-tom-swatch-btn',
    title: 'Pick custom tomato color',
    onClick: () => {
      const s = getState();
      openColorPopover(doc, customSwatchBtn, {
        value: s.pomoCustomColor || '#e63b2e',
        onChange: (hex) => {
          patchState({ pomoColorMode: 'custom', pomoCustomColor: hex }, { rerender: false });
          controller.notify();
        }
      });
    }
  });

  const styleSwitchBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-tom-mini-pill',
    text: 'Minimal View',
    title: 'Switch to ultra-compact Swiss Minimal card',
    onClick: () => {
      patchState({ pomoStyle: 'minimal' }, { rerender: false });
      controller.notify();
    }
  });

  const customTray = makeEl(doc, 'div', { className: 'ots-tom-tray is-hidden' }, [
    makeEl(doc, 'div', { className: 'ots-tom-tray-row' }, [...colorModeButtons, customSwatchBtn]),
    makeEl(doc, 'div', { className: 'ots-tom-tray-row ots-tom-tray-foot' }, [
      makeEl(doc, 'span', { className: 'ots-tom-tray-hint', text: 'Drag tomato to wind · ←/→ ±1m' }),
      styleSwitchBtn
    ])
  ]);

  // =========================================================================
  // BUILD HEIRLOOM TOMATO SVG WITH DYNAMIC GRADIENT STOPS
  // =========================================================================
  const stopShadow0 = svgEl(doc, 'stop', { offset: '0%', 'stop-opacity': '0.32' });
  const stopShadow1 = svgEl(doc, 'stop', { offset: '58%', 'stop-opacity': '0.11' });
  const stopShadow2 = svgEl(doc, 'stop', { offset: '100%', 'stop-opacity': '0' });

  const stopBody0 = svgEl(doc, 'stop', { offset: '0%' });
  const stopBody1 = svgEl(doc, 'stop', { offset: '44%' });
  const stopBody2 = svgEl(doc, 'stop', { offset: '82%' });
  const stopBody3 = svgEl(doc, 'stop', { offset: '100%' });

  const stopDay0 = svgEl(doc, 'stop', { offset: '0%', 'stop-opacity': '0.3' });
  const stopDay1 = svgEl(doc, 'stop', { offset: '62%', 'stop-opacity': '0.07' });
  const stopDay2 = svgEl(doc, 'stop', { offset: '100%', 'stop-opacity': '0' });

  const stopBot0 = svgEl(doc, 'stop', { offset: '0%', 'stop-opacity': '0' });
  const stopBot1 = svgEl(doc, 'stop', { offset: '72%', 'stop-opacity': '0.16' });
  const stopBot2 = svgEl(doc, 'stop', { offset: '100%', 'stop-opacity': '0.34' });

  const stopCrease0 = svgEl(doc, 'stop', { offset: '0%', 'stop-opacity': '0.48' });
  const stopCrease1 = svgEl(doc, 'stop', { offset: '65%', 'stop-opacity': '0.2' });
  const stopCrease2 = svgEl(doc, 'stop', { offset: '100%', 'stop-opacity': '0' });

  const tomatoPathD =
    'M 180,44 C 155,43 134,46 115,51 C 72,62 46,95 47,139 C 48,204 94,243 180,243 C 266,243 312,204 313,139 C 314,95 288,62 245,51 C 226,46 205,43 180,44 Z';

  const defs = svgEl(doc, 'defs', {}, [
    svgEl(doc, 'radialGradient', { id: idShadow, cx: '50%', cy: '50%', r: '50%' }, [stopShadow0, stopShadow1, stopShadow2]),
    svgEl(doc, 'radialGradient', { id: idBody, cx: '46%', cy: '28%', r: '72%', fx: '42%', fy: '20%' }, [
      stopBody0,
      stopBody1,
      stopBody2,
      stopBody3
    ]),
    svgEl(doc, 'radialGradient', { id: idDaylight, cx: '48%', cy: '22%', r: '54%' }, [stopDay0, stopDay1, stopDay2]),
    svgEl(doc, 'linearGradient', { id: idBottom, x1: '0%', y1: '54%', x2: '0%', y2: '100%' }, [stopBot0, stopBot1, stopBot2]),
    svgEl(doc, 'linearGradient', { id: idCrease, x1: '0%', y1: '0%', x2: '0%', y2: '100%' }, [
      stopCrease0,
      stopCrease1,
      stopCrease2
    ]),
    svgEl(doc, 'linearGradient', { id: idLeaf, x1: '20%', y1: '0%', x2: '80%', y2: '100%' }, [
      svgEl(doc, 'stop', { offset: '0%', 'stop-color': '#298546' }),
      svgEl(doc, 'stop', { offset: '55%', 'stop-color': '#1f6e37' }),
      svgEl(doc, 'stop', { offset: '100%', 'stop-color': '#154d26' })
    ]),
    svgEl(doc, 'clipPath', { id: idClipBody }, [svgEl(doc, 'path', { d: tomatoPathD })]),
    svgEl(doc, 'clipPath', { id: idClipDial }, [
      svgEl(doc, 'path', { d: 'M 46,137 Q 180,152 314,137 L 310,205 Q 180,221 50,205 Z' })
    ])
  ]);

  const lobeHighlightPaths = [
    svgEl(doc, 'path', {
      d: 'M 144,56 C 109,65 85,88 78,117',
      fill: 'none',
      'stroke-width': '1.3',
      'stroke-opacity': '0.24',
      'stroke-linecap': 'round'
    }),
    svgEl(doc, 'path', {
      d: 'M 168,59 C 148,74 137,96 135,121',
      fill: 'none',
      'stroke-width': '1.4',
      'stroke-opacity': '0.28',
      'stroke-linecap': 'round'
    }),
    svgEl(doc, 'path', {
      d: 'M 192,59 C 212,74 223,96 225,121',
      fill: 'none',
      'stroke-width': '1.3',
      'stroke-opacity': '0.22',
      'stroke-linecap': 'round'
    })
  ];

  const lobesGroup = svgEl(doc, 'g', {}, [
    svgEl(doc, 'path', { d: 'M 142,55 C 106,64 81,87 74,118 C 82,91 108,69 142,55 Z', fill: `url(#${idCrease})` }),
    lobeHighlightPaths[0],
    svgEl(doc, 'path', { d: 'M 166,58 C 145,73 133,95 131,122 C 137,98 149,77 166,58 Z', fill: `url(#${idCrease})` }),
    lobeHighlightPaths[1],
    svgEl(doc, 'path', { d: 'M 194,58 C 215,73 227,95 229,122 C 223,98 211,77 194,58 Z', fill: `url(#${idCrease})` }),
    lobeHighlightPaths[2],
    svgEl(doc, 'path', { d: 'M 218,55 C 254,64 279,87 286,118 C 278,91 252,69 218,55 Z', fill: `url(#${idCrease})` })
  ]);

  const scaleLayer = svgEl(doc, 'g', { 'clip-path': `url(#${idClipDial})` });
  const seamDarkPath = svgEl(doc, 'path', {
    d: 'M 46,137 Q 180,152 314,137',
    fill: 'none',
    'stroke-opacity': '0.34',
    'stroke-width': '1.8',
    'stroke-linecap': 'round'
  });
  const seamLightPath = svgEl(doc, 'path', {
    d: 'M 47,138.6 Q 180,153.6 313,138.6',
    fill: 'none',
    'stroke-width': '0.9',
    'stroke-opacity': '0.3',
    'stroke-linecap': 'round'
  });

  const bodyGroup = svgEl(doc, 'g', { 'clip-path': `url(#${idClipBody})` }, [
    svgEl(doc, 'path', { d: tomatoPathD, fill: `url(#${idBody})` }),
    svgEl(doc, 'ellipse', { cx: '176', cy: '83', rx: '116', ry: '52', fill: `url(#${idDaylight})` }),
    svgEl(doc, 'rect', { x: '44', y: '134', width: '272', height: '112', fill: `url(#${idBottom})` }),
    lobesGroup,
    scaleLayer,
    seamDarkPath,
    seamLightPath
  ]);

  const pointerShadowPoly = svgEl(doc, 'polygon', { points: '172.5,120.5 187.5,120.5 180,135.5', opacity: '0.25' });
  const pointerPoly = svgEl(doc, 'polygon', { points: '172.5,119.5 187.5,119.5 180,134.5', fill: '#ffffff' });
  const pointerGroup = svgEl(doc, 'g', {}, [pointerShadowPoly, pointerPoly]);

  const calyxShadowGroup = svgEl(doc, 'g', { opacity: '0.25', transform: 'translate(0, 2.5)' }, [
    svgEl(doc, 'path', { d: 'M 178,51 C 166,43 151,41 139,43 C 149,47 163,51 176,54 Z' }),
    svgEl(doc, 'path', { d: 'M 182,51 C 194,43 209,41 221,43 C 211,47 197,51 184,54 Z' }),
    svgEl(doc, 'path', { d: 'M 177,52 C 152,44 123,46 105,54 C 125,53 151,55 175,57 Z' }),
    svgEl(doc, 'path', { d: 'M 183,52 C 208,44 237,46 255,54 C 235,53 209,55 185,57 Z' }),
    svgEl(doc, 'path', { d: 'M 178,53 C 160,55 145,63 139,74 C 153,67 167,61 179,57 Z' }),
    svgEl(doc, 'path', { d: 'M 182,53 C 200,55 215,63 221,74 C 207,67 193,61 181,57 Z' })
  ]);

  const leafStroke = { fill: `url(#${idLeaf})`, stroke: '#134221', 'stroke-width': '0.65', 'stroke-linejoin': 'round' };
  const leafVein = (w, o) => ({ fill: 'none', stroke: '#52b870', 'stroke-width': String(w), 'stroke-opacity': String(o), 'stroke-linecap': 'round' });

  const calyxCrownGroup = svgEl(doc, 'g', {}, [
    calyxShadowGroup,
    svgEl(doc, 'path', { d: 'M 178,51 C 167,42 151,40 138,42.5 C 148,47 162,51.5 176,54 Z', ...leafStroke }),
    svgEl(doc, 'path', { d: 'M 173,50.5 C 163,45 151,43 142,43.2', ...leafVein(1, 0.34) }),
    svgEl(doc, 'path', { d: 'M 182,51 C 193,42 209,40 222,42.5 C 212,47 198,51.5 184,54 Z', ...leafStroke }),
    svgEl(doc, 'path', { d: 'M 187,50.5 C 197,45 209,43 218,43.2', ...leafVein(1, 0.34) }),
    svgEl(doc, 'path', { d: 'M 177,51.5 C 154,42.5 123,44.5 104,53 C 122,53.5 149,54.5 175,56.5 Z', ...leafStroke }),
    svgEl(doc, 'path', { d: 'M 171,52 C 151,47 128,48 111,52.2', ...leafVein(1.2, 0.4) }),
    svgEl(doc, 'path', { d: 'M 183,51.5 C 206,42.5 237,44.5 256,53 C 238,53.5 211,54.5 185,56.5 Z', ...leafStroke }),
    svgEl(doc, 'path', { d: 'M 189,52 C 209,47 232,48 249,52.2', ...leafVein(1.2, 0.4) }),
    svgEl(doc, 'path', { d: 'M 178.5,52 C 159,53 144,61.5 138,73.5 C 153.5,68 168.5,61 179.5,55.5 Z', ...leafStroke }),
    svgEl(doc, 'path', { d: 'M 174.5,54 C 161,57.5 150,63.5 142.5,70.5', ...leafVein(1.15, 0.4) }),
    svgEl(doc, 'path', { d: 'M 181.5,52 C 201,53 216,61.5 222,73.5 C 206.5,68 191.5,61 180.5,55.5 Z', ...leafStroke }),
    svgEl(doc, 'path', { d: 'M 185.5,54 C 199,57.5 210,63.5 217.5,70.5', ...leafVein(1.15, 0.4) }),
    svgEl(doc, 'ellipse', { cx: '180', cy: '52', rx: '8.2', ry: '3.8', fill: '#1a1818' }),
    svgEl(doc, 'path', { d: 'M 173,51.5 L 174.3,43.8 C 174.6,41.6 185.4,41.6 185.7,43.8 L 187,51.5 Z', fill: '#262423' }),
    svgEl(doc, 'ellipse', { cx: '180', cy: '43.6', rx: '5.6', ry: '2.2', fill: '#3a3735' }),
    svgEl(doc, 'ellipse', { cx: '178.4', cy: '43', rx: '2.7', ry: '0.95', fill: '#6e6966', opacity: '0.55' })
  ]);

  const tomatoSvg = svgEl(doc, 'svg', { class: 'ots-tom-svg', viewBox: '0 0 360 268' }, [
    defs,
    svgEl(doc, 'ellipse', { cx: '180', cy: '246', rx: '106', ry: '13.5', fill: `url(#${idShadow})` }),
    bodyGroup,
    pointerGroup,
    calyxCrownGroup
  ]);

  // Synchronously populate 60 ticks & 12 major Helvetica numerals
  const tickNodes = [];
  for (let m = 0; m < 60; m++) {
    const isMajor = m % 5 === 0;
    const g = svgEl(doc, 'g');
    const line = svgEl(doc, 'line', { stroke: '#ffffff', 'stroke-linecap': 'round' });
    g.appendChild(line);
    let text = null;
    if (isMajor) {
      text = svgEl(doc, 'text', {
        fill: '#ffffff',
        'font-family': HELVETICA_STACK,
        'font-weight': '700',
        'text-anchor': 'middle',
        'dominant-baseline': 'hanging'
      });
      text.textContent = String(m);
      g.appendChild(text);
    }
    scaleLayer.appendChild(g);
    tickNodes.push({ minute: m, isMajor, g, line, text });
  }

  const stage = makeEl(
    doc,
    'div',
    {
      className: 'ots-tom-stage',
      role: 'slider',
      tabindex: '0',
      'aria-label': 'Tomato Timer Dial. Drag left or right to wind minutes.',
      'aria-valuemin': '0',
      'aria-valuemax': '60'
    },
    [tomatoSvg, makeEl(doc, 'div', { className: 'ots-tom-hint', text: 'Drag tomato left or right to wind' })]
  );

  const digitalTimeEl = makeEl(doc, 'div', { className: 'ots-tom-time', 'aria-live': 'off', text: '25:00' });

  const presetSpecs = () => {
    const s = getState();
    return [
      { mins: s.pomoShortMin || 5, mode: 'SHORT BREAK' },
      { mins: s.pomoLongMin || 15, mode: 'LONG BREAK' },
      { mins: s.pomoFocusMin || 25, mode: 'FOCUS' },
      { mins: s.pomoDeepMin || 45, mode: 'DEEP FOCUS' }
    ];
  };

  const presetBtns = presetSpecs().map((p, idx) =>
    makeEl(doc, 'button', {
      type: 'button',
      className: 'ots-tom-pill',
      text: `${p.mins}m`,
      onClick: () => {
        const cur = presetSpecs()[idx];
        dragVelocity = 0;
        stopRinging();
        controller.sound.ensureContext();
        controller.sound.playRatchetClick();
        controller.selectDurationPreset(cur.mins, cur.mode);
        triggerPop();
      }
    })
  );

  const startPauseBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-tom-pill ots-tom-action is-primary',
    text: 'Start',
    onClick: () => {
      controller.sound.ensureContext();
      stopRinging();
      dragVelocity = 0;
      const snap = controller.snapshot();
      if (snap.done || snap.remainingSec <= 0) {
        controller.reset();
        controller.start();
      } else {
        controller.toggle();
      }
      controller.sound.playRatchetClick();
      triggerPop();
    }
  });

  const resetBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-tom-pill ots-tom-action',
    text: 'Reset',
    onClick: () => {
      dragVelocity = 0;
      stopRinging();
      controller.sound.ensureContext();
      controller.sound.playRatchetClick();
      controller.reset();
      triggerPop();
    }
  });

  const roundDots = [0, 1, 2, 3].map(() => makeEl(doc, 'span', { className: 'ots-pomo-round-dot' }));
  const roundLabel = makeEl(doc, 'span', { className: 'ots-pomo-rounds-label' });
  const roundsFooter = makeEl(doc, 'div', { className: 'ots-tom-rounds' }, [
    makeEl(doc, 'div', { className: 'ots-pomo-dot-group' }, roundDots),
    roundLabel
  ]);

  shell.appendChild(topBar);
  shell.appendChild(customTray);
  shell.appendChild(stage);
  shell.appendChild(digitalTimeEl);
  shell.appendChild(
    makeEl(doc, 'div', { className: 'ots-tom-controls' }, [
      makeEl(doc, 'div', { className: 'ots-tom-pill-row', role: 'group', 'aria-label': 'Timer Presets' }, presetBtns),
      makeEl(doc, 'div', { className: 'ots-tom-pill-row', role: 'group', 'aria-label': 'Timer Actions' }, [
        startPauseBtn,
        resetBtn
      ])
    ])
  );
  shell.appendChild(roundsFooter);

  function triggerPop() {
    stage.classList.remove('is-pop');
    void stage.offsetWidth;
    stage.classList.add('is-pop');
  }

  function stopRinging() {
    stage.classList.remove('is-ringing');
    if (ringTimeout) {
      clearTimeout(ringTimeout);
      ringTimeout = null;
    }
  }

  function applyTomatoColors() {
    const s = getState();
    const mode = s.pomoColorMode || 'accent';
    const baseHex =
      mode === 'classic'
        ? '#e63b2e'
        : mode === 'custom'
          ? s.pomoCustomColor || '#e63b2e'
          : resolveLiveAccentHex(doc, s.pomoCustomColor || '#e63b2e');

    const p = computeTomatoPalette(baseHex);
    shell.style.setProperty('--ots-tom-accent', p.base);
    shell.style.setProperty('--ots-tom-accent-deep', p.midDark);
    shell.style.setProperty('--ots-tom-accent-ink', p.ink);
    colorDot.style.background = p.base;
    customSwatchBtn.style.background = s.pomoCustomColor || '#e63b2e';

    stopShadow0.setAttribute('stop-color', p.contact);
    stopShadow1.setAttribute('stop-color', p.contact);
    stopShadow2.setAttribute('stop-color', p.contact);
    stopBody0.setAttribute('stop-color', p.highlight);
    stopBody1.setAttribute('stop-color', p.base);
    stopBody2.setAttribute('stop-color', p.midDark);
    stopBody3.setAttribute('stop-color', p.deep);
    stopDay0.setAttribute('stop-color', p.daylight);
    stopDay1.setAttribute('stop-color', p.highlight);
    stopDay2.setAttribute('stop-color', p.base);
    stopBot0.setAttribute('stop-color', p.underside);
    stopBot1.setAttribute('stop-color', p.underside);
    stopBot2.setAttribute('stop-color', p.contact);
    stopCrease0.setAttribute('stop-color', p.underside);
    stopCrease1.setAttribute('stop-color', p.deep);
    stopCrease2.setAttribute('stop-color', p.base);
    for (const lp of lobeHighlightPaths) lp.setAttribute('stroke', p.daylight);
    seamDarkPath.setAttribute('stroke', p.seamDark);
    seamLightPath.setAttribute('stroke', p.daylight);
    pointerShadowPoly.setAttribute('fill', p.inkShadow);
    pointerPoly.setAttribute('fill', p.ink);
    calyxShadowGroup.setAttribute('fill', p.contact);
    for (const item of tickNodes) {
      item.line.setAttribute('stroke', p.ink);
      if (item.text) item.text.setAttribute('fill', p.ink);
    }

    for (const btn of colorModeButtons) {
      btn.classList.toggle('is-active', btn.getAttribute('data-color-mode') === mode);
    }
    shell.classList.toggle('is-clear', s.pomoBgMode === 'clear');
    bgBtn.textContent = s.pomoBgMode === 'clear' ? 'Clear' : 'Card';

    const tickMode = s.pomoTickSound || 'full';
    while (soundBtn.firstChild) soundBtn.removeChild(soundBtn.firstChild);
    soundBtn.appendChild(createSvgIcon(doc, tickMode === 'mute' ? 'volume-x' : 'volume', 12));
    soundBtn.appendChild(makeEl(doc, 'span', { text: tickMode === 'full' ? 'Tick' : tickMode === 'bell' ? 'Bell' : 'Mute' }));
    soundBtn.classList.toggle('is-muted', tickMode === 'mute');
  }

  function renderCylindricalDial(remSec) {
    const remMinutes = remSec / 60;
    const centerX = 180;
    const cylinderRadius = 133;
    const seamCenterY = 144.5;
    const seamCurveSag = 7.5;

    for (let i = 0; i < 60; i++) {
      const item = tickNodes[i];
      let diffMins = remMinutes - item.minute;
      while (diffMins > 30) diffMins -= 60;
      while (diffMins < -30) diffMins += 60;

      const theta = (diffMins / 60) * Math.PI * 2;
      const cosTheta = Math.cos(theta);
      if (cosTheta <= 0.04) {
        item.g.style.display = 'none';
        continue;
      }
      item.g.style.display = 'inline';

      const sinTheta = Math.sin(theta);
      const x = centerX + cylinderRadius * sinTheta;
      const curveY = seamCenterY - seamCurveSag * (sinTheta * sinTheta);
      const foreshortenX = Math.max(0.18, cosTheta);
      const edgeAlpha = Math.pow(cosTheta, 0.72);
      const tickTopY = curveY + 2.8;
      const tickLen = item.isMajor ? 13 : 7.2;
      const strokeWidth = (item.isMajor ? 3.1 : 1.7) * (0.45 + 0.55 * foreshortenX);

      item.line.setAttribute('x1', x.toFixed(2));
      item.line.setAttribute('y1', tickTopY.toFixed(2));
      item.line.setAttribute('x2', x.toFixed(2));
      item.line.setAttribute('y2', (tickTopY + tickLen).toFixed(2));
      item.line.setAttribute('stroke-width', strokeWidth.toFixed(2));
      item.line.setAttribute('stroke-opacity', (edgeAlpha * (item.isMajor ? 0.96 : 0.85)).toFixed(3));

      if (item.isMajor && item.text) {
        const labelY = tickTopY + tickLen + 5;
        item.text.setAttribute('x', '0');
        item.text.setAttribute('y', '0');
        item.text.setAttribute('font-size', '17');
        item.text.setAttribute('fill-opacity', (edgeAlpha * 0.96).toFixed(3));
        item.text.setAttribute(
          'transform',
          `translate(${x.toFixed(2)}, ${labelY.toFixed(2)}) scale(${foreshortenX.toFixed(3)}, 1)`
        );
      }
    }

    const crownOsc = Math.sin((remSec * Math.PI) / 30);
    calyxCrownGroup.setAttribute('transform', `translate(${(crownOsc * 1.3).toFixed(2)}, 0)`);
  }

  function syncSnapshot(snap) {
    applyTomatoColors();
    digitalTimeEl.textContent = snap.clock;
    stage.setAttribute('aria-valuenow', String(Math.round(snap.remainingSec / 60)));

    if (snap.done) {
      statusBadge.setAttribute('data-state', 'done');
      statusText.textContent = 'DONE';
    } else if (snap.running) {
      statusBadge.setAttribute('data-state', 'running');
      statusText.textContent = snap.modeLabel || 'FOCUS';
    } else if (snap.remainingSec < snap.totalSec && snap.remainingSec > 0) {
      statusBadge.setAttribute('data-state', 'paused');
      statusText.textContent = 'PAUSED';
    } else {
      statusBadge.setAttribute('data-state', 'idle');
      statusText.textContent = snap.modeLabel || 'FOCUS';
    }

    startPauseBtn.textContent = snap.running ? 'Pause' : snap.done ? 'Restart' : 'Start';

    const specs = presetSpecs();
    presetBtns.forEach((btn, idx) => {
      const sp = specs[idx];
      btn.textContent = `${sp.mins}m`;
      const matches = Math.round(snap.totalSec / 60) === sp.mins && (snap.modeLabel || 'FOCUS') === sp.mode;
      btn.classList.toggle('is-active', matches);
    });

    const filled = snap.completedRounds > 0 && snap.cycleStep === 0 && snap.phase === 'long' ? 4 : snap.cycleStep;
    roundDots.forEach((d, idx) => d.classList.toggle('is-done', idx < filled));
    roundLabel.textContent = snap.completedRounds === 1 ? '1 session' : `${snap.completedRounds} sessions`;

    if (snap.lastCompletionAt && snap.lastCompletionAt !== lastCompletionSeen) {
      lastCompletionSeen = snap.lastCompletionAt;
      stage.classList.add('is-ringing');
      if (ringTimeout) clearTimeout(ringTimeout);
      ringTimeout = setTimeout(() => {
        stage.classList.remove('is-ringing');
        ringTimeout = null;
      }, 1850);
    }
  }

  // Drag-to-wind interaction with spring inertia
  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const snap = controller.snapshot();
    isDragging = true;
    dragStartX = e.clientX;
    lastMoveX = e.clientX;
    lastMoveTime = performance.now();
    dragVelocity = 0;
    dragStartSeconds = snap.remainingSec;
    lastRatchetMinute = Math.round(snap.remainingSec / 60);
    wasRunningBeforeDrag = snap.running;

    if (snap.running) controller.pause();
    stopRinging();
    stage.classList.add('is-grabbed');
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    controller.sound.ensureContext();
  };

  const onPointerMove = (e) => {
    if (!isDragging) return;
    const now = performance.now();
    const stageWidth = stage.getBoundingClientRect().width || 280;
    const deltaX = e.clientX - dragStartX;

    const frameDt = Math.max(0.008, (now - lastMoveTime) / 1000);
    const frameDx = e.clientX - lastMoveX;
    dragVelocity = ((frameDx / stageWidth) * 32 * 60) / frameDt;
    lastMoveX = e.clientX;
    lastMoveTime = now;

    const deltaMinutes = (deltaX / stageWidth) * 32;
    const newSec = clamp(dragStartSeconds + deltaMinutes * 60, 0, 3600);
    const mins = Math.round(newSec / 60);
    if (mins !== lastRatchetMinute) {
      controller.sound.playRatchetClick();
      lastRatchetMinute = mins;
    }

    displayedSeconds = newSec;
    controller.setCustomSeconds(newSec, {
      label: inferModeLabel(mins, getState()),
      commitConfigured: false,
      pauseTimer: true
    });
    renderCylindricalDial(displayedSeconds);
  };

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    stage.classList.remove('is-grabbed');
    triggerPop();
    try {
      stage.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }

    const snap = controller.snapshot();
    if (Math.abs(dragVelocity) < 120) {
      dragVelocity = 0;
      const snapped = clamp(Math.round(snap.remainingSec / 60) * 60, 0, 3600);
      controller.setCustomSeconds(snapped, {
        label: inferModeLabel(Math.round(snapped / 60), getState()),
        commitConfigured: snapped > 0,
        pauseTimer: true
      });
    }

    if (wasRunningBeforeDrag && controller.snapshot().remainingSec > 0) {
      dragVelocity = 0;
      controller.start();
    }
  };

  const onKeyDown = (e) => {
    const snap = controller.snapshot();
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      dragVelocity = 0;
      stopRinging();
      const next = clamp(Math.round(snap.remainingSec / 60) * 60 + 60, 0, 3600);
      controller.sound.ensureContext();
      controller.sound.playRatchetClick();
      controller.setCustomSeconds(next, {
        label: inferModeLabel(Math.round(next / 60), getState()),
        commitConfigured: true,
        pauseTimer: false
      });
      triggerPop();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      dragVelocity = 0;
      stopRinging();
      const next = clamp(Math.round(snap.remainingSec / 60) * 60 - 60, 0, 3600);
      controller.sound.ensureContext();
      controller.sound.playRatchetClick();
      controller.setCustomSeconds(next, {
        label: inferModeLabel(Math.round(next / 60), getState()),
        commitConfigured: next > 0,
        pauseTimer: false
      });
      triggerPop();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      startPauseBtn.click();
    }
  };

  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', onKeyDown);

  const reqAnim =
    (doc.defaultView && doc.defaultView.requestAnimationFrame) ||
    (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : null);
  const cancelAnim =
    (doc.defaultView && doc.defaultView.cancelAnimationFrame) ||
    (typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : null);

  function frameLoop(ts) {
    if (lastFrameTime == null) lastFrameTime = ts;
    const dt = Math.min(0.1, (ts - lastFrameTime) / 1000);
    lastFrameTime = ts;

    const snap = controller.snapshot();
    if (snap.running) {
      const liveRem = controller.getLiveRemainingSec();
      displayedSeconds = liveRem;
      renderCylindricalDial(displayedSeconds);

      const whole = Math.ceil(liveRem);
      if (whole < lastWholeSecond && whole > 0) {
        pointerGroup.setAttribute('transform', 'translate(0, 1.3)');
        if (pointerKickTimer) clearTimeout(pointerKickTimer);
        pointerKickTimer = setTimeout(() => pointerGroup.removeAttribute('transform'), 85);
      }
      lastWholeSecond = whole;
    } else {
      if (!isDragging && Math.abs(dragVelocity) > 2) {
        const nextSec = clamp(snap.remainingSec + dragVelocity * dt, 0, 3600);
        dragVelocity *= Math.pow(0.06, dt);
        const prevMin = Math.round(snap.remainingSec / 60);
        const newMin = Math.round(nextSec / 60);
        if (newMin !== prevMin) controller.sound.playRatchetClick();

        const settled = Math.abs(dragVelocity) <= 2;
        const finalSec = settled ? Math.round(nextSec / 60) * 60 : nextSec;
        if (settled) dragVelocity = 0;
        controller.setCustomSeconds(finalSec, {
          label: inferModeLabel(Math.round(finalSec / 60), getState()),
          commitConfigured: settled && finalSec > 0,
          pauseTimer: true
        });
      }

      const target = controller.snapshot().remainingSec;
      const diff = target - displayedSeconds;
      if (Math.abs(diff) > 0.05) {
        displayedSeconds += diff * Math.min(1, dt * 18);
        renderCylindricalDial(displayedSeconds);
      } else if (displayedSeconds !== target) {
        displayedSeconds = target;
        renderCylindricalDial(displayedSeconds);
      }
      lastWholeSecond = Math.ceil(target);
    }

    if (reqAnim) rafId = reqAnim(frameLoop);
  }

  const unsub = controller.subscribe(syncSnapshot);
  renderCylindricalDial(displayedSeconds);
  if (reqAnim) rafId = reqAnim(frameLoop);

  return {
    el: shell,
    destroy() {
      unsub();
      stopRinging();
      if (pointerKickTimer) clearTimeout(pointerKickTimer);
      if (rafId != null && cancelAnim) cancelAnim(rafId);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', endDrag);
      stage.removeEventListener('pointercancel', endDrag);
      stage.removeEventListener('keydown', onKeyDown);
    }
  };
}

module.exports = {
  computeTomatoPalette,
  mountTomatoPomodoro
};

};

__otsModules["pomodoro.js"] = function(require, module, exports) {
'use strict';

let ItemView = class {};
try {
  ({ ItemView } = require('obsidian'));
} catch {
  // Running in Node unit tests outside Obsidian
}
const { clamp } = require('./color.js');
const { createSvgIcon } = require('./icons.js');
const { mountTomatoPomodoro } = require('./pomodoro-tomato.js');

const VIEW_TYPE_POMODORO = 'obsidian-theme-studio-pomodoro-view';

const POMO_PRESETS = Object.freeze([
  { id: 'classic', label: '25 / 5', focus: 25, short: 5, long: 15 },
  { id: 'deep', label: '50 / 10', focus: 50, short: 10, long: 20 },
  { id: 'sprint', label: '15 / 3', focus: 15, short: 3, long: 10 }
]);

const PHASE_LABELS = {
  focus: 'Focus',
  short: 'Break',
  long: 'Long Break'
};

function formatClock(totalSeconds) {
  const sec = Math.max(0, Math.ceil(Number(totalSeconds) || 0));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// Pure Web Audio Mechanical Sound Engine (ratchet wind click, escapement tick, warm metallic kitchen bell)
function createMechanicalSoundEngine(getState) {
  let ctx = null;

  function mode() {
    const s = getState();
    if (s.pomoSound === false) return 'mute';
    return s.pomoTickSound || 'full';
  }

  function ensureContext() {
    try {
      if (!ctx) {
        const AudioCtx = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio restriction in headless environments
    }
  }

  function playRatchetClick() {
    if (mode() === 'mute') return;
    try {
      ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.018);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.02);
    } catch {
      // Ignore audio errors
    }
  }

  function playEscapementTick() {
    if (mode() !== 'full') return;
    try {
      ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.014);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.016);
    } catch {
      // Ignore audio errors
    }
  }

  function playKitchenBell() {
    if (mode() === 'mute') return;
    try {
      ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(1900, now);
      clickOsc.frequency.exponentialRampToValueAtTime(420, now + 0.022);
      clickGain.gain.setValueAtTime(0.1, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.024);

      const partials = [
        { freq: 1174.66, amp: 0.16, decay: 1.55 },
        { freq: 2349.32, amp: 0.08, decay: 0.9 },
        { freq: 3440.0, amp: 0.04, decay: 0.5 },
        { freq: 4698.64, amp: 0.02, decay: 0.3 }
      ];
      for (const p of partials) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(p.amp, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + p.decay + 0.05);
      }
    } catch {
      // Ignore audio errors
    }
  }

  function destroy() {
    if (ctx) {
      try {
        ctx.close();
      } catch {
        // Ignore close errors
      }
      ctx = null;
    }
  }

  return { ensureContext, playRatchetClick, playEscapementTick, playKitchenBell, destroy };
}

function createPomodoroController(getState, patchState, { onPhaseComplete, nowFn = () => Date.now() } = {}) {
  const sound = createMechanicalSoundEngine(getState);
  let phase = 'focus'; // 'focus' | 'short' | 'long'
  let modeLabel = 'FOCUS';
  let running = false;
  let done = false;
  let completedRounds = 0;
  let totalSec = (getState().pomoFocusMin || 25) * 60;
  let remainingSec = totalSec;
  let endAt = null;
  let intervalId = null;
  let lastWholeSec = Math.ceil(remainingSec);
  let lastCompletionAt = 0;
  const listeners = new Set();

  function phaseDurationSec(targetPhase) {
    const s = getState();
    if (targetPhase === 'short') return clamp(Number(s.pomoShortMin) || 5, 1, 45) * 60;
    if (targetPhase === 'long') return clamp(Number(s.pomoLongMin) || 15, 1, 60) * 60;
    return clamp(Number(s.pomoFocusMin) || 25, 1, 60) * 60;
  }

  const readDurations = () => ({
    focus: phaseDurationSec('focus'),
    short: phaseDurationSec('short'),
    long: phaseDurationSec('long')
  });
  let seenDurations = readDurations();

  // Settings changed: an untouched timer picks up the new length, a started one keeps its own.
  function notify() {
    const durations = readDurations();
    const changed = durations[phase] !== seenDurations[phase];
    seenDurations = durations;
    if (changed && !running && !done && remainingSec >= totalSec) {
      totalSec = remainingSec = lastWholeSec = durations[phase];
    }
    emit();
  }

  function getLiveRemainingSec() {
    if (running && endAt != null) {
      return Math.max(0, (endAt - nowFn()) / 1000);
    }
    return remainingSec;
  }

  function snapshot() {
    const rem = getLiveRemainingSec();
    const progress = totalSec > 0 ? clamp(1 - rem / totalSec, 0, 1) : 0;
    return {
      phase,
      phaseLabel: PHASE_LABELS[phase] || 'Focus',
      modeLabel,
      running,
      done,
      totalSec,
      remainingSec: rem,
      clock: formatClock(rem),
      progress,
      completedRounds,
      cycleStep: completedRounds % 4,
      lastCompletionAt
    };
  }

  function emit() {
    const snap = snapshot();
    for (const fn of listeners) fn(snap);
  }

  function stopTick() {
    if (intervalId != null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function advancePhase(autoCompleted = false) {
    stopTick();
    running = false;
    endAt = null;
    const finishedPhase = phase;
    if (phase === 'focus') {
      completedRounds += 1;
      phase = completedRounds % 4 === 0 ? 'long' : 'short';
    } else {
      phase = 'focus';
    }
    modeLabel = phase === 'focus' ? 'FOCUS' : phase === 'long' ? 'LONG BREAK' : 'SHORT BREAK';
    totalSec = phaseDurationSec(phase);
    remainingSec = totalSec;
    lastWholeSec = Math.ceil(remainingSec);
    done = autoCompleted;

    if (autoCompleted) {
      lastCompletionAt = nowFn();
      sound.playKitchenBell();
      if (typeof onPhaseComplete === 'function') {
        onPhaseComplete(finishedPhase, phase, completedRounds);
      }
    }
    emit();
  }

  function tick() {
    if (!running || endAt == null) return;
    const left = Math.max(0, (endAt - nowFn()) / 1000);
    if (left <= 0.05) {
      advancePhase(true);
      return;
    }
    const whole = Math.ceil(left);
    if (whole !== lastWholeSec) {
      if (whole < lastWholeSec && whole > 0) sound.playEscapementTick();
      lastWholeSec = whole;
      remainingSec = left;
      emit();
    } else {
      remainingSec = left;
    }
  }

  function start() {
    if (running) return;
    done = false;
    if (remainingSec <= 0) {
      totalSec = phaseDurationSec(phase);
      remainingSec = totalSec;
    }
    running = true;
    endAt = nowFn() + remainingSec * 1000;
    lastWholeSec = Math.ceil(remainingSec);
    stopTick();
    intervalId = setInterval(tick, 200);
    emit();
  }

  function pause() {
    if (!running) return;
    remainingSec = getLiveRemainingSec();
    running = false;
    endAt = null;
    stopTick();
    emit();
  }

  function toggle() {
    if (running) pause();
    else start();
  }

  function reset() {
    stopTick();
    running = false;
    done = false;
    endAt = null;
    remainingSec = totalSec > 0 ? totalSec : phaseDurationSec(phase);
    lastWholeSec = Math.ceil(remainingSec);
    emit();
  }

  function setPhase(nextPhase) {
    if (!['focus', 'short', 'long'].includes(nextPhase)) return;
    stopTick();
    running = false;
    done = false;
    endAt = null;
    phase = nextPhase;
    modeLabel = nextPhase === 'focus' ? 'FOCUS' : nextPhase === 'long' ? 'LONG BREAK' : 'SHORT BREAK';
    totalSec = phaseDurationSec(phase);
    remainingSec = totalSec;
    lastWholeSec = Math.ceil(remainingSec);
    emit();
  }

  function selectDurationPreset(minutes, label = 'FOCUS') {
    stopTick();
    running = false;
    done = false;
    endAt = null;
    const secs = clamp(Math.round(Number(minutes) || 25) * 60, 60, 3600);
    modeLabel = label;
    phase = label.includes('SHORT') ? 'short' : label.includes('LONG') ? 'long' : 'focus';
    totalSec = secs;
    remainingSec = secs;
    lastWholeSec = Math.ceil(secs);
    emit();
  }

  function setCustomSeconds(seconds, { label, commitConfigured = true, pauseTimer = true } = {}) {
    const clamped = clamp(Number(seconds) || 0, 0, 3600);
    if (pauseTimer) {
      stopTick();
      running = false;
      endAt = null;
    } else if (running) {
      endAt = nowFn() + clamped * 1000;
    }
    done = false;
    remainingSec = clamped;
    if (commitConfigured && clamped > 0) totalSec = clamped;
    if (label) {
      modeLabel = label;
      phase = label.includes('SHORT') ? 'short' : label.includes('LONG') ? 'long' : 'focus';
    }
    lastWholeSec = Math.ceil(remainingSec);
    emit();
  }

  function applyPreset(preset) {
    if (!preset) return;
    patchState(
      {
        pomoFocusMin: preset.focus,
        pomoShortMin: preset.short,
        pomoLongMin: preset.long
      },
      { rerender: false }
    );
    selectDurationPreset(preset.focus, 'FOCUS');
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(snapshot());
    return () => listeners.delete(fn);
  }

  function destroy() {
    stopTick();
    listeners.clear();
    sound.destroy();
  }

  return {
    sound,
    snapshot,
    getLiveRemainingSec,
    start,
    pause,
    toggle,
    reset,
    skip: () => advancePhase(false),
    setPhase,
    selectDurationPreset,
    setCustomSeconds,
    applyPreset,
    notify,
    tick,
    subscribe,
    destroy
  };
}

function makeEl(doc, tag, props = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, String(v));
  }
  for (const ch of Array.isArray(children) ? children : [children]) {
    if (ch == null || ch === false) continue;
    node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
  }
  return node;
}

// Clean compact Pomodoro widget (Theme Studio footer strip OR Minimal standalone pane)
function mountPomodoroWidget(doc, { controller, getState, patchState, standalone = false, expanded = false, onToggleExpand, onPopout }) {
  let isExpanded = standalone || Boolean(expanded);

  const root = makeEl(doc, 'div', {
    className: `ots-pomo${standalone ? ' is-standalone' : ' is-strip'}${isExpanded ? ' is-open' : ''}`
  });

  const phaseDot = makeEl(doc, 'span', { className: 'ots-pomo-dot' });
  const phaseText = makeEl(doc, 'span', { className: 'ots-pomo-phase' });
  const clockEl = makeEl(doc, 'span', { className: 'ots-pomo-clock' });

  const playBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-pomo-icon-btn is-primary',
    title: 'Start / Pause',
    onClick: (e) => {
      e.stopPropagation();
      controller.sound.ensureContext();
      controller.toggle();
    }
  });

  const resetBtn = makeEl(
    doc,
    'button',
    {
      type: 'button',
      className: 'ots-pomo-icon-btn',
      title: 'Reset current timer',
      onClick: (e) => {
        e.stopPropagation();
        controller.reset();
      }
    },
    [createSvgIcon(doc, 'reset', 12)]
  );

  const skipBtn = makeEl(
    doc,
    'button',
    {
      type: 'button',
      className: 'ots-pomo-icon-btn',
      title: 'Skip to next phase',
      onClick: (e) => {
        e.stopPropagation();
        controller.skip();
      }
    },
    [createSvgIcon(doc, 'skip', 12)]
  );

  const soundBtn = makeEl(doc, 'button', {
    type: 'button',
    className: 'ots-pomo-icon-btn',
    title: 'Toggle sound',
    onClick: (e) => {
      e.stopPropagation();
      const cur = getState().pomoTickSound || 'full';
      const next = cur === 'mute' ? 'full' : 'mute';
      patchState({ pomoTickSound: next, pomoSound: next !== 'mute' }, { rerender: false });
      controller.notify();
    }
  });

  const tomatoSwitchBtn = standalone
    ? makeEl(doc, 'button', {
        type: 'button',
        className: 'ots-pomo-chip',
        text: 'Tomato Dial',
        title: 'Switch back to Tactile Tomato Dial',
        onClick: () => {
          patchState({ pomoStyle: 'tomato' }, { rerender: false });
          controller.notify();
        }
      })
    : null;

  const popoutBtn =
    !standalone && typeof onPopout === 'function'
      ? makeEl(
          doc,
          'button',
          {
            type: 'button',
            className: 'ots-pomo-icon-btn',
            title: 'Open Pomodoro Tomato Sidebar',
            onClick: (e) => {
              e.stopPropagation();
              onPopout();
            }
          },
          [createSvgIcon(doc, 'external', 11)]
        )
      : null;

  const chevronBtn = !standalone
    ? makeEl(
        doc,
        'button',
        {
          type: 'button',
          className: 'ots-pomo-icon-btn ots-pomo-chevron',
          title: 'Expand / collapse Pomodoro controls',
          onClick: (e) => {
            e.stopPropagation();
            isExpanded = !isExpanded;
            root.classList.toggle('is-open', isExpanded);
            details.classList.toggle('is-hidden', !isExpanded);
            if (typeof onToggleExpand === 'function') onToggleExpand(isExpanded);
          }
        },
        [createSvgIcon(doc, 'chevron-right', 12)]
      )
    : null;

  const progressFill = makeEl(doc, 'div', { className: 'ots-pomo-progress-fill' });
  const progressBar = makeEl(doc, 'div', { className: 'ots-pomo-progress' }, [progressFill]);

  const headerRow = makeEl(
    doc,
    'div',
    {
      className: 'ots-pomo-row',
      onClick: !standalone
        ? () => {
            isExpanded = !isExpanded;
            root.classList.toggle('is-open', isExpanded);
            details.classList.toggle('is-hidden', !isExpanded);
            if (typeof onToggleExpand === 'function') onToggleExpand(isExpanded);
          }
        : null
    },
    [
      makeEl(doc, 'div', { className: 'ots-pomo-meta' }, [phaseDot, phaseText, clockEl]),
      makeEl(doc, 'div', { className: 'ots-pomo-controls' }, [
        playBtn,
        resetBtn,
        standalone ? skipBtn : null,
        standalone ? soundBtn : null,
        popoutBtn,
        chevronBtn
      ])
    ]
  );

  const phaseTabs = ['focus', 'short', 'long'].map((p) =>
    makeEl(doc, 'button', {
      type: 'button',
      className: 'ots-pomo-chip',
      'data-phase': p,
      text: PHASE_LABELS[p],
      onClick: () => controller.setPhase(p)
    })
  );

  const presetBtns = POMO_PRESETS.map((pr) =>
    makeEl(doc, 'button', {
      type: 'button',
      className: 'ots-pomo-chip',
      text: pr.label,
      title: `${pr.focus}m focus · ${pr.short}m break`,
      onClick: () => controller.applyPreset(pr)
    })
  );

  const roundDots = [0, 1, 2, 3].map(() => makeEl(doc, 'span', { className: 'ots-pomo-round-dot' }));
  const roundCountEl = makeEl(doc, 'span', { className: 'ots-pomo-rounds-label' });

  const details = makeEl(doc, 'div', { className: `ots-pomo-details${isExpanded ? '' : ' is-hidden'}` }, [
    makeEl(doc, 'div', { className: 'ots-pomo-chip-row' }, phaseTabs),
    makeEl(doc, 'div', { className: 'ots-pomo-subrow' }, [
      makeEl(doc, 'div', { className: 'ots-pomo-chip-row' }, presetBtns),
      !standalone ? makeEl(doc, 'div', { className: 'ots-pomo-controls' }, [skipBtn, soundBtn]) : null
    ]),
    makeEl(doc, 'div', { className: 'ots-pomo-rounds' }, [
      makeEl(doc, 'div', { className: 'ots-pomo-dot-group' }, roundDots),
      tomatoSwitchBtn,
      roundCountEl
    ])
  ]);

  root.appendChild(headerRow);
  root.appendChild(progressBar);
  root.appendChild(details);

  const unsubscribe = controller.subscribe((snap) => {
    const s = getState();
    const muted = s.pomoSound === false || s.pomoTickSound === 'mute';
    root.classList.toggle('is-running', snap.running);
    root.classList.toggle('is-break', snap.phase !== 'focus');
    root.classList.toggle('is-idle', !snap.running && !snap.done && snap.remainingSec >= snap.totalSec);
    phaseText.textContent = snap.phaseLabel;
    clockEl.textContent = snap.clock;
    progressFill.style.width = `${(snap.progress * 100).toFixed(2)}%`;

    while (playBtn.firstChild) playBtn.removeChild(playBtn.firstChild);
    playBtn.appendChild(createSvgIcon(doc, snap.running ? 'pause' : 'play', 11));
    playBtn.title = snap.running ? 'Pause' : 'Start';

    while (soundBtn.firstChild) soundBtn.removeChild(soundBtn.firstChild);
    soundBtn.appendChild(createSvgIcon(doc, muted ? 'volume-x' : 'volume', 12));
    soundBtn.classList.toggle('is-muted', muted);

    phaseTabs.forEach((btn) => btn.classList.toggle('is-active', btn.getAttribute('data-phase') === snap.phase));
    presetBtns.forEach((btn, idx) => {
      const pr = POMO_PRESETS[idx];
      btn.classList.toggle('is-active', s.pomoFocusMin === pr.focus && s.pomoShortMin === pr.short);
    });
    const filled = snap.completedRounds > 0 && snap.cycleStep === 0 && snap.phase === 'long' ? 4 : snap.cycleStep;
    roundDots.forEach((d, idx) => d.classList.toggle('is-done', idx < filled));
    roundCountEl.textContent = snap.completedRounds === 1 ? '1 session' : `${snap.completedRounds} sessions`;
  });

  return { el: root, destroy: unsubscribe };
}

class PomodoroView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this._cleanup = null;
    this._styleWatcher = null;
    this._mountedStyle = null;
  }

  getViewType() {
    return VIEW_TYPE_POMODORO;
  }

  getDisplayText() {
    return 'Pomodoro';
  }

  getIcon() {
    return 'timer';
  }

  mountForCurrentStyle() {
    const container = this.contentEl;
    const doc = container.ownerDocument || document;
    const style = this.plugin.getState().pomoStyle || 'tomato';
    if (this._mountedStyle === style && this._cleanup) return;
    this._mountedStyle = style;

    if (this._cleanup) {
      this._cleanup();
      this._cleanup = null;
    }
    container.empty();
    container.addClass('ots-pomo-view-container');

    const mounted =
      style === 'minimal'
        ? mountPomodoroWidget(doc, {
            controller: this.plugin.pomodoro,
            getState: () => this.plugin.getState(),
            patchState: (patch, opts) => this.plugin.patchState(patch, opts),
            standalone: true
          })
        : mountTomatoPomodoro(doc, {
            controller: this.plugin.pomodoro,
            getState: () => this.plugin.getState(),
            patchState: (patch, opts) => this.plugin.patchState(patch, opts)
          });

    this._cleanup = mounted.destroy;
    container.appendChild(mounted.el);
  }

  async onOpen() {
    this.mountForCurrentStyle();
    if (this._styleWatcher) this._styleWatcher();
    this._styleWatcher = this.plugin.pomodoro.subscribe(() => {
      const want = this.plugin.getState().pomoStyle || 'tomato';
      if (want !== this._mountedStyle) this.mountForCurrentStyle();
    });
  }

  async onClose() {
    if (this._styleWatcher) {
      this._styleWatcher();
      this._styleWatcher = null;
    }
    if (this._cleanup) {
      this._cleanup();
      this._cleanup = null;
    }
    this._mountedStyle = null;
    this.contentEl.empty();
  }
}

let activePomoPop = null;
let activePomoPopCleanup = null;

function closePomodoroPopover() {
  if (activePomoPopCleanup) {
    activePomoPopCleanup();
    activePomoPopCleanup = null;
  }
  if (activePomoPop && activePomoPop.parentNode) {
    activePomoPop.parentNode.removeChild(activePomoPop);
  }
  activePomoPop = null;
}

function togglePomodoroPopover(doc, anchorEl, { controller, getState, patchState }) {
  if (activePomoPop) {
    closePomodoroPopover();
    return false;
  }

  const pop = makeEl(doc, 'div', {
    className: 'ots-pomo-popover',
    role: 'dialog',
    'aria-label': 'Pomodoro Timer'
  });

  let innerCleanup = null;
  let mountedStyle = null;

  const mountInner = () => {
    const style = getState().pomoStyle || 'tomato';
    if (mountedStyle === style && innerCleanup) return;
    mountedStyle = style;
    if (innerCleanup) {
      innerCleanup();
      innerCleanup = null;
    }
    while (pop.firstChild) pop.removeChild(pop.firstChild);
    const mounted =
      style === 'minimal'
        ? mountPomodoroWidget(doc, { controller, getState, patchState, standalone: true })
        : mountTomatoPomodoro(doc, { controller, getState, patchState });
    innerCleanup = mounted.destroy;
    pop.appendChild(mounted.el);
  };

  mountInner();
  const styleUnsub = controller.subscribe(() => {
    const want = getState().pomoStyle || 'tomato';
    if (want !== mountedStyle) mountInner();
  });

  doc.body.appendChild(pop);

  const win = doc.defaultView || window;
  const rect = anchorEl && anchorEl.getBoundingClientRect ? anchorEl.getBoundingClientRect() : null;
  const popW = Math.min(316, win.innerWidth - 24);
  pop.style.width = `${popW}px`;
  if (rect) {
    const rightGap = Math.max(12, Math.round(win.innerWidth - rect.right));
    const bottomGap = Math.max(44, Math.round(win.innerHeight - rect.top + 10));
    pop.style.right = `${Math.min(rightGap, Math.max(12, win.innerWidth - popW - 12))}px`;
    pop.style.bottom = `${bottomGap}px`;
  } else {
    pop.style.right = '14px';
    pop.style.bottom = '48px';
  }

  const onOutside = (e) => {
    const t = e.target;
    if (pop.contains(t)) return;
    if (anchorEl && anchorEl.contains && anchorEl.contains(t)) return;
    if (t && t.closest && t.closest('.ots-color-pop')) return;
    closePomodoroPopover();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closePomodoroPopover();
  };
  const timerId = setTimeout(() => {
    doc.addEventListener('pointerdown', onOutside);
    doc.addEventListener('keydown', onKey);
  }, 0);

  activePomoPop = pop;
  activePomoPopCleanup = () => {
    clearTimeout(timerId);
    styleUnsub();
    if (innerCleanup) innerCleanup();
    doc.removeEventListener('pointerdown', onOutside);
    doc.removeEventListener('keydown', onKey);
  };
  return true;
}

module.exports = {
  VIEW_TYPE_POMODORO,
  POMO_PRESETS,
  formatClock,
  createPomodoroController,
  mountPomodoroWidget,
  togglePomodoroPopover,
  closePomodoroPopover,
  PomodoroView
};

};

__otsModules["view.js"] = function(require, module, exports) {
'use strict';

const { ItemView, Menu, Notice } = require('obsidian');
const { el, setColorLibraryBridge } = require('./ui-helpers.js');
const { closeColorPopover } = require('./color-popover.js');
const { mountPomodoroWidget } = require('./pomodoro.js');
const { createSvgIcon } = require('./icons.js');
const { isSavedThemeDirty } = require('./state.js');
const { renderPresetsTab } = require('./tab-presets.js');
const { renderCustomizeTab } = require('./tab-customize.js');
const { renderInspectorTab } = require('./tab-inspector.js');

const VIEW_TYPE_THEME_STUDIO = 'obsidian-theme-studio-view';

const TABS = [
  { id: 'themes', label: 'Themes' },
  { id: 'customize', label: 'Customize' },
  { id: 'inspector', label: 'Inspector' }
];

class ThemeStudioView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this._pomoCleanup = null;
    this.uiState = {
      activeTab: 'themes',
      pomoExpanded: false,
      solarizedMode: null,
      inspectorQuery: '',
      inspectorFilter: 'all',
      renamingThemeId: null,
      openFolders: {
        // Themes tab folders
        'themes-run': false,
        'themes-palettes': true,
        'themes-custom': true,
        'themes-export': false,
        // Customize tab folders
        'cust-surfaces': false,
        'cust-accent': false,
        'cust-text': false,
        'cust-canvas': false,
        'cust-geometry': false,
        'cust-typography': false,
        // Inspector category folders
        'insp-surfaces': true,
        'insp-accent': true
      }
    };
  }

  getViewType() {
    return VIEW_TYPE_THEME_STUDIO;
  }

  getDisplayText() {
    return 'Theme Studio';
  }

  getIcon() {
    return 'palette';
  }

  async onOpen() {
    this.plugin.rescanRuntime(false);
    this.render();
  }

  async onClose() {
    closeColorPopover();
    if (this._pomoCleanup) {
      this._pomoCleanup();
      this._pomoCleanup = null;
    }
    this.contentEl.empty();
  }

  refresh() {
    this.render();
  }

  isFolderOpen(key, fallback = false) {
    if (Object.prototype.hasOwnProperty.call(this.uiState.openFolders, key)) {
      return Boolean(this.uiState.openFolders[key]);
    }
    return fallback;
  }

  setFolderOpen(key, open) {
    this.uiState.openFolders[key] = Boolean(open);
  }

  // Shared "⋯" button that opens a native Obsidian menu under itself
  menuButton(doc, label, buildItems) {
    return el(
      doc,
      'button',
      {
        type: 'button',
        className: 'ots-menu-btn',
        'aria-label': label,
        'aria-haspopup': 'menu',
        onClick: (e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const menu = new Menu();
          buildItems(menu);
          menu.showAtPosition({ x: rect.left, y: rect.bottom + 4 }, doc);
        }
      },
      [createSvgIcon(doc, 'more', 15)]
    );
  }

  renderTweakingBanner(doc, state) {
    if (!state.activeCustomThemeId) return null;
    const entry = state.savedThemes.find((t) => t.id === state.activeCustomThemeId);
    if (!entry) return null;

    const dirty = isSavedThemeDirty(state, entry.id);
    const isRenaming = this.uiState.renamingThemeId === entry.id;

    if (isRenaming) {
      const renameInput = el(doc, 'input', {
        type: 'text',
        className: 'ots-input ots-rename-input',
        value: entry.name,
        maxlength: 48
      });
      return el(
        doc,
        'form',
        {
          className: 'ots-tweak-bar is-renaming',
          onSubmit: (e) => {
            e.preventDefault();
            if (this.plugin.updateSavedThemeById(entry.id, { name: renameInput.value, keepAppearance: true })) {
              this.uiState.renamingThemeId = null;
              this.render();
            }
          }
        },
        [
          renameInput,
          el(doc, 'div', { className: 'ots-btn-row' }, [
            el(doc, 'button', { type: 'submit', className: 'ots-btn is-primary ots-btn-xs', text: 'Save Name' }),
            el(doc, 'button', {
              type: 'button',
              className: 'ots-btn ots-btn-xs',
              text: 'Cancel',
              onClick: () => {
                this.uiState.renamingThemeId = null;
                this.render();
              }
            })
          ])
        ]
      );
    }

    return el(doc, 'div', { className: `ots-tweak-bar${dirty ? ' is-dirty' : ''}`, 'data-ots-tweak-bar': '1' }, [
      el(doc, 'div', { className: 'ots-tweak-info' }, [
        el(doc, 'strong', { className: 'ots-tweak-name', text: entry.name }),
        el(doc, 'span', {
          className: `ots-dirty-pill${dirty ? ' is-dirty' : ''}`,
          'data-ots-dirty-pill': '1',
          text: dirty ? 'Unsaved' : 'Saved'
        })
      ]),
      el(doc, 'button', {
        type: 'button',
        className: 'ots-btn ots-btn-xs ots-tweak-update',
        text: 'Update',
        title: `Save tweaks back into "${entry.name}"`,
        onClick: () => this.plugin.updateSavedThemeById(entry.id)
      }),
      this.menuButton(doc, 'Theme actions', (menu) => {
        menu.addItem((item) =>
          item
            .setTitle('Save a copy')
            .setIcon('copy')
            .onClick(() => this.plugin.saveCurrentTheme(`${entry.name} Copy`))
        );
        menu.addItem((item) =>
          item
            .setTitle('Rename')
            .setIcon('pencil')
            .onClick(() => {
              this.uiState.renamingThemeId = entry.id;
              this.render();
            })
        );
        menu.addItem((item) =>
          item
            .setTitle('Done tweaking')
            .setIcon('check')
            .onClick(() => this.plugin.patchState({ activeCustomThemeId: null }, { rerender: true }))
        );
      })
    ]);
  }

  refreshDirtyIndicator() {
    const state = this.plugin.getState();
    if (!state.activeCustomThemeId) return;
    const pill = this.contentEl.querySelector('[data-ots-dirty-pill="1"]');
    if (!pill) return;
    const dirty = isSavedThemeDirty(state, state.activeCustomThemeId);
    pill.textContent = dirty ? 'Unsaved' : 'Saved';
    pill.classList.toggle('is-dirty', dirty);
    pill.closest('.ots-tweak-bar')?.classList.toggle('is-dirty', dirty);
  }

  render() {
    const container = this.contentEl;
    const doc = container.ownerDocument || document;
    const state = this.plugin.getState();
    const snapshot = this.plugin.getSnapshot();

    setColorLibraryBridge({
      getLibrary: () => {
        const s = this.plugin.getState();
        return { recentColors: s.recentColors || [], colorLibrary: s.colorLibrary || [] };
      },
      onRecordRecent: (hex) => {
        const s = this.plugin.getState();
        const next = [hex, ...(s.recentColors || []).filter((c) => c !== hex)].slice(0, 12);
        this.plugin.patchState({ recentColors: next }, { rerender: false });
      },
      onToggleLibrary: (hex, removeOnly) => {
        const s = this.plugin.getState();
        const list = s.colorLibrary || [];
        const exists = list.includes(hex);
        const next = exists || removeOnly ? list.filter((c) => c !== hex) : [hex, ...list].slice(0, 18);
        this.plugin.patchState({ colorLibrary: next }, { rerender: false });
      }
    });

    container.empty();
    container.addClass('ots-view-container');

    const isLightTone =
      state.customizationEnabled && state.enableSurfaceCustomization
        ? state.glassLightness >= 52
        : snapshot?.isDark === false;
    const rootClass = `ots-root${state.isolateStudioUi ? ' is-isolated' : ''}${
      isLightTone ? ' is-light-host' : ' is-dark-host'
    }`;

    const enableCheckbox = el(doc, 'input', {
      type: 'checkbox',
      className: 'ots-check',
      checked: state.customizationEnabled
    });
    enableCheckbox.addEventListener('change', () => {
      this.plugin.patchState({ customizationEnabled: Boolean(enableCheckbox.checked) }, { rerender: true });
    });

    const header = el(doc, 'header', { className: 'ots-header' }, [
      el(doc, 'div', { className: 'ots-header-top' }, [
        el(doc, 'div', { className: 'ots-brand' }, [
          el(doc, 'strong', { className: 'ots-title', text: 'Theme Studio' }),
          state.customizationEnabled ? null : el(doc, 'span', { className: 'ots-hint', text: 'Off' })
        ]),
        el(doc, 'div', { className: 'ots-header-actions' }, [
          this.menuButton(doc, 'Studio options', (menu) => {
            menu.addItem((item) =>
              item
                .setTitle('Studio follows my theme')
                .setChecked(!state.isolateStudioUi)
                .onClick(() =>
                  this.plugin.patchState({ isolateStudioUi: !state.isolateStudioUi }, { rerender: true })
                )
            );
            menu.addSeparator();
            menu.addItem((item) =>
              item
                .setTitle('Reset all overrides')
                .setIcon('rotate-ccw')
                .setWarning(true)
                .onClick(() => this.plugin.resetOverrides())
            );
          }),
          el(doc, 'label', { className: 'ots-master-toggle', title: 'Toggle Theme Studio overrides (A/B compare)' }, [
            el(doc, 'span', { className: 'ots-switch' }, [
              enableCheckbox,
              el(doc, 'span', { className: 'ots-switch-track' })
            ])
          ])
        ])
      ]),
      el(
        doc,
        'nav',
        { className: 'ots-tabs', role: 'tablist' },
        TABS.map((t) =>
          el(doc, 'button', {
            type: 'button',
            role: 'tab',
            'aria-selected': this.uiState.activeTab === t.id ? 'true' : 'false',
            className: `ots-tab-btn${this.uiState.activeTab === t.id ? ' is-active' : ''}`,
            text: t.label,
            onClick: () => {
              this.uiState.activeTab = t.id;
              this.render();
            }
          })
        )
      )
    ]);

    const ctx = {
      state,
      snapshot,
      uiState: this.uiState,
      enabledPlugins: this.app?.plugins?.enabledPlugins || new Set(),
      getState: () => this.plugin.getState(),
      isFolderOpen: (key, fallback) => this.isFolderOpen(key, fallback),
      setFolderOpen: (key, open) => this.setFolderOpen(key, open),
      patchState: (patch, opts) => {
        const next = this.plugin.patchState(patch, opts);
        if (!opts || !opts.rerender) this.refreshDirtyIndicator();
        return next;
      },
      replaceState: (next, opts) => this.plugin.replaceState(next, opts),
      render: () => this.render(),
      switchTab: (tabId) => {
        this.uiState.activeTab = tabId;
        this.render();
      },
      onRescan: () => {
        this.plugin.rescanRuntime(true);
        new Notice('Rescanned live Obsidian styles & colors.');
      },
      onAdoptLive: () => {
        this.plugin.adoptLiveTheme();
        this.uiState.activeTab = 'customize';
        this.uiState.openFolders['cust-surfaces'] = true;
        this.render();
        new Notice('Adopted current Obsidian theme into sliders.');
      },
      onSaveTheme: (name) => this.plugin.saveCurrentTheme(name),
      onDeleteTheme: (id) => this.plugin.deleteSavedTheme(id),
      onApplySaved: (id) => this.plugin.applySavedThemeById(id),
      onTweakSaved: (id) => {
        this.plugin.applySavedThemeById(id);
        this.uiState.activeTab = 'customize';
        this.uiState.openFolders['cust-surfaces'] = true;
        this.uiState.openFolders['cust-accent'] = true;
        this.render();
      },
      onExportSnippet: () => this.plugin.exportCssSnippetToVault(),
      onCopyCss: () => this.plugin.copyCssSnippetToClipboard(),
      onExportJson: () => this.plugin.downloadStateJson(),
      onImportJson: (text) => this.plugin.importStateFromJson(text),
      onApplySwissToolbar: () => this.plugin.applySwissToolbarCommands(),
      onRestoreToolbar: () => this.plugin.restoreOriginalToolbarCommands(),
      onOpenPomodoro: () => this.plugin.openPomodoroView()
    };

    let tabBody;
    if (this.uiState.activeTab === 'themes') tabBody = renderPresetsTab(doc, ctx);
    else if (this.uiState.activeTab === 'customize') tabBody = renderCustomizeTab(doc, ctx);
    else tabBody = renderInspectorTab(doc, ctx);

    if (this._pomoCleanup) {
      this._pomoCleanup();
      this._pomoCleanup = null;
    }

    let pomoEl = null;
    if (this.plugin.pomodoro && state.pomoSidebarStrip !== false) {
      const mounted = mountPomodoroWidget(doc, {
        controller: this.plugin.pomodoro,
        getState: () => this.plugin.getState(),
        patchState: (patch, opts) => this.plugin.patchState(patch, opts),
        standalone: false,
        expanded: this.uiState.pomoExpanded,
        onToggleExpand: (open) => {
          this.uiState.pomoExpanded = open;
        },
        onPopout: () => this.plugin.openPomodoroView()
      });
      pomoEl = mounted.el;
      this._pomoCleanup = mounted.destroy;
    }

    const root = el(doc, 'div', { className: rootClass }, [
      header,
      this.renderTweakingBanner(doc, state),
      el(doc, 'div', { className: 'ots-body' }, [tabBody]),
      pomoEl
    ]);

    container.appendChild(root);
  }
}

module.exports = {
  VIEW_TYPE_THEME_STUDIO,
  ThemeStudioView
};

};

__otsModules["settings-tab.js"] = function(require, module, exports) {
'use strict';

const { PluginSettingTab, Setting } = require('obsidian');

class ThemeStudioSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    const state = this.plugin.getState();
    const snapshot = this.plugin.getSnapshot();

    containerEl.empty();
    containerEl.createEl('h2', { text: 'Theme Studio' });
    containerEl.createEl('p', {
      text: `Detected theme: ${snapshot?.activeThemeName || 'Default'} (${snapshot?.mode || 'dark'} mode, ${snapshot?.totalTokens || 0} CSS tokens scanned).`
    });

    new Setting(containerEl)
      .setName('Open Live Theme Studio')
      .setDesc('Open the docked side panel to inspect live CSS variables and customize your theme in real time.')
      .addButton((btn) =>
        btn
          .setButtonText('Open Theme Studio')
          .setCta()
          .onClick(() => this.plugin.openStudioView())
      );

    new Setting(containerEl)
      .setName('Enable live theme overrides')
      .setDesc('Toggle Theme Studio styling on or off without losing your preset or Inspector edits.')
      .addToggle((toggle) =>
        toggle.setValue(state.customizationEnabled).onChange((value) => {
          this.plugin.patchState({ customizationEnabled: value }, { rerender: true });
        })
      );

    new Setting(containerEl)
      .setName('Protect Theme Studio panel readability')
      .setDesc('Keep the Theme Studio panel styled with its own high-contrast Homme Made chrome so controls stay readable.')
      .addToggle((toggle) =>
        toggle.setValue(state.isolateStudioUi).onChange((value) => {
          this.plugin.patchState({ isolateStudioUi: value }, { rerender: true });
        })
      );

    new Setting(containerEl)
      .setName('Export current look as Obsidian CSS snippet')
      .setDesc('Writes a standalone CSS file into .obsidian/snippets/ so you can share or run it independently.')
      .addButton((btn) =>
        btn.setButtonText('Save CSS Snippet').onClick(() => this.plugin.exportCssSnippetToVault())
      );
  }
}

module.exports = { ThemeStudioSettingTab };

};

__otsModules["plugin.js"] = function(require, module, exports) {
'use strict';

const { Plugin, Notice } = require('obsidian');
const {
  DEFAULT_STATE,
  normalizeState,
  saveThemeToLibrary,
  deleteThemeFromLibrary,
  applySavedTheme,
  updateSavedThemeInLibrary,
  hydrateBaselineFromSnapshot,
  adoptSnapshotIntoState,
  exportStateJson,
  importStateJson
} = require('./state.js');
const { scanObsidianRuntime } = require('./runtime-scanner.js');
const { applyThemeCss, clearThemeCss, buildCssSnippet } = require('./css-engine.js');
const { createToolbarController } = require('./toolbar-studio.js');
const { createSmartEmbedController } = require('./smart-embeds.js');
const {
  VIEW_TYPE_POMODORO,
  createPomodoroController,
  togglePomodoroPopover,
  closePomodoroPopover,
  PomodoroView
} = require('./pomodoro.js');
const { createSvgIcon } = require('./icons.js');
const { buildTypistCommands } = require('./toolbar-preset.js');
const { VIEW_TYPE_THEME_STUDIO, ThemeStudioView } = require('./view.js');
const { ThemeStudioSettingTab } = require('./settings-tab.js');

class ObsidianThemeStudioPlugin extends Plugin {
  async onload() {
    this.state = normalizeState(await this.loadData());
    this.snapshot = null;
    this._saveTimer = null;
    this.toolbarController = createToolbarController(
      document,
      this.app,
      () => this.state,
      (patch, opts) => this.patchState(patch, opts)
    );
    this.smartEmbedController = createSmartEmbedController(document, this.app, () => this.state);
    this.pomodoro = createPomodoroController(
      () => this.state,
      (patch, opts) => this.patchState(patch, opts),
      {
        onPhaseComplete: (finished, next, rounds) => {
          const msg =
            finished === 'focus'
              ? `Focus complete (#${rounds}). Time for a ${next === 'long' ? 'long' : 'short'} break.`
              : 'Break finished — ready for your next focus round.';
          new Notice(msg, 6000);
        }
      }
    );
    this._pomoStatusUnsub = null;

    this.registerView(VIEW_TYPE_THEME_STUDIO, (leaf) => new ThemeStudioView(leaf, this));
    this.registerView(VIEW_TYPE_POMODORO, (leaf) => new PomodoroView(leaf, this));
    this.addSettingTab(new ThemeStudioSettingTab(this.app, this));

    // Live Pomodoro pill in Obsidian's bottom-right status bar (click pops up Tomato timer; right-click Start/Pause)
    if (typeof this.addStatusBarItem === 'function') {
      const sbEl = this.addStatusBarItem();
      sbEl.addClass('ots-pomo-status');
      sbEl.setAttribute('title', 'Pomodoro · Click to pop up timer · Right-click to Start/Pause');
      const icon = createSvgIcon(document, 'timer', 13, 'ots-svg-icon');
      const textSpan = document.createElement('span');
      sbEl.appendChild(icon);
      sbEl.appendChild(textSpan);
      sbEl.addEventListener('click', (e) => {
        e.stopPropagation();
        togglePomodoroPopover(document, sbEl, {
          controller: this.pomodoro,
          getState: () => this.state,
          patchState: (patch, opts) => this.patchState(patch, opts)
        });
      });
      sbEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.pomodoro.sound.ensureContext();
        this.pomodoro.toggle();
      });
      this._pomoStatusUnsub = this.pomodoro.subscribe((snap) => {
        const show = this.state.pomoShowStatusBar !== false;
        sbEl.toggleClass('is-hidden', !show);
        sbEl.toggleClass('is-running', snap.running);
        textSpan.textContent = snap.clock;
      });
    }

    this.addRibbonIcon('palette', 'Open Theme Studio', () => {
      this.openStudioView();
    });

    this.addCommand({
      id: 'open-theme-studio',
      name: 'Open Theme Studio',
      callback: () => this.openStudioView()
    });

    this.addCommand({
      id: 'toggle-theme-overrides',
      name: 'Toggle Live Theme Overrides (A/B Compare)',
      callback: () => {
        const next = !this.state.customizationEnabled;
        this.patchState({ customizationEnabled: next }, { rerender: true });
        new Notice(next ? 'Theme Studio overrides enabled.' : 'Theme Studio paused (inheriting native theme).');
      }
    });

    this.addCommand({
      id: 'adopt-live-theme',
      name: 'Adopt Current Obsidian Theme into Sliders',
      callback: () => {
        this.adoptLiveTheme();
        new Notice('Adopted current Obsidian theme into Theme Studio.');
      }
    });

    this.addCommand({
      id: 'rescan-runtime-styles',
      name: 'Rescan Live Obsidian Styles & Colors',
      callback: () => {
        this.rescanRuntime(true);
        new Notice(`Scanned ${this.snapshot?.totalTokens || 0} CSS variables from current Obsidian run.`);
      }
    });

    this.addCommand({
      id: 'export-css-snippet',
      name: 'Export Current Theme as Obsidian CSS Snippet',
      callback: () => this.exportCssSnippetToVault()
    });

    this.addCommand({
      id: 'peek-inline-link-embed',
      name: 'Peek / Smart Embed Link Under Cursor',
      callback: () => {
        const opened = this.smartEmbedController && this.smartEmbedController.openForActiveCursor();
        if (!opened) new Notice('Place your cursor on an inline http(s) link first.');
      }
    });

    this.addCommand({
      id: 'open-pomodoro-sidebar',
      name: 'Open Pomodoro Timer Sidebar',
      callback: () => this.openPomodoroView()
    });

    this.addCommand({
      id: 'pomodoro-toggle',
      name: 'Pomodoro: Start / Pause',
      callback: () => this.pomodoro && this.pomodoro.toggle()
    });

    this.addCommand({
      id: 'pomodoro-reset',
      name: 'Pomodoro: Reset Timer',
      callback: () => this.pomodoro && this.pomodoro.reset()
    });

    this.addCommand({
      id: 'pomodoro-skip',
      name: 'Pomodoro: Skip Phase',
      callback: () => this.pomodoro && this.pomodoro.skip()
    });

    // React automatically when user switches themes, light/dark mode, or snippets
    this.registerEvent(
      this.app.workspace.on('css-change', () => {
        this.rescanRuntime(true);
        if (this.pomodoro) this.pomodoro.notify();
      })
    );

    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => {
        if (this.toolbarController) this.toolbarController.sync();
      })
    );

    this.registerEvent(
      this.app.workspace.on('editor-change', () => {
        if (this.toolbarController) this.toolbarController.updateActiveFormatting();
      })
    );

    this.app.workspace.onLayoutReady(() => {
      this.rescanRuntime(false);
      this.applyLiveCss();
      this.toolbarController.start();
      this.smartEmbedController.start();
      this.openStudioView({ reveal: false });
      if (this.state.pomoPinRightSidebar !== false) {
        this.openPomodoroView({ reveal: false });
      }
      this.refreshViews();
    });
  }

  onunload() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    if (this.toolbarController) {
      this.toolbarController.destroy();
    }
    if (this.smartEmbedController) {
      this.smartEmbedController.destroy();
    }
    closePomodoroPopover();
    if (this._pomoStatusUnsub) {
      this._pomoStatusUnsub();
      this._pomoStatusUnsub = null;
    }
    if (this.pomodoro) {
      this.pomodoro.destroy();
    }
    clearThemeCss(document);
  }

  getState() {
    return this.state;
  }

  getSnapshot() {
    if (!this.snapshot) this.rescanRuntime(false);
    return this.snapshot;
  }

  rescanRuntime(refreshViews = true) {
    this.snapshot = scanObsidianRuntime(document, this.app, { ignoreOwnOverrides: true });
    // Logically inherit live Obsidian theme values into dormant sliders whenever overrides are off
    if (!this.state.customizationEnabled && Object.keys(this.state.tokenOverrides || {}).length === 0) {
      this.state = hydrateBaselineFromSnapshot(this.state, this.snapshot, { activate: false });
    }
    if (refreshViews) this.refreshViews();
    return this.snapshot;
  }

  applyLiveCss() {
    applyThemeCss(document, this.state);
    if (this.toolbarController) this.toolbarController.sync();
    if (this.pomodoro) this.pomodoro.notify();
  }

  scheduleSave() {
    if (this._saveTimer) clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null;
      this.saveData(this.state);
    }, 180);
  }

  patchState(patch, options = {}) {
    this.state = normalizeState({ ...this.state, ...patch });
    this.applyLiveCss();
    this.scheduleSave();
    if (options.rerender) this.refreshViews();
    return this.state;
  }

  replaceState(nextState, options = {}) {
    this.state = normalizeState(nextState);
    this.applyLiveCss();
    this.scheduleSave();
    if (options.rerender !== false) this.refreshViews();
    return this.state;
  }

  adoptLiveTheme() {
    const snap = scanObsidianRuntime(document, this.app, { ignoreOwnOverrides: true });
    this.snapshot = snap;
    this.state = adoptSnapshotIntoState(this.state, snap);
    this.applyLiveCss();
    this.scheduleSave();
    this.refreshViews();
  }

  resetOverrides() {
    const base = normalizeState({
      ...DEFAULT_STATE,
      savedThemes: this.state.savedThemes,
      isolateStudioUi: this.state.isolateStudioUi
    });
    const snap = scanObsidianRuntime(document, this.app, { ignoreOwnOverrides: true });
    this.snapshot = snap;
    this.state = hydrateBaselineFromSnapshot(base, snap, { activate: false });
    this.applyLiveCss();
    this.scheduleSave();
    this.refreshViews();
    new Notice('Reset overrides — now inheriting your native Obsidian theme.');
  }

  saveCurrentTheme(name) {
    const res = saveThemeToLibrary(this.state, name);
    if (!res.ok) {
      new Notice(res.error);
      return false;
    }
    this.replaceState(res.state, { rerender: true });
    new Notice(`Saved theme "${res.entry.name}".`);
    return true;
  }

  updateSavedThemeById(id, options = {}) {
    const res = updateSavedThemeInLibrary(this.state, id, options);
    if (!res.ok) {
      new Notice(res.error);
      return false;
    }
    this.replaceState(res.state, { rerender: true });
    new Notice(options.name ? `Renamed theme to "${res.entry.name}".` : `Updated "${res.entry.name}".`);
    return true;
  }

  deleteSavedTheme(id) {
    this.replaceState(deleteThemeFromLibrary(this.state, id), { rerender: true });
    new Notice('Deleted saved theme.');
  }

  applySavedThemeById(id) {
    this.replaceState(applySavedTheme(this.state, id), { rerender: true });
  }

  async copyCssSnippetToClipboard() {
    const css = buildCssSnippet(this.state, { name: this.state.activePreset });
    try {
      await navigator.clipboard.writeText(css);
      new Notice('Copied Obsidian CSS snippet to clipboard.');
    } catch {
      new Notice('Could not access clipboard.');
    }
  }

  async exportCssSnippetToVault() {
    const activeCustom = this.state.savedThemes.find((t) => t.id === this.state.activeCustomThemeId);
    const baseName = activeCustom ? activeCustom.name : this.state.activePreset || 'custom';
    const slug = String(baseName)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'custom';
    const snippetsDir = `${this.app.vault.configDir}/snippets`;
    const filePath = `${snippetsDir}/theme-studio-${slug}.css`;
    const css = buildCssSnippet(this.state, { name: baseName });
    try {
      const adapter = this.app.vault.adapter;
      if (!(await adapter.exists(snippetsDir))) {
        await adapter.mkdir(snippetsDir);
      }
      await adapter.write(filePath, css);
      new Notice(`Saved snippet: ${filePath}`);
    } catch (err) {
      new Notice(`Failed to save snippet: ${err?.message || err}`);
    }
  }

  downloadStateJson() {
    const json = exportStateJson(this.state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `obsidian-theme-studio-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    new Notice('Exported Theme Studio JSON.');
  }

  importStateFromJson(text) {
    const res = importStateJson(this.state, text);
    if (!res.ok) {
      new Notice(res.error);
      return;
    }
    this.replaceState(res.state, { rerender: true });
    new Notice('Imported Theme Studio settings.');
  }

  async reloadEditingToolbarPlugin() {
    const mgr = this.app && this.app.plugins;
    if (!mgr || typeof mgr.disablePlugin !== 'function' || typeof mgr.enablePlugin !== 'function') return;
    if (mgr.enabledPlugins && mgr.enabledPlugins.has('editing-toolbar')) {
      await mgr.disablePlugin('editing-toolbar');
      await mgr.enablePlugin('editing-toolbar');
      setTimeout(() => this.toolbarController && this.toolbarController.sync(), 150);
    }
  }

  async applySwissToolbarCommands() {
    const adapter = this.app.vault.adapter;
    const baseDir = `${this.app.vault.configDir}/plugins/editing-toolbar`;
    const dataPath = `${baseDir}/data.json`;
    const backupPath = `${baseDir}/data.ots-backup.json`;

    try {
      if (!(await adapter.exists(dataPath))) {
        new Notice('Editing Toolbar plugin data.json not found. Make sure Editing Toolbar is installed.');
        return;
      }
      const raw = await adapter.read(dataPath);
      if (!(await adapter.exists(backupPath))) {
        await adapter.write(backupPath, raw);
      }
      const data = JSON.parse(raw);
      data.menuCommands = buildTypistCommands();
      data.aestheticStyle = 'default';
      data.positionStyle = 'top';
      data.Iscentered = true;
      await adapter.write(dataPath, JSON.stringify(data, null, 2));

      this.patchState(
        {
          customizationEnabled: true,
          enableToolbarCustomization: true,
          toolbarLayout: this.state.toolbarLayout || 'floating'
        },
        { rerender: true }
      );
      await this.reloadEditingToolbarPlugin();
      new Notice('Applied Typist Icons & Groups to Editing Toolbar (original backed up).');
    } catch (err) {
      new Notice(`Could not update Editing Toolbar: ${err?.message || err}`);
    }
  }

  async restoreOriginalToolbarCommands() {
    const adapter = this.app.vault.adapter;
    const baseDir = `${this.app.vault.configDir}/plugins/editing-toolbar`;
    const dataPath = `${baseDir}/data.json`;
    const backupPath = `${baseDir}/data.ots-backup.json`;

    try {
      if (!(await adapter.exists(backupPath))) {
        new Notice('No original Editing Toolbar backup found.');
        return;
      }
      const raw = await adapter.read(backupPath);
      await adapter.write(dataPath, raw);
      await this.reloadEditingToolbarPlugin();
      new Notice('Restored original Editing Toolbar layout.');
    } catch (err) {
      new Notice(`Could not restore backup: ${err?.message || err}`);
    }
  }

  refreshViews() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_THEME_STUDIO);
    for (const leaf of leaves) {
      if (leaf.view && typeof leaf.view.refresh === 'function') {
        leaf.view.refresh();
      }
    }
  }

  async openStudioView({ reveal = true } = {}) {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_THEME_STUDIO);
    let leaf = existing[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf('tab');
      await leaf.setViewState({
        type: VIEW_TYPE_THEME_STUDIO,
        active: Boolean(reveal)
      });
    }
    if (leaf && typeof leaf.setPinned === 'function') {
      leaf.setPinned(true);
    }
    if (reveal && leaf) {
      this.app.workspace.revealLeaf(leaf);
    }
  }

  async openPomodoroView({ reveal = true } = {}) {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_POMODORO);
    let leaf = existing[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf('tab');
      await leaf.setViewState({
        type: VIEW_TYPE_POMODORO,
        active: Boolean(reveal)
      });
    }
    if (leaf && typeof leaf.setPinned === 'function') {
      leaf.setPinned(true);
    }
    if (reveal && leaf) {
      this.app.workspace.revealLeaf(leaf);
    }
  }
}

module.exports = ObsidianThemeStudioPlugin;

};

module.exports = __otsRequire('plugin.js');
