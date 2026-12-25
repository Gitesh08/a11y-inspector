#!/usr/bin/env node
// Audits real pages in a real browser: axe-core plus keyboard, focus, reflow, spacing, motion, hover, dark mode and colour checks.
import { readFileSync, mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, basename, join } from 'node:path';
import { loadDeps, launch } from './lib/deps.mjs';
import { serve } from './lib/serve.mjs';
import { RULES, AXE_FIX } from './lib/rules.mjs';
import { parse, contrast, suggest, show, confusable, rgbToOklch } from './lib/color.mjs';
import { writeReports } from './lib/report.mjs';

const HELP = `Usage: node audit.mjs <url | file.html | folder> [more targets] [options]

  --out <folder>          where to write results (default ./a11y-report)
  --crawl                 follow links on the same site
  --max <n>               most pages to audit (default 10)
  --level <A|AA|AAA>      conformance level (default AA)
  --wcag <2.0|2.1|2.2>    WCAG version (default 2.2)
  --exclude <css>         leave this part out, repeatable
  --wait <css>            wait for this element before testing
  --storage-state <file>  Playwright storage state, for pages behind a sign-in
  --max-tabs <n>          most Tab presses per page (default 60)
  --fast                  skip the mobile, dark-mode and colour vision passes
  --fail-on <impact>      exit 1 if a failure this bad or worse exists: critical, serious, moderate, minor

Reads pages only. It scrolls, tabs and hovers, but never clicks, types or submits.
Exit codes: 0 done, 1 --fail-on matched, 2 bad usage, 3 setup needed, 4 no page could be audited.`;

const o = { out: 'a11y-report', max: 10, level: 'AA', wcag: '2.2', exclude: [], targets: [], maxTabs: 60 };
const av = process.argv.slice(2), usage = (m) => { console.error(`${m}\n\n${HELP}`); process.exit(2); };
for (let i = 0; i < av.length; i++) {
  const a = av[i], val = () => av[++i] ?? usage(`${a} needs a value`);
  if (a === '--help' || a === '-h') { console.log(HELP); process.exit(0); }
  else if (a === '--crawl') o.crawl = true; else if (a === '--fast') o.fast = true;
  else if (a === '--out') o.out = val(); else if (a === '--max') o.max = +val(); else if (a === '--max-tabs') o.maxTabs = +val();
  else if (a === '--level') o.level = val().toUpperCase(); else if (a === '--wcag') o.wcag = val();
  else if (a === '--exclude') o.exclude.push(val()); else if (a === '--wait') o.wait = val();
  else if (a === '--storage-state') o.storageState = val(); else if (a === '--fail-on') o.failOn = val();
  else if (a.startsWith('--')) usage(`Unknown option ${a}`); else o.targets.push(a);
}
const ORDER = ['minor', 'moderate', 'serious', 'critical'];
if (!o.targets.length) usage('Give a URL, an HTML file or a folder.');
if (!['A', 'AA', 'AAA'].includes(o.level) || !['2.0', '2.1', '2.2'].includes(o.wcag) || !(o.max > 0) || !(o.maxTabs > 0) || (o.failOn && !ORDER.includes(o.failOn))) usage('One of the option values is not valid.');

