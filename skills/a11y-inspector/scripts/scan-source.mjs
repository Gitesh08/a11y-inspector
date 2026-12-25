#!/usr/bin/env node
// Reads source files and points to accessibility problems by file and line. No browser or install needed.
// It is a quick first pass and a map for fixing. It does not run the code, so audit.mjs remains the real test.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const HELP = `Usage: node scan-source.mjs <folder or file> [more] [--json]
Reads .html .htm .jsx .tsx .js .ts .vue .svelte .astro .php .erb .twig .liquid .njk .hbs .css .scss .less`;
const args = process.argv.slice(2), json = args.includes('--json'), roots = args.filter((a) => !a.startsWith('--'));
if (!roots.length || args.includes('--help')) { console.log(HELP); process.exit(roots.length || args.includes('--help') ? 0 : 2); }
const MARKUP = new Set(['.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro', '.php', '.erb', '.twig', '.liquid', '.njk', '.hbs']), STYLE = new Set(['.css', '.scss', '.less']);
const SKIP = /^(node_modules|\.git|dist|build|out|\.next|\.nuxt|\.output|\.svelte-kit|coverage|vendor|public\/build|__snapshots__|a11y-report.*)$/;
function* walk(p) { const s = statSync(p); if (s.isFile()) { const e = extname(p); if ((MARKUP.has(e) || STYLE.has(e)) && !/\.min\.|\.(test|spec|stories|d)\.[jt]sx?$/.test(p) && s.size < 1.5e6) yield p; return; } for (const n of readdirSync(p).sort()) if (!SKIP.test(n)) yield* walk(join(p, n)); }

/** Splits markup into opening tags, minding quotes and JSX braces so that a > inside an arrow function does not end the tag. */
function* tags(src) {
  for (let i = 0; i < src.length; i++) {
    if (src[i] !== '<' || !/[A-Za-z]/.test(src[i + 1] ?? '')) continue;
    let j = i + 1, q = null, depth = 0;
    for (; j < src.length; j++) { const c = src[j]; if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'" || (c === '`' && depth)) q = c; else if (c === '{') depth++; else if (c === '}') depth--; else if (c === '>' && depth <= 0 && src[j - 1] !== '=') break; else if (c === '<' && depth <= 0 && j > i + 1) { j = -1; break; } }
    if (j < 0 || j >= src.length) continue;
    const raw = src.slice(i, j + 1), name = /^<([\w.:-]+)/.exec(raw)[1];
    yield { name, raw, at: i, end: j + 1, body: raw.slice(name.length + 1, -1) };
    i = j;
  }
}
const has = (t, re) => re.test(t.body.replace(/(["'])(?:(?!\1)[\s\S])*\1/g, (m) => m[0] + m[0])); // attribute names only, not text inside values
const val = (t, n) => { const m = new RegExp(`(?:^|\\s)[:@]?${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|\\{\\s*["'\`]?([^"'\`}]*)["'\`]?\\s*\\})`, 'i').exec(t.body); return m && (m[1] ?? m[2] ?? m[3]); };
const SPREAD = /\{\s*\.\.\.|v-bind\s*=|\$\$(rest)?props/i, CLICK = /(^|\s)(onClick|onclick|@click|v-on:click|on:click|\(click\)|x-on:click|ng-click)([.\w]*)\s*=/, KEYS = /(^|\s)(onKey(Down|Up|Press)|onkey(down|up|press)|@key\w+|v-on:key\w+|on:key\w+)/i;
const NAMED = /(^|\s)[:@]?(aria-label|aria-labelledby|title)\s*=/i;

const out = [], add = (file, src, at, rule, sc, level, msg, code) => out.push({ file: relative('.', file) || file, line: src.slice(0, at).split('\n').length, rule, wcag: sc, level, message: msg, code: code.replace(/\s+/g, ' ').slice(0, 140) });
let reducedMotion = false; const motion = [];

function markup(file, src0) {
  const blank = (m) => m.replace(/[^\n]/g, ' ');
  const src = src0.replace(/<!--[\s\S]*?-->/g, blank).replace(/\{\/\*[\s\S]*?\*\/\}/g, blank).replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, a, b, c) => (/\.(jsx|tsx|js|ts)$/.test(file) ? m : a + blank(b) + c)).replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, b, c) => { style(file, src0, b, src0.indexOf(b)); return a + blank(b) + c; });
  const isJs = /\.[jt]s$/.test(file); if (isJs && !/<\/|\/>/.test(src)) return;
  const labelFor = new Set([...src.matchAll(/(?:htmlFor|for)\s*=\s*\{?["'`]([^"'`]+)/g)].map((m) => m[1]));
  for (const t of tags(src)) {
    const n = t.name, lower = n.toLowerCase(), spread = SPREAD.test(t.body), go = (rule, sc, level, msg) => add(file, src, t.at, rule, sc, level, msg, t.raw);
    if ((lower === 'img' || n === 'Image' || n === 'NuxtImg') && !has(t, /(^|\s)[:]?(v-bind:)?alt(\s|=|$)/i) && !spread && !/role\s*=\s*["']presentation|aria-hidden/i.test(t.body)) go('img-alt', '1.1.1', 'error', 'Image has no alt. Describe its purpose, or use alt="" if it is decoration.');
    if (/^(div|span|li|td|tr|p|section|article|img|svg|i|h[1-6])$/.test(lower) && n === lower && CLICK.test(t.body) && !spread) {
      const role = val(t, 'role'), tab = has(t, /(^|\s)[:]?tabindex\s*=/i);
      if (role !== 'presentation' && role !== 'none' && (!role || !tab || !KEYS.test(t.body))) go('click-on-static', '2.1.1', 'error', `<${lower}> handles clicks but keyboard users cannot ${tab ? 'activate' : 'reach'} it. Use <button> or <a href>.`);
    }
    const ti = val(t, 'tabindex'); if (ti && /^[1-9]\d*$/.test(ti.trim())) go('positive-tabindex', '2.4.3', 'error', 'Positive tabindex breaks the natural order. Use 0 and move the element in the code.');
    if (has(t, /(^|\s)autofocus(\s|=|$)/i) && !/^dialog$/i.test(n) && val(t, 'autofocus') !== 'false') go('autofocus', '3.2.1', 'warning', 'autofocus moves people past the start of the page and can confuse screen reader users.');
    if (n === 'a' && !spread) {
      const href = val(t, 'href'); const any = has(t, /(^|\s)([:]|v-bind:)?href(\s|=|$)|routerlink/i);
      if (!any && CLICK.test(t.body)) go('link-without-href', '2.1.1', 'error', '<a> without href cannot take focus. Use <button> for actions.');
      else if (href !== null && href !== undefined && (/^javascript:/i.test(href) || (href === '#' && CLICK.test(t.body)))) go('link-as-button', '4.1.2', 'warning', 'This link performs an action. Use <button type="button">.');
    }
    if (/^(input|textarea|select)$/.test(n) && !spread && !/type\s*=\s*\{?["'](hidden|submit|button|reset|image)/i.test(t.body)) {
      const id = val(t, 'id'), before = src.slice(Math.max(0, t.at - 400), t.at), wrapped = before.lastIndexOf('<label') > before.lastIndexOf('</label');
      const dynamic = /(^|\s)(:id|v-bind:id)\s*=|\sid\s*=\s*\{[^"'`]/.test(t.body);
      if (!NAMED.test(t.body) && !wrapped && !(id && labelFor.has(id)) && !dynamic) go('field-label', '3.3.2', 'error', `No label found for this ${n}${has(t, /placeholder/i) ? '. A placeholder is not a label' : ''}. Add <label> tied to its id.`);
    }
    if (/type\s*=\s*\{?["']password/i.test(t.body) && (/autocomplete\s*=\s*\{?["'](off|false)/i.test(t.body) || /onpaste\s*=/i.test(t.body))) go('password-help', '3.3.8', 'error', 'Lets password managers or pasting be blocked. Use autocomplete="current-password" and allow paste.');
    if (n === 'button' || lower === 'iconbutton') {
      const end = src.indexOf(n === 'button' ? '</button' : `</${n}`, t.end), inner = t.raw.endsWith('/>') ? '' : src.slice(t.end, end < 0 ? t.end : end);
      const text = inner.replace(/<svg[\s\S]*?<\/svg>/gi, (m) => (/<title>/.test(m) ? 'x' : '')).replace(/<(img)\b[^>]*alt\s*=\s*["'][^"']+["'][^>]*>/gi, 'x').replace(/<[^>]*(sr-only|visually-hidden|VisuallyHidden)[^>]*>/g, 'x').replace(/<[^>]+>/g, '').replace(/\{\s*\}/g, '').trim();
      if (!NAMED.test(t.body) && !spread && end > 0 && !/children|slot/i.test(inner) && (!text || /^[×✕✖xX☰⋮…+\-‹›<>←→]$/.test(text)) && !has(t, /v-html|v-text|dangerouslySet|innerHTML/i)) go('icon-button-name', '4.1.2', 'error', 'Icon button has no name. Add aria-label or visually hidden text.');
    }
    if (n === 'html' && !has(t, /(^|\s)[:]?(xml:)?lang(\s|=|$)|language_attributes/i) && !/<\?php|\{\{|\{%/.test(t.raw) && !spread) go('html-lang', '3.1.1', 'error', 'Add the page language, such as <html lang="en">.');
    if (lower === 'meta' && /viewport/i.test(t.body) && (/user-scalable\s*=\s*(no|0)/i.test(t.body) || /maximum-scale\s*=\s*([0-4](\.\d+)?)(\D|$)/i.test(t.body))) go('zoom-blocked', '1.4.4', 'error', 'Stops people zooming in. Keep only width=device-width, initial-scale=1.');
    if (/aria-hidden\s*=\s*(\{\s*)?["']?true/.test(t.body) && (/^(a|button|input|select|textarea)$/.test(n) && !/tabindex\s*=\s*\{?["']?-1/i.test(t.body))) go('hidden-focusable', '4.1.2', 'error', 'Hidden from screen readers but still takes keyboard focus.');
    if (n === 'iframe' && !has(t, /(^|\s)[:]?title\s*=/i) && !NAMED.test(t.body) && !spread) go('iframe-title', '4.1.2', 'error', 'Add a title that says what this frame holds.');
    if (n === 'video' && has(t, /(^|\s)autoplay(\s|=|$)/i) && !has(t, /(^|\s)controls(\s|=|$)/i)) go('autoplay-video', '2.2.2', 'warning', 'Video starts by itself with no controls. Add a pause button.');
    if (n === 'video' && !/<track\b/i.test(src.slice(t.end, src.indexOf('</video', t.end) + 1 || t.end)) && !has(t, /(^|\s)muted(\s|=|$)/i)) go('video-captions', '1.2.2', 'warning', 'No <track> found. Add captions if the video has sound.');
    if (/^(marquee|blink)$/.test(lower)) go('moving-text', '2.2.2', 'error', `Remove <${lower}>.`);
    if (/(^|\s)outline-none(\s|$)/.test(val(t, 'class(?:Name)?') ?? '') && !/focus(-visible)?:(ring|outline|border|shadow|bg|underline)|focus-within:/.test(t.body)) go('focus-removed', '2.4.7', 'warning', 'outline-none with no focus style beside it. Add focus-visible:outline-2 or a ring.');
  }
}
function style(file, whole, css, offset = 0) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  if (/prefers-reduced-motion/.test(css)) reducedMotion = true;
  const replaced = /:focus(-visible|-within)?[^{}]*\{[^{}]*(outline\s*:\s*(?!0(?![.\d])|none)[^;}]+|box-shadow\s*:\s*(?!none)|border(-color)?\s*:|background(-color)?\s*:|text-decoration)/i.test(css);
  for (const m of css.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const at = offset + m.index + m[1].length - m[1].trimStart().length, sel = m[1].trim(), body = m[2], go = (r, sc, l, msg) => add(file, whole, at, r, sc, l, msg, `${sel} { ${body.trim()} }`);
    if (/outline\s*:\s*(0(?![.\d])|none)/i.test(body) && !/:focus:not\(:focus-visible\)/.test(sel) && !/(box-shadow|border(-color)?|background(-color)?)\s*:/i.test(body)) go('focus-removed', '2.4.7', replaced ? 'warning' : 'error', replaced ? 'Removes the focus outline. Check the replacement style covers this selector.' : 'Removes the focus outline and no replacement was found in this file.');
    const px = /font-size\s*:\s*([\d.]+)px/i.exec(body); if (px && +px[1] < 12 && +px[1] > 0) go('tiny-text', '', 'warning', `${px[1]}px text is hard to read. Use at least 12px, in rem.`);
    if (/font-size\s*:\s*[\d.]+v[wh]\s*[;}]?/i.test(body + ';') && !/clamp|calc/.test(body)) go('viewport-text', '1.4.4', 'error', 'Text sized only in vw does not grow when people zoom. Use clamp() with a rem part.');
    if (/text-align\s*:\s*justify/i.test(body)) go('justified-text', '1.4.8', 'warning', 'Justified text leaves uneven gaps that slow reading.');
    if (/(animation(-name)?|transition)\s*:\s*(?!none|0s?\b)/i.test(body) && /(infinite|transform|translate|parallax)/i.test(body)) motion.push([file, whole, at, `${sel} { ${body.trim()} }`]);
  }
}
let files = 0;
for (const r of roots) { if (!existsSync(r)) { console.error(`Not found: ${r}`); process.exit(2); } for (const f of walk(r)) { files++; const s = readFileSync(f, 'utf8'); STYLE.has(extname(f)) ? style(f, s, s) : markup(f, s); if (/prefers-reduced-motion|motion-reduce:|motion-safe:|useReducedMotion/.test(s)) reducedMotion = true; } }
if (!reducedMotion && motion.length) { const [f, w, at, code] = motion[0]; add(f, w, at, 'reduced-motion', '2.3.3', 'warning', `Movement in ${motion.length} rule${motion.length > 1 ? 's' : ''}, and nothing in the project checks prefers-reduced-motion.`, code); }
out.sort((a, b) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1) || a.file.localeCompare(b.file) || a.line - b.line);
if (json) console.log(JSON.stringify({ files, findings: out }, null, 1));
else {
  for (const f of out) console.log(`${f.level.toUpperCase().padEnd(7)} ${f.file}:${f.line}  ${f.wcag ? `WCAG ${f.wcag}` : 'practice'}  ${f.rule}\n        ${f.message}\n        ${f.code}`);
  const e = out.filter((f) => f.level === 'error').length; console.log(`\n${files} files read, ${e} error${e === 1 ? '' : 's'}, ${out.length - e} warning${out.length - e === 1 ? '' : 's'}. These come from reading the code, so confirm each one with audit.mjs or by hand.`);
}
