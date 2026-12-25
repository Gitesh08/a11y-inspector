#!/usr/bin/env node
// Colour contrast and colour vision checks. No install needed.
import { readFileSync, existsSync } from 'node:fs';
import { parse, contrast, show, suggest, toHex, over, simulate, confusable, VISION } from './lib/color.mjs';

const HELP = `Usage
  contrast.mjs pair <text> <background> [--json]     ratio, pass or fail, nearest passing colours
  contrast.mjs palette <colours or file> [--json]    every pair in a palette, plus colour vision clashes
  contrast.mjs simulate <colours>                    how colours look with each colour vision deficiency

Colours: #hex, rgb(), hsl(), oklch() or a basic name, separated by spaces, each in quotes.
A palette can be a .css, .scss or .json file: every colour declared in it is used.`;
const argv = process.argv.slice(2), json = argv.includes('--json');
const [cmd, ...rest] = argv.filter((a) => a !== '--json');
const bail = (m) => { console.error(m); process.exit(2); };
const need = (s) => parse(s) ?? bail(`Not a colour I can read: ${s}`);
if (!cmd || argv.includes('--help')) { console.log(HELP); process.exit(cmd ? 0 : 2); }

const USES = [['Normal text, AA', 4.5], ['Large text, icons and control edges, AA', 3], ['Normal text, AAA', 7]];

if (cmd === 'pair') {
  if (rest.length !== 2) bail(HELP);
  const [fg, bgRaw] = rest.map(need), bg = bgRaw.a < 1 ? over(bgRaw, parse('#fff')) : bgRaw, flat = over(fg, bg), ratio = contrast(flat, bg);
  const uses = USES.map(([use, target]) => {
    const pass = ratio >= target, r = { use, target, pass };
    if (!pass) { r.changeText = suggest(flat, bg, target); r.changeBackground = suggest(bg, flat, target); }
    return r;
  });
  if (json) console.log(JSON.stringify({ text: toHex(flat), background: toHex(bg), ratio: +show(ratio), uses }, null, 1));
  else {
    console.log(`${toHex(flat)} on ${toHex(bg)}: ${show(ratio)}:1`);
    for (const u of uses) console.log(`  ${u.pass ? 'PASS' : 'FAIL'}  ${u.use} (${u.target}:1)` + (u.pass ? '' : `\n        text ${u.changeText ? `${u.changeText.hex} gives ${show(u.changeText.ratio)}` : 'cannot reach it on this background'}; background ${u.changeBackground ? `${u.changeBackground.hex} gives ${show(u.changeBackground.ratio)}` : 'cannot reach it with this text'}`));
  }
} else if (cmd === 'palette') {
  if (!rest.length) bail(HELP);
  let found = rest;
  if (rest.length === 1 && existsSync(rest[0])) found = readFileSync(rest[0], 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').match(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|oklch)\([^)]+\)/gi) ?? [];
  const hexes = [...new Set(found.map((s) => (existsSync(rest[0]) ? parse(s) : need(s))).filter((c) => c && c.a === 1).map(toHex))];
  if (hexes.length < 2) bail('Need at least two solid colours.');
  if (hexes.length > 40) console.error(`Using the first 40 of ${hexes.length} colours.`);
  hexes.length = Math.min(hexes.length, 40);
  const pairs = [];
  hexes.forEach((a, i) => hexes.slice(i + 1).forEach((b) => { const r = contrast(parse(a), parse(b)); pairs.push({ a, b, ratio: +show(r), use: r >= 4.5 ? 'any text' : r >= 3 ? 'large text, icons, edges' : 'decoration only' }); }));
  pairs.sort((x, y) => y.ratio - x.ratio);
  const clashes = confusable(hexes);
  if (json) console.log(JSON.stringify({ colours: hexes, pairs, clashes }, null, 1));
  else {
    console.log(`${hexes.length} colours, ${pairs.length} pairs\n`);
    for (const use of ['any text', 'large text, icons, edges', 'decoration only']) { const p = pairs.filter((x) => x.use === use); console.log(`${use.toUpperCase()} (${p.length})`); for (const x of p) console.log(`  ${x.a} + ${x.b}  ${x.ratio}:1`); console.log(''); }
    console.log(clashes.length ? 'HARD TO TELL APART (never use colour alone to separate these)' : 'No colour vision clashes found.');
    for (const c of clashes) console.log(`  ${c.a} and ${c.b}  ${c.type}  difference ${c.normal} falls to ${c.simulated}`);
  }
} else if (cmd === 'simulate') {
  if (!rest.length) bail(HELP);
  const rows = rest.map((s) => { const c = need(s); return { original: toHex(c), ...Object.fromEntries(VISION.map((v) => [v, toHex(simulate(c, v))])) }; });
  json ? console.log(JSON.stringify(rows, null, 1)) : console.table(rows);
} else bail(HELP);