const { deps, missing } = loadDeps();
if (missing.length) { console.error(`Missing ${missing.join(' and ')}. Run: node ${join(dirname(process.argv[1]), 'setup.mjs')}`); process.exit(3); }
const axe = deps['axe-core'].mod, { chromium } = deps['playwright-core'].mod;
const HERE = new URL('./', import.meta.url), LIB = readFileSync(new URL('lib/page-lib.js', HERE), 'utf8');
const WCAG = JSON.parse(readFileSync(new URL('../data/wcag22.json', HERE), 'utf8'));
const levels = { A: ['A'], AA: ['A', 'AA'], AAA: ['A', 'AA', 'AAA'] }[o.level];
const scope = WCAG.filter((c) => levels.includes(c.level) && c.since <= o.wcag), inScope = new Set(scope.map((c) => c.id));
const scById = new Map(WCAG.map((c) => [c.id, c]));
const scOf = (tags) => tags.map((t) => /^wcag(\d)(\d)(\d+)$/.exec(t)).filter(Boolean).map((m) => m.slice(1).join('.')).filter((id) => scById.has(id));
// Rules are picked by criterion, so --wcag and --level mean the same thing for axe-core and for our own checks.
const axeRules = axe.getRules().filter((r) => { if (/obsolete|experimental/.test(r.tags.join())) return false; const s = scOf(r.tags); return s.length ? s.some((id) => inScope.has(id)) : r.tags.includes('best-practice'); }).map((r) => r.ruleId).filter((id) => o.level === 'AAA' || !['color-contrast-enhanced', 'identical-links-same-purpose', 'meta-refresh-no-exceptions'].includes(id));
const ran = new Set(); // criteria at least one automated rule looked at

// Targets
const urls = [], servers = [], labels = new Map();
for (const t of o.targets) {
  if (/^https?:\/\//i.test(t)) { urls.push(new URL(t).href); continue; }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(t)) usage(`Only http and https addresses work: ${t}`);
  if (!existsSync(t)) { if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(t)) { urls.push(new URL(`https://${t}`).href); continue; } usage(`Not found: ${t}`); }
  const dir = statSync(t).isDirectory(), s = await serve(dir ? t : dirname(resolve(t))); servers.push(s);
  const u = `${s.origin}/${dir ? '' : encodeURIComponent(basename(t))}`; urls.push(u); labels.set(s.origin, dir ? t.replace(/\/$/, '') : dirname(t) === '.' ? '' : dirname(t));
}
const label = (u) => { const x = new URL(u), l = labels.get(x.origin); return l === undefined ? u : `${l}${l ? '/' : ''}${decodeURIComponent(x.pathname).slice(1)}` || l || '/'; };
const isLocal = (u) => /^(127\.|localhost$|\[::1\]$|.*\.localhost$)/.test(new URL(u).hostname);

mkdirSync(o.out, { recursive: true });
const proxy = !urls.every(isLocal) && (process.env.HTTPS_PROXY || process.env.https_proxy);
let browser;
try { browser = await launch(chromium, proxy ? { proxy: { server: proxy, bypass: 'localhost,127.0.0.1' } } : {}); } catch (e) { console.error(e.message); process.exit(3); }
const ctx = (extra = {}) => browser.newContext({ viewport: { width: 1280, height: 800 }, storageState: o.storageState, ...extra });
const helperCtx = await browser.newContext(), helper = await helperCtx.newPage(); // compares screenshots
const findings = [], pages = [], palette = new Map();

const inject = async (page) => { for (const f of page.frames()) await f.evaluate(axe.source).catch(() => {}); await page.evaluate(LIB); await page.evaluate(() => __a11y.calm()); };
async function open(context, url) {
  const page = await context.newPage(); page.on('dialog', (d) => d.dismiss().catch(() => {}));
  const res = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});
  if (o.wait) await page.waitForSelector(o.wait, { timeout: 15000 });
  return { page, status: res?.status() ?? 200 };
}
/** Scrolls once from top to bottom so lazy and scroll-revealed content is present. */
const settle = async (page) => { await page.evaluate(async () => { const h = Math.min(document.documentElement.scrollHeight, 30000); for (let y = 0; y < h; y += 600) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 250)); }); };

