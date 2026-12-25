// Colour maths with no dependencies: WCAG contrast, nearest passing colour, colour vision simulation.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', gray: '#808080', grey: '#808080', silver: '#c0c0c0', navy: '#000080', teal: '#008080', maroon: '#800000', purple: '#800080', lime: '#00ff00', aqua: '#00ffff', cyan: '#00ffff', magenta: '#ff00ff', fuchsia: '#ff00ff', olive: '#808000', pink: '#ffc0cb', brown: '#a52a2a', transparent: '#00000000' };

/** Parse hex, rgb(), hsl(), oklch() or a basic name into {r,g,b,a}: r,g,b 0-255, a 0-1. Returns null if unknown. */
export function parse(input) {
  let s = String(input).trim().toLowerCase();
  s = NAMED[s] ?? s;
  let m = s.match(/^#?([0-9a-f]{3,8})$/);
  if (m && [3, 4, 6, 8].includes(m[1].length)) {
    let h = m[1];
    if (h.length < 5) h = [...h].map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = s.match(/^(rgba?|hsla?|oklch)\(([^)]+)\)$/);
  if (!m) return null;
  const parts = m[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const num = (v, full) => (v === 'none' ? 0 : v.endsWith('%') ? (parseFloat(v) / 100) * full : parseFloat(v));
  const a = parts[3] === undefined ? 1 : clamp(num(parts[3], 1));
  if (parts.slice(0, 3).some((p) => p !== 'none' && Number.isNaN(parseFloat(p)))) return null;
  if (m[1].startsWith('rgb')) return { r: clamp(num(parts[0], 255), 0, 255), g: clamp(num(parts[1], 255), 0, 255), b: clamp(num(parts[2], 255), 0, 255), a };
  if (m[1] === 'oklch') return { ...oklchToRgb({ L: num(parts[0], 1), C: num(parts[1], 0.4), h: parseFloat(parts[2]) || 0 }), a };
  const h = (((parseFloat(parts[0]) || 0) % 360) + 360) % 360, sat = clamp(parseFloat(parts[1]) / 100), l = clamp(parseFloat(parts[2]) / 100);
  const f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return { r: f(0), g: f(8), b: f(4), a };
}

export const toHex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const over = (top, bottom) => { const a = top.a ?? 1; return { r: top.r * a + bottom.r * (1 - a), g: top.g * a + bottom.g * (1 - a), b: top.b * a + bottom.b * (1 - a), a: 1 }; };

const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const unlin = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055);
export const luminance = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);

/** WCAG 2 contrast ratio. Translucent foregrounds are flattened onto the background first. */
export function contrast(fg, bg) {
  const b = bg.a !== undefined && bg.a < 1 ? over(bg, { r: 255, g: 255, b: 255 }) : bg;
  const [x, y] = [luminance(over(fg, b)), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
/** Cut, never round up: 4.499 must not be shown as a passing 4.5. */
export const show = (ratio) => (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);

export function rgbToOklch({ r, g, b }) {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, Bb), h: ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360 };
}
function rawRgb({ L, C, h }) {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
export function oklchToRgb({ L, C, h }) {
  // Out-of-gamut colours lose chroma, not lightness, so contrast stays predictable.
  let lo = 0, hi = C, v = rawRgb({ L, C, h });
  const ok = (x) => x.every((n) => n >= -0.0005 && n <= 1.0005);
  if (!ok(v)) { for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; ok(rawRgb({ L, C: mid, h })) ? (lo = mid) : (hi = mid); } v = rawRgb({ L, C: lo, h }); }
  const [r, g, b] = v.map((n) => clamp(unlin(clamp(n)), 0, 255));
  return { r, g, b };
}

/** Closest colour to `move` (same hue, lightness changed) that reaches `target` against `fixed`. Null if impossible. */
export function suggest(move, fixed, target) {
  const base = rgbToOklch(move); let best = null;
  for (const dir of [-1, 1]) {
    for (let i = 0; i <= 500; i++) {
      const L = base.L + dir * i * 0.002;
      if (L < 0 || L > 1) break;
      const c = parse(toHex(oklchToRgb({ ...base, L })));
      if (contrast(c, fixed) >= target) { if (!best || i < best.i) best = { i, hex: toHex(c), ratio: contrast(c, fixed) }; break; }
    }
  }
  if (!best) for (const hex of ['#000000', '#ffffff']) { const r = contrast(parse(hex), fixed); if (r >= target) best = { hex, ratio: r }; }
  return best && { hex: best.hex, ratio: best.ratio };
}

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied to linear RGB.
const CVD = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
export const VISION = [...Object.keys(CVD), 'achromatopsia'];
export function simulate(c, type) {
  const v = [lin(c.r), lin(c.g), lin(c.b)];
  const out = type === 'achromatopsia' ? Array(3).fill(luminance(c)) : CVD[type].map((row) => row.reduce((s, k, i) => s + k * v[i], 0));
  const [r, g, b] = out.map((n) => unlin(clamp(n)));
  return { r, g, b, a: 1 };
}

function lab(c) {
  const [r, g, b] = [lin(c.r), lin(c.g), lin(c.b)];
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (t * 24389 / 27 + 16) / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047), y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b), z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
/** CIEDE2000 difference between two Lab triples. About 2 is just noticeable side by side. */
export function ciede2000([L1, a1, b1], [L2, a2, b2]) {
  const rad = Math.PI / 180, C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm7 = ((C1 + C2) / 2) ** 7;
  const G = 0.5 * (1 - Math.sqrt(Cm7 / (Cm7 + 25 ** 7))), A1 = (1 + G) * a1, A2 = (1 + G) * a2;
  const c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2);
  const hue = (a, b) => (a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / rad + 360) % 360);
  const h1 = hue(A1, b1), h2 = hue(A2, b2), dL = L2 - L1, dC = c2 - c1;
  let dh = c1 * c2 === 0 ? 0 : h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin((dh / 2) * rad), Lm = (L1 + L2) / 2, Cm = (c1 + c2) / 2;
  let hm = h1 + h2; if (c1 * c2 !== 0) hm = Math.abs(h1 - h2) <= 180 ? hm / 2 : hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2;
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2), SC = 1 + 0.045 * Cm, SH = 1 + 0.015 * Cm * T;
  const RT = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}
export const difference = (a, b) => ciede2000(lab(a), lab(b));

/**
 * Pairs people with a colour vision deficiency may not be able to tell apart.
 * Heuristic, not a WCAG threshold: clearly different normally (20+), too close when simulated (under 11).
 */
export function confusable(hexes) {
  const out = [];
  for (let i = 0; i < hexes.length; i++) for (let j = i + 1; j < hexes.length; j++) {
    const a = parse(hexes[i]), b = parse(hexes[j]), normal = difference(a, b);
    if (normal < 20) continue;
    for (const type of VISION) { const d = difference(simulate(a, type), simulate(b, type)); if (d < 11) out.push({ a: hexes[i], b: hexes[j], type, normal: +normal.toFixed(1), simulated: +d.toFixed(1) }); }
  }
  return out;
}