function add(pageUrl, view, f) {
  const meta = f.meta ?? RULES[f.rule]; const sc = (f.sc ?? meta.sc).filter((id) => scById.has(id));
  const real = sc.filter((id) => inScope.has(id));
  // Out-of-scope criteria (AAA, newer versions) are kept as good practice, never as failures.
  const status = f.status === 'fail' && sc.length && !real.length ? 'review' : f.status;
  const g = findings.find((x) => x.rule === f.rule && x.status === status && x.view === view) ?? (findings.push({ rule: f.rule, source: f.source ?? 'a11y-inspector', status, view, impact: f.impact ?? meta.impact, sc: real, related: sc.filter((id) => !real.includes(id)), title: f.title ?? meta.title, fix: f.fix ?? meta.fix, help: f.help, nodes: [] }), findings.at(-1));
  if (ORDER.indexOf(f.impact) > ORDER.indexOf(g.impact)) g.impact = f.impact;
  const colour = f.colour ?? (f.status === 'fail' && f.fg && f.bg && f.need ? colourFix(f.fg, f.bg, f.need) : undefined);
  const code = f.html?.replace(/\s*scroll-behavior: auto !important;\s*/, '').replace(' style=""', ''); // our own temporary style, not theirs
  g.nodes.push({ page: label(pageUrl), target: f.target, html: code, note: f.note, rect: f.rect, colour });
}
// A background is only suggested when a small shift is enough: swapping white for black is not a fix anyone wants.
const near = (x, y) => Math.abs(rgbToOklch(parse(x)).L - rgbToOklch(parse(y)).L) < 0.15;
const colourFix = (fg, bg, need) => { const a = suggest(parse(fg), parse(bg), need); let b = suggest(parse(bg), parse(fg), need); if (a && b && !near(b.hex, bg)) b = null; return { text: fg, background: bg, need, changeText: a && { hex: a.hex, ratio: +show(a.ratio) }, changeBackground: b && { hex: b.hex, ratio: +show(b.ratio) } }; };

async function runAxe(page, url, view, only) {
  const r = await page.evaluate(async ([rules, exclude]) => {
    const res = await window.axe.run({ include: [['html']], exclude: exclude.map((s) => [s]) }, { runOnly: { type: 'rule', values: rules }, rules: Object.fromEntries(rules.map((x) => [x, { enabled: true }])), resultTypes: ['violations', 'incomplete', 'passes'] });
    const slim = (l) => l.map((v) => ({ id: v.id, impact: v.impact, tags: v.tags, help: v.help, url: v.helpUrl, nodes: v.nodes.map((n) => ({ target: n.target.flat(3).join(' >>> '), html: n.html.slice(0, 300), impact: n.impact, msg: [...n.any, ...n.all, ...n.none].map((c) => c.message).join(' '), data: [...n.any, ...n.all].find((c) => c.data?.contrastRatio)?.data })) }));
    return { violations: slim(res.violations), incomplete: slim(res.incomplete), passes: slim(res.passes.filter((p) => p.id === 'color-contrast')), ids: [...res.violations, ...res.incomplete, ...res.passes, ...res.inapplicable].map((x) => x.id) };
  }, [only ?? axeRules, o.exclude]);
  for (const id of r.ids) for (const c of scOf(axe.getRules().find((x) => x.ruleId === id).tags)) ran.add(c);
  for (const [status, list] of [['fail', r.violations], ['review', r.incomplete]]) for (const v of list) for (const n of v.nodes) {
    if (view !== 'desktop' && status === 'review' && v.id === 'color-contrast') continue; // desktop already raised these
    const sc = scOf(v.tags), d = n.data;
    add(url, view, { rule: v.id, source: 'axe-core', status, impact: n.impact ?? v.impact ?? 'moderate', sc, title: v.help, fix: AXE_FIX[v.id] ?? '', help: v.url, meta: { sc }, target: n.target, html: n.html, note: n.msg, colour: status === 'fail' && d?.fgColor && d?.bgColor ? colourFix(d.fgColor, d.bgColor, parseFloat(d.expectedContrastRatio)) : undefined });
  }
  if (view === 'desktop') for (const v of [...r.passes, ...r.violations.filter((x) => x.id === 'color-contrast')]) for (const n of v.nodes) { const d = n.data; if (!d?.fgColor || !d?.bgColor) continue; const k = `${d.fgColor}|${d.bgColor}`, e = palette.get(k) ?? { text: d.fgColor, background: d.bgColor, uses: 0, need: 3 }; e.uses++; e.need = Math.max(e.need, parseFloat(d.expectedContrastRatio)); palette.set(k, e); }
  return r;
}

const diff = (a, b) => helper.evaluate(async ([x, y]) => {
  const px = async (s) => { const bm = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()); const c = new OffscreenCanvas(bm.width, bm.height), g = c.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height); };
  const [p, q] = [await px(x), await px(y)]; if (p.width !== q.width || p.height !== q.height) return { changed: 1e6, strong: 1e6, w: p.width, h: p.height };
  const l = (d, i) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]); };
  let changed = 0, strong = 0;
  for (let i = 0; i < p.data.length; i += 4) { const e = Math.abs(p.data[i] - q.data[i]) + Math.abs(p.data[i + 1] - q.data[i + 1]) + Math.abs(p.data[i + 2] - q.data[i + 2]); if (e < 12) continue; changed++; const [m, n] = [l(p.data, i), l(q.data, i)].sort((u, v) => v - u); if ((m + 0.05) / (n + 0.05) >= 3) strong++; }
  return { changed, strong, w: p.width, h: p.height };
}, [a.toString('base64'), b.toString('base64')]);

async function keyboard(page, url, rec) {
  ['2.1.2', '2.4.7', '2.4.11', '2.4.3'].forEach((x) => ran.add(x));
  await page.evaluate(() => __a11y.startWalk()); await page.waitForTimeout(150);
  const total = await page.evaluate(() => __a11y.tabbable()), order = []; let prev = -1, stuck = 0;
  for (let i = 0; i < o.maxTabs; i++) {
    await page.keyboard.press('Tab');
    let s = await page.evaluate(() => __a11y.step());
    if (!s.end && !s.again && s.offscreen) { // slide-in menus and scripted scrolling need a moment: look again before calling it hidden
      await page.waitForTimeout(500); s = { ...(await page.evaluate(() => __a11y.step())), again: false };
    }
    if (s.end) { if (i < 1 && total) { continue; } break; }
    if (s.again) {
      if (s.index !== prev) { if (s.index > 0 && order.length < total * 0.6 && !s.modal) add(url, 'desktop', { rule: 'keyboard-trap', status: 'review', ...pick(s), note: `Tab looped back here after ${order.length} of about ${total} stops. Check that focus can leave this part of the page.` }); break; }
      const multi = s.tag === 'iframe' || s.tag === 'video' || s.tag === 'audio' || /date|time|month|week/.test(s.type);
      if (++stuck < (multi ? 12 : 2)) continue;
      if (multi) { rec.notes.push(`The keyboard walk stopped inside ${s.target}. Test from there by hand.`); break; }
      await page.keyboard.press('Shift+Tab'); const back = await page.evaluate(() => __a11y.step());
      add(url, 'desktop', { rule: 'keyboard-trap', status: back.target === s.target ? 'fail' : 'review', ...pick(s), note: back.target === s.target ? 'Neither Tab nor Shift+Tab leaves this element.' : 'Tab does not leave this element, though Shift+Tab does.' });
      break;
    }
    stuck = 0; prev = s.index; order.push({ n: order.length + 1, target: s.target, html: s.html, rect: s.rect });
    if (s.tag === 'iframe') continue;
    if (s.offscreen || (s.tiny && s.own.w <= 2 && !s.clip)) { add(url, 'desktop', { rule: 'focus-on-hidden', status: 'fail', ...pick(s), note: 'Receives focus while off screen or without any visible size.' }); continue; }
    if (s.covered) { add(url, 'desktop', { rule: 'focus-obscured', status: 'fail', ...pick(s), note: `Completely covered by ${s.covered}.` }); continue; } // its focus style cannot be judged while covered
    const shot = (clip = s.clip) => page.screenshot({ clip, animations: 'disabled', caret: 'hide', timeout: 5000 });
    const compare = async (clip) => { // null when the page scrolled in between, which would make the two pictures unrelated
      const y = () => page.evaluate(() => scrollY), y0 = await y(), on = await shot(clip); await page.evaluate(() => __a11y.blurActive());
      const off = await shot(clip), same = (await y()) === y0; await page.evaluate(() => __a11y.refocus()); return same ? diff(on, off) : null;
    };
    try {
      let d = await compare(); if (d && d.changed < 12) d = await compare(s.wide);
      if (!d) { rec.notes.push(`The page moved while the focus style of ${s.target} was compared, so check it by hand.`); continue; }
      if (d.changed < 12) add(url, 'desktop', s.isText ? { rule: 'focus-not-visible', status: 'review', ...pick(s), note: 'Only the text cursor shows focus. That can pass, but a clear outline helps far more people.' } : { rule: 'focus-not-visible', status: 'fail', ...pick(s), note: 'The screen looks the same with and without focus.' });
      else if (d.strong < 0.5 * Math.min(d.w, d.h) && d.strong < d.changed * 0.15) add(url, 'desktop', { rule: 'focus-weak', status: 'review', ...pick(s), note: 'Something changes on focus, but almost none of it reaches 3:1 against how it looked before.' });
    } catch { rec.notes.push(`Focus style of ${s.target} could not be compared.`); }
  }
  if (order.length >= o.maxTabs && total > order.length) rec.notes.push(`Keyboard walk stopped after ${o.maxTabs} of about ${total} stops. Raise --max-tabs to cover the rest.`);
  rec.focusOrder = order; rec.tabStops = total;
}
const pick = (s) => ({ target: s.target, html: s.html, rect: s.rect });

async function mouseOnly(page, url) {
  ran.add('2.1.1'); const list = await page.evaluate(() => __a11y.mouseOnly()); if (!list.length) return;
  const cdp = await page.context().newCDPSession(page);
  for (let i = 0; i < Math.min(list.length, 60); i++) {
    let sure = list[i].hint;
    if (!sure) try { const { result } = await cdp.send('Runtime.evaluate', { expression: `__a11y._mouse[${i}]` }); const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId }); sure = listeners.some((l) => /^(click|mousedown|mouseup|pointerdown|pointerup)$/.test(l.type)); } catch { /* leave as a review item */ }
    const near = sure && list[i].near;
    add(url, 'desktop', { rule: 'mouse-only-control', status: sure && !near ? 'fail' : 'review', ...pick(list[i]), note: near ? `Clickable by mouse only, but "${near}" sits beside it. Fine if that does the same thing.` : sure ? 'Has a click handler but cannot receive keyboard focus and has no role.' : 'Shows a hand cursor but no click handler was found on it. Check whether it does anything.' });
  }
  await cdp.detach();
}

async function hover(page, url) {
  const n = await page.evaluate((m) => __a11y.hoverTargets(m), 30);
  const before = []; for (let i = 0; i < n; i++) before.push(await page.evaluate((k) => __a11y.hoverRead(k), i));
  const style = await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' }).catch(() => null);
  for (let i = 0; i < n; i++) {
    if (!before[i]) continue;
    try {
      const h = (await page.evaluateHandle((k) => __a11y._hover[k], i)).asElement(); await h.hover({ timeout: 700, force: false });
      const now = await page.evaluate((k) => __a11y.hoverRead(k), i);
      if (now && now.ratio < now.need && before[i].ratio >= before[i].need) add(url, 'desktop', { rule: 'state-contrast', status: 'fail', ...pick(now), note: `Falls from ${show(before[i].ratio)}:1 to ${show(now.ratio)}:1 on hover and needs ${now.need}:1.`, colour: colourFix(now.fg, now.bg, now.need) });
    } catch { /* covered or moving: skip */ }
  }
  await page.mouse.move(0, 0); await style?.evaluate((s) => s.remove()).catch(() => {});
}

async function auditPage(url, index) {
  const rec = { url: label(url), href: url, notes: [] }; pages.push(rec);
  const c = await ctx(); let page;
  try {
    const r = await open(c, url); page = r.page;
    if (r.status >= 400) throw new Error(`The server answered ${r.status}, so the page was not audited.`);
    if (/just a moment|attention required|access denied|are you a robot/i.test(await page.title())) throw new Error('A bot check or block page appeared in place of the site, so it was not audited.');
    await settle(page); await inject(page);
    Object.assign(rec, await page.evaluate(() => __a11y.info()));
    const img = (name, buf) => { const f = `page${index + 1}-${name}.jpg`; writeFileSync(join(o.out, f), buf); (rec.images_out ??= {})[name] = f; };
    img('normal', await page.screenshot({ type: 'jpeg', quality: 60, animations: 'disabled' }));
    await runAxe(page, url, 'desktop');
    for (const f of await page.evaluate(() => __a11y.checks())) add(url, 'desktop', f);
    ['1.1.1', '1.4.3', '1.4.11', '2.4.4', '3.1.2', '3.3.2', '1.3.5'].forEach((x) => ran.add(x));
    await mouseOnly(page, url); await hover(page, url); await keyboard(page, url, rec);

    if (rec.focusOrder.length) { // numbered map so a person can judge whether the order makes sense
      await page.evaluate((list) => { document.activeElement?.blur(); window.scrollTo(0, 0); const d = document.createElement('div'); d.id = '__a11y_map'; d.style.cssText = 'position:absolute;left:0;top:0;z-index:2147483647;pointer-events:none'; for (const f of list) { const b = document.createElement('div'); b.style.cssText = `position:absolute;left:${f.rect.x}px;top:${f.rect.y}px;width:${f.rect.w}px;height:${f.rect.h}px;outline:2px solid #b0005a`; const t = document.createElement('span'); t.textContent = f.n; t.style.cssText = 'position:absolute;left:-2px;top:-2px;background:#b0005a;color:#fff;font:700 12px/16px system-ui;padding:0 4px'; b.append(t); d.append(b); } document.documentElement.append(d); }, rec.focusOrder);
      const h = await page.evaluate(() => Math.min(document.documentElement.scrollHeight, 6000));
      img('focus-order', await page.screenshot({ type: 'jpeg', quality: 55, fullPage: true, clip: { x: 0, y: 0, width: 1280, height: h }, animations: 'disabled' }));
      await page.evaluate(() => document.getElementById('__a11y_map').remove());
    }
    if (inScope.has('1.4.12')) { ran.add('1.4.12'); await page.evaluate(() => __a11y.spacingBefore()); const st = await page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}' }).catch(() => null); if (st) { for (const n of await page.evaluate(() => __a11y.spacingAfter())) add(url, 'desktop', { rule: 'text-spacing', status: 'review', ...n }); await st.evaluate((s) => s.remove()); } else rec.notes.push('Text spacing could not be tested because the site blocks added styles.'); }
    if (!o.fast) {
      const cdp = await c.newCDPSession(page);
      for (const type of ['protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia', 'blurredVision', 'reducedContrast']) { try { await cdp.send('Emulation.setEmulatedVisionDeficiency', { type }); img(type, await page.screenshot({ type: 'jpeg', quality: 50, animations: 'disabled' })); } catch { rec.notes.push(`This browser cannot simulate ${type}.`); } }
      await cdp.send('Emulation.setEmulatedVisionDeficiency', { type: 'none' }).catch(() => {});
      await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(300);
      if ((await page.evaluate(() => __a11y.info().bg)) !== rec.bg) { rec.dark = true; await runAxe(page, url, 'dark mode', ['color-contrast']); img('dark', await page.screenshot({ type: 'jpeg', quality: 55, animations: 'disabled' })); }
    }
    await c.close();

    if (inScope.has('1.4.10')) { ran.add('1.4.10');
      const m = await ctx({ viewport: { width: 320, height: 640 }, deviceScaleFactor: 1 }), { page: p } = await open(m, url); await settle(p); await inject(p);
      const r = await p.evaluate(() => __a11y.overflow());
      if (r.extra > 2 && !r.clipped) for (const n of r.nodes.length ? r.nodes : [{ target: 'html', html: '<html>', note: `The page is ${r.extra}px wider than a 320px screen.` }]) add(url, 'phone', { rule: 'reflow', status: 'fail', ...n });
      else if (r.nodes.length) for (const n of r.nodes) add(url, 'phone', { rule: 'reflow-clipped', status: 'review', ...n });
      img('phone', await p.screenshot({ type: 'jpeg', quality: 55, animations: 'disabled' })); if (!o.fast) await runAxe(p, url, 'phone'); await m.close(); }
    if (!o.fast) { const q = await ctx({ reducedMotion: 'reduce' }), { page: p } = await open(q, url); await p.evaluate(LIB); for (const n of await p.evaluate(() => __a11y.moving())) add(url, 'reduced motion', { rule: 'reduced-motion', status: 'review', ...n }); await q.close(); }
    rec.ok = true; console.log(`  ${rec.url}`);
  } catch (e) { rec.error = e.message.split('\n')[0]; console.log(`  ${rec.url}: NOT AUDITED. ${rec.error}`); await c.close().catch(() => {}); }
}

/** One of each kind of page first: /blog/a and /blog/b count as the same kind. */
async function links(url) {
  const c = await ctx(); try { const { page } = await open(c, url); return await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href)); } catch { return []; } finally { await c.close(); }
}
const clean = (u) => { const x = new URL(u); x.hash = ''; x.search = ''; x.pathname = x.pathname.replace(/\/index\.html?$/, '/'); return x.href; };
if (o.crawl) {
  const seen = new Set(urls.map(clean)), start = [...urls], origins = new Set(start.map((u) => new URL(u).origin)), kinds = new Map();
  for (const u of start) for (const l of await links(u)) { let x; try { x = new URL(l); } catch { continue; } const k = clean(l); if (!origins.has(x.origin) || seen.has(k) || /\.(pdf|zip|jpe?g|png|gif|svg|webp|mp4|mp3|docx?|xlsx?|xml|json|txt)$/i.test(x.pathname) || /log-?out|sign-?out|delete|unsubscribe|remove/i.test(l)) continue; seen.add(k); const parts = x.pathname.split('/').filter(Boolean), kind = parts.length > 1 ? parts.slice(0, -1).join('/') + '/*' : x.pathname; kinds.set(kind, [...(kinds.get(kind) ?? []), k]); }
  for (let i = 0; urls.length < o.max; i++) { const row = [...kinds.values()].map((l) => l[i]).filter(Boolean); if (!row.length) break; urls.push(...row.slice(0, o.max - urls.length)); }
}
const list = [...new Set(urls)].slice(0, o.max);
console.log(`Auditing ${list.length} page${list.length > 1 ? 's' : ''} against WCAG ${o.wcag} ${o.level}`);
for (let i = 0; i < list.length; i++) await auditPage(list[i], i);
await browser.close(); servers.forEach((s) => s.close());

const good = pages.filter((p) => p.ok);
if (!good.length) { console.error('No page could be audited.'); process.exitCode = 4; }
if (good.length > 1) { // checks that only make sense across pages
  ran.add('3.2.3'); const t = new Map(); for (const p of good) t.set(p.title, [...(t.get(p.title) ?? []), p]);
  for (const [title, ps] of t) if (ps.length > 1) for (const p of ps) add(p.href, 'site', { rule: 'duplicate-title', status: 'review', target: 'title', html: `<title>${title}</title>`, note: `${ps.length} audited pages share this title.` });
  const base = good[0].nav; for (const p of good.slice(1)) { const a = base.filter((x) => x && p.nav.includes(x)), b = p.nav.filter((x) => a.includes(x)); const u = (l) => l.filter((x, i) => l.indexOf(x) === i).join('|'); if (a.length > 2 && u(a) !== u(b)) add(p.href, 'site', { rule: 'nav-order-changes', status: 'review', target: 'nav', html: '', note: `Shared links come in a different order from ${good[0].url}.` }); }
}
const colours = [...palette.values()].map((p) => { const r = contrast(parse(p.text), parse(p.background)); return { ...p, ratio: +show(r), pass: r >= p.need, fix: r >= p.need ? undefined : colourFix(p.text, p.background, p.need) }; }).sort((a, b) => a.ratio - b.ratio);
const vivid = [...new Set(colours.flatMap((p) => [p.text, p.background]))].filter((h) => rgbToOklch(parse(h)).C > 0.07).slice(0, 14), clashes = confusable(vivid);
if (clashes.length && good.length) add(good[0].href, 'desktop', { rule: 'colour-only-risk', status: 'review', target: 'site palette', html: '', note: [...new Set(clashes.map((c) => `${c.a} and ${c.b} (${c.type})`))].slice(0, 6).join('; ') + '. Only a problem where the difference between them carries meaning.' });

// The phone and dark passes repeat what desktop already found: keep only what is new there.
const main = new Set(findings.filter((f) => f.view === 'desktop').flatMap((f) => f.nodes.map((n) => `${f.rule}|${f.status}|${n.page}|${n.target}`)));
for (const f of findings) if (f.view === 'phone') f.nodes = f.nodes.filter((n) => !main.has(`${f.rule}|${f.status}|${n.page}|${n.target}`));
const kept = findings.filter((f) => f.nodes.length).sort((a, b) => (a.status === b.status ? 0 : a.status === 'fail' ? -1 : 1) || (b.sc.length > 0) - (a.sc.length > 0) || ORDER.indexOf(b.impact) - ORDER.indexOf(a.impact) || b.nodes.length - a.nodes.length);
for (const [i, f] of kept.entries()) { f.id = `${f.status === 'fail' ? 'F' : 'R'}${i + 1}`; f.pages = [...new Set(f.nodes.map((n) => n.page))]; f.who = [...new Set(f.sc.concat(f.related).flatMap((id) => scById.get(id).who))]; }
const criteria = scope.map((c) => { const fails = kept.filter((f) => f.status === 'fail' && f.sc.includes(c.id)), rev = kept.filter((f) => f.status === 'review' && f.sc.includes(c.id)); return { ...c, result: !good.length ? 'not tested' : fails.length ? 'fails' : rev.length ? 'needs review' : ran.has(c.id) ? 'no automated failures' : 'manual check only', findings: [...fails, ...rev].map((f) => f.id) }; });
const result = { tool: 'a11y-inspector', version: '1.0.0', engine: `axe-core ${axe.version}`, browser: 'Chromium', date: new Date().toISOString(), standard: `WCAG ${o.wcag} ${o.level}`, pages, findings: kept, criteria, colours, clashes };
writeReports(result, o.out);
const n = (s) => kept.filter((f) => f.status === s && (s === 'review' || f.sc.length)).length, bp = kept.filter((f) => f.status === 'fail' && !f.sc.length).length;
if (good.length) {
  const total = kept.filter((f) => f.status === 'fail').reduce((t, f) => t + f.nodes.length, 0);
  const some = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`;
  console.log(`\n${some(n('fail'), 'WCAG failure')}, ${some(bp, 'good-practice failure')}, ${some(n('review'), 'item')} to review by hand (${some(total, 'failing element')})`);
  for (const f of kept.filter((x) => x.status === 'fail')) console.log(`  ${f.id.padEnd(4)} ${f.impact.padEnd(8)} ${(f.sc.join(', ') || 'practice').padEnd(12)} ${f.title} (${f.nodes.length}${f.view === 'desktop' ? '' : `, ${f.view}`})`);
  console.log(`\nReport: ${join(o.out, 'report.html')}\nData:   ${join(o.out, 'findings.json')}`);
}
if (o.failOn && kept.some((f) => f.status === 'fail' && ORDER.indexOf(f.impact) >= ORDER.indexOf(o.failOn))) process.exitCode = 1;
