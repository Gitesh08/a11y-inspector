// Runs inside the audited page. Read-only helpers and checks: nothing here clicks, types or submits.
(() => {
  if (window.__a11y) return;
  const A = (window.__a11y = {});
  const INTERACTIVE = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=option],[role=combobox],[role=slider],[role=spinbutton],[role=textbox],[contenteditable=""],[contenteditable=true],video[controls],audio[controls],iframe,object,embed';

  /** querySelectorAll that also looks inside open shadow roots. */
  A.all = (sel, root = document) => {
    const out = [...root.querySelectorAll(sel)];
    for (const el of root.querySelectorAll('*')) if (el.shadowRoot) out.push(...A.all(sel, el.shadowRoot));
    return out;
  };
  const parent = (el) => el.assignedSlot || el.parentElement || (el.getRootNode() instanceof ShadowRoot ? el.getRootNode().host : null);
  A.closest = (el, sel) => { for (let e = el; e; e = parent(e)) if (e.matches(sel)) return e; return null; };
  A.contains = (outer, inner) => { for (let e = inner; e; e = parent(e)) if (e === outer) return true; return false; };
  A.path = (el) => {
    const bits = [];
    for (let e = el; e && e.nodeType === 1 && bits.length < 6; e = e.parentElement) {
      const root = e.getRootNode();
      if (e.id && !/\d{3,}|^:|^radix-|^react-/.test(e.id) && root.querySelectorAll(`#${CSS.escape(e.id)}`).length === 1) { bits.unshift(`#${CSS.escape(e.id)}`); break; }
      let s = e.localName;
      const cls = [...e.classList].filter((c) => /^[a-z][\w-]{1,30}$/i.test(c)).slice(0, 2);
      if (cls.length) s += '.' + cls.map((c) => CSS.escape(c)).join('.');
      const sibs = e.parentElement ? [...e.parentElement.children].filter((x) => x.localName === e.localName) : [e];
      if (sibs.length > 1) s += `:nth-of-type(${sibs.indexOf(e) + 1})`;
      bits.unshift(s);
      if (e.localName === 'body') break;
    }
    const root = el.getRootNode();
    return (root instanceof ShadowRoot ? A.path(root.host) + ' >>> ' : '') + bits.join(' > ');
  };
  A.html = (el) => { const s = el.cloneNode(false).outerHTML; const t = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60); return s.replace(/(<\/[\w-]+>)?$/, (m) => t + (m || '')).slice(0, 300); };
  A.node = (el, note, extra) => { const r = el.getBoundingClientRect(); return { target: A.path(el), html: A.html(el), note, rect: { x: Math.round(r.x + scrollX), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) }, ...extra }; };
  A.visible = (el) => {
    if (!el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1;
  };
  const hiddenAT = (el) => !!A.closest(el, '[aria-hidden=true],[inert]');

  // Colour: a canvas turns any CSS colour the browser understands (oklch, color-mix, lab) into sRGB.
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true }); const seen = new Map();
  A.rgba = (str) => {
    if (seen.has(str)) return seen.get(str);
    const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(str); let v;
    if (m) v = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    else { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = str; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; v = [d[0], d[1], d[2], d[3] / 255]; }
    seen.set(str, v); return v;
  };
  const mix = (t, b) => [0, 1, 2].map((i) => t[i] * t[3] + b[i] * (1 - t[3])).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  A.ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  A.hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  /** Solid colour behind an element, or null when an image, gradient, filter or blend makes it unknowable. */
  A.background = (el) => {
    const layers = [];
    for (let e = el; e; e = parent(e)) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' || s.mixBlendMode !== 'normal' || s.filter !== 'none' || s.opacity !== '1') return null;
      const c = A.rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (c[3] === 1) break;
    }
    return layers.reverse().reduce((b, t) => mix(t, b), [255, 255, 255, 1]);
  };
  A.textContrast = (el) => {
    const s = getComputedStyle(el), bg = A.background(el); if (!bg) return null;
    const fg = mix(A.rgba(s.color), bg), px = parseFloat(s.fontSize), bold = +s.fontWeight >= 700;
    const need = px >= 24 || (bold && px >= 18.66) ? 3 : 4.5;
    return { ratio: A.ratio(fg, bg), need, fg: A.hex(fg), bg: A.hex(bg) };
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  A.textHolder = (el) => (ownText(el) ? el : [...el.querySelectorAll('*')].find((e) => ownText(e) && A.visible(e)) || null);

  A.name = (el) => {
    const ref = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map((id) => el.getRootNode().getElementById?.(id)?.textContent || '').join(' ').trim();
    const lab = el.labels && [...el.labels].map((l) => l.textContent).join(' ').trim();
    return ref || (el.getAttribute('aria-label') || '').trim() || lab || '';
  };

  // Does this element react to clicks? Looks at attributes, React and Vue. Plain listeners are checked over CDP by the caller.
  A.clickHint = (el) => {
    if (el.onclick || el.hasAttribute('onclick') || [...el.attributes].some((a) => /^(@click|v-on:click|ng-click|\(click\)|x-on:click|hx-get|hx-post|data-href)/.test(a.name))) return true;
    for (const k in el) if (k.startsWith('__reactProps$') && typeof el[k]?.onClick === 'function') return true;
    return Object.getOwnPropertySymbols(el).some((s) => String(s).includes('_vei') && el[s]?.onClick) || !!el._vei?.onClick;
  };

  /** Elements that look clickable but no keyboard user can reach. Marked so the caller can confirm listeners. */
  A.mouseOnly = () => {
    const out = [];
    for (const el of A.all('body *')) {
      const hint = A.clickHint(el);
      const pointer = getComputedStyle(el).cursor === 'pointer' && (!parent(el) || getComputedStyle(parent(el)).cursor !== 'pointer');
      if (!hint && !pointer) continue;
      if (/^(html|body|main|svg|path|option|label)$/.test(el.localName) || !A.visible(el) || hiddenAT(el)) continue;
      if (A.closest(el, INTERACTIVE + ',label') || el.querySelector(INTERACTIVE) || el.closest('[tabindex]:not([tabindex="-1"])')) continue;
      if (el.closest(':disabled,[aria-disabled=true]')) continue;
      // A clickable card or heading is fine when a real link beside it does the same job, so leave that to a person.
      let near = null; for (let e = parent(el), i = 0; e && i < 3 && !/^(body|main|header|footer|nav|form)$/.test(e.localName); e = parent(e), i++) { const k = e.querySelectorAll(INTERACTIVE); if (k.length) { near = k.length <= 3 ? k[0] : null; break; } }
      out.push({ el, hint, near: near && (A.name(near) || near.textContent.trim().replace(/\s+/g, ' ')).slice(0, 60) });
    }
    A._mouse = out.map((o) => o.el);
    return out.map(({ el, hint, near }) => ({ hint, near, ...A.node(el) }));
  };

  const SCRIPTS = [['Devanagari', /\p{Script=Devanagari}/gu, 'hi mr ne sa kok mai doi brx bho'], ['Bengali', /\p{Script=Bengali}/gu, 'bn as'], ['Tamil', /\p{Script=Tamil}/gu, 'ta'], ['Telugu', /\p{Script=Telugu}/gu, 'te'], ['Kannada', /\p{Script=Kannada}/gu, 'kn tcy'], ['Malayalam', /\p{Script=Malayalam}/gu, 'ml'], ['Gujarati', /\p{Script=Gujarati}/gu, 'gu'], ['Gurmukhi', /\p{Script=Gurmukhi}/gu, 'pa'], ['Odia', /\p{Script=Oriya}/gu, 'or'], ['Arabic', /\p{Script=Arabic}/gu, 'ar ur fa ps sd ks ckb ug'], ['Hebrew', /\p{Script=Hebrew}/gu, 'he yi iw'], ['Cyrillic', /\p{Script=Cyrillic}/gu, 'ru uk bg sr mk be kk ky mn tg'], ['Greek', /\p{Script=Greek}/gu, 'el'], ['Thai', /\p{Script=Thai}/gu, 'th'], ['Hangul', /\p{Script=Hangul}/gu, 'ko'], ['Japanese', /[\p{Script=Hiragana}\p{Script=Katakana}]/gu, 'ja'], ['Han', /\p{Script=Han}/gu, 'zh ja ko yue']];
  const FIELD = [[/e-?mail/i, 'email'], [/first.?name|given.?name/i, 'given-name'], [/last.?name|surname|family.?name/i, 'family-name'], [/full.?name|your.?name|^name$/i, 'name'], [/phone|mobile|\btel\b/i, 'tel'], [/post.?code|\bzip\b|pin.?code/i, 'postal-code'], [/street|address.?line|^address/i, 'street-address'], [/\bcity\b|\btown\b/i, 'address-level2'], [/country/i, 'country'], [/card.?number|cc.?num/i, 'cc-number'], [/birth|\bdob\b/i, 'bday']];

  /** Static checks axe-core does not make. status: 'fail' is certain enough to act on, 'review' needs a person or agent to look. */
  A.checks = () => {
    const F = [], add = (rule, status, el, note, extra) => F.push({ rule, status, ...A.node(el, note, extra) });
    const vis = (sel) => A.all(sel).filter(A.visible);

    for (const el of vis('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]),select,textarea')) {
      const type = (el.type || '').toLowerCase(), box = /^(checkbox|radio|range|color|file)$/.test(type);
      if (!box && el.placeholder && !A.name(el) && !el.title) add('placeholder-as-label', 'fail', el, `The only label is the placeholder "${el.placeholder}", which disappears on typing.`);
      if (!box && el.placeholder && !el.value) {
        const bg = A.background(el), ps = getComputedStyle(el, '::placeholder');
        if (bg) { const c = A.rgba(ps.color).slice(); c[3] *= parseFloat(ps.opacity || 1); const fg = mix(c, bg), r = A.ratio(fg, bg); if (r < 4.5) add('placeholder-contrast', 'fail', el, `Placeholder text is ${(Math.floor(r * 100) / 100).toFixed(2)}:1 and needs 4.5:1.`, { fg: A.hex(fg), bg: A.hex(bg), ratio: r, need: 4.5 }); }
      }
      if (!box && !el.disabled) {
        const s = getComputedStyle(el), outer = parent(el) && A.background(parent(el)), inner = A.background(el);
        if (outer && inner && s.boxShadow === 'none') {
          const edges = ['Top', 'Right', 'Bottom', 'Left'].filter((d) => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none').map((d) => A.ratio(mix(A.rgba(s[`border${d}Color`]), outer), outer));
          const best = Math.max(A.ratio(inner, outer), ...edges, 1);
          if (best < 3) add('field-boundary-contrast', 'review', el, `The field edge is at most ${(Math.floor(best * 100) / 100).toFixed(2)}:1 against the page. 3:1 is needed if the edge is what shows where the field is.`);
        }
      }
      if (/^(text|email|tel|url|search|password|)$/.test(type) && type !== 'search' && !el.autocomplete) {
        const about = [el.name, el.id, A.name(el), el.placeholder].filter(Boolean);
        const hit = FIELD.find(([re]) => about.some((t) => re.test(t))) || (type === 'email' && [0, 'email']) || (type === 'tel' && [0, 'tel']);
        if (hit) add('autocomplete-missing', 'review', el, `Looks like it asks for the person's own details. If so, add autocomplete="${hit[1]}".`);
      }
      if (type === 'password' && (el.autocomplete === 'off' || el.hasAttribute('onpaste'))) add('password-help-blocked', 'review', el, 'Password managers or pasting may be blocked. Check that both work.');
    }
    for (const el of A.all('iframe[src*="recaptcha"],iframe[src*="hcaptcha"],iframe[src*="challenges.cloudflare"],iframe[src*="arkoselabs"],.g-recaptcha,.h-captcha').slice(0, 1)) add('captcha-present', 'review', el, 'CAPTCHA found. Check there is a route that needs no puzzle, memory or transcription.');

    const VAGUE = /^(click here|here|read more|learn more|more|more info|details|this|link|continue|go|see more|view|view more|know more)[\s.…>→»]*$/i;
    for (const a of vis('a[href]')) {
      const t = (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ');
      if (VAGUE.test(t) && !a.getAttribute('aria-labelledby')) add('vague-link-text', 'review', a, `"${t}" does not say where the link goes. Name the subject, unless the same sentence or list item already does.`);
      if (/^https?:\/\/\S{25,}$/.test(t)) add('vague-link-text', 'review', a, 'The link text is a long raw address, which screen readers spell out.');
    }
    for (const img of vis('img[alt],[role=img][aria-label]')) {
      const alt = (img.getAttribute('alt') ?? img.getAttribute('aria-label')).trim(); if (!alt) continue;
      if (/\.(jpe?g|png|gif|svg|webp|avif)$/i.test(alt) || /^(img|dsc|image|photo|screenshot)[-_ ]?\d+$/i.test(alt)) add('alt-quality', 'fail', img, `The alt text "${alt.slice(0, 80)}" is a file name, not a description.`);
      else if (/^(image|photo|picture|graphic|icon|logo|banner|img|alt|untitled|placeholder)$/i.test(alt)) add('alt-quality', 'fail', img, `The alt text "${alt}" says nothing about this image.`);
      else if (/^(image|photo|picture|graphic) of\b/i.test(alt)) add('alt-quality', 'review', img, `"${alt.slice(0, 80)}": screen readers already say it is an image, so start with the subject.`);
      else if (alt.length > 180) add('alt-quality', 'review', img, `Alt text is ${alt.length} characters. Move the detail into visible text and keep alt short.`);
    }
    for (const c of vis('canvas')) if (!A.name(c) && !c.textContent.trim() && !hiddenAT(c)) add('canvas-no-alternative', 'review', c, 'Canvas content is invisible to assistive tech. Add a name and an equivalent, such as a data table.');

    const langHits = new Map(), walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement; if (!el || /^(script|style|noscript|template)$/.test(el.localName)) continue;
      const lang = (el.closest('[lang]')?.lang || '').toLowerCase().split('-')[0];
      for (const [name, re, langs] of SCRIPTS) { const c = (n.textContent.match(re) || []).length; if (c >= 6 && !langs.split(' ').includes(lang) && A.visible(el)) { if (!langHits.has(name)) langHits.set(name, []); langHits.get(name).push([el, lang, langs]); break; } }
    }
    for (const [name, list] of langHits) for (const [el, lang, langs] of list.slice(0, 5)) add('language-mismatch', 'fail', el, `${name} text is marked as "${lang || 'no language'}", so a screen reader uses the wrong voice. Set lang (for example "${langs.split(' ')[0]}") on this element.`);

    for (const v of vis('video')) {
      const plays = v.autoplay || !v.paused;
      if (plays && !v.controls && (v.loop || !(v.duration <= 5))) add('moving-content', 'review', v, 'Video plays by itself with no built-in controls. Check there is a pause button people can reach by keyboard.');
    }
    const anims = (document.getAnimations?.() || []).filter((a) => a.effect?.getTiming().iterations === Infinity && a.playState === 'running');
    const moving = new Set();
    for (const a of anims) { const el = a.effect.target; if (!el || moving.has(el) || !A.visible(el)) continue; if (a.effect.getKeyframes().some((k) => ['transform', 'translate', 'left', 'top', 'right', 'marginLeft', 'marginTop', 'backgroundPosition', 'scale', 'rotate', 'opacity', 'visibility'].some((p) => p in k)) && !el.matches('[role=progressbar],[aria-busy=true] *') && !/spin|load|skeleton|shimmer/i.test(el.className?.baseVal ?? el.className)) { moving.add(el); } }
    for (const el of [...moving].slice(0, 8)) add('moving-content', 'review', el, 'Animates for ever. If it moves for more than 5 seconds beside other content, give people a way to pause it.');
    for (const el of vis('[draggable=true]').filter((e) => !/^(a|img)$/.test(e.localName)).slice(0, 5)) add('drag-only', 'review', el, 'Draggable. Check the same result is possible with single clicks and with the keyboard.');

    const small = new Map(); let justified = 0, first;
    for (const el of vis('p,li,td,dd,a,span,label,button,small,figcaption')) { if (!ownText(el)) continue; const s = getComputedStyle(el), px = parseFloat(s.fontSize); if (px < 12) small.set(el, px); if (s.textAlign === 'justify' && el.textContent.length > 200) { justified++; first ||= el; } }
    if (small.size) { const el = small.keys().next().value; add('tiny-text', 'review', el, `${small.size} text element${small.size > 1 ? 's' : ''} under 12px, starting with this one at ${small.get(el)}px. WCAG sets no minimum size, but low-vision readers struggle.`); }
    if (justified) add('justified-text', 'review', first, `${justified} justified text block${justified > 1 ? 's' : ''}. Uneven gaps make reading harder for many people with dyslexia.`);

    const overlay = [...document.scripts].map((s) => s.src).find((s) => /accessibe|acsbapp|userway|audioeye|equalweb|accessibly|adally|maxaccess|recite\.?me|allyable/i.test(s));
    if (overlay) F.push({ rule: 'overlay-widget', status: 'review', target: 'script', html: `<script src="${overlay.slice(0, 200)}">`, note: 'An accessibility overlay or toolbar is loaded. It does not make the underlying code conform, and it can clash with assistive tech. Test with it switched off.' });
    return F;
  };

  A.tabbable = () => A.all('a[href],button,input:not([type=hidden]),select,textarea,summary,iframe,[tabindex],[contenteditable=""],[contenteditable=true],audio[controls],video[controls]').filter((e) => e.tabIndex >= 0 && !e.disabled && !e.closest('[inert]') && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true }))).length;
  A.active = () => { let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; return e && e !== document.body && e !== document.documentElement ? e : null; };

  /** Smooth scrolling would leave the page moving while elements are measured. */
  A.calm = () => { for (const e of [document.documentElement, document.body, ...A.all('main,[class*=scroll]')]) e.style.setProperty('scroll-behavior', 'auto', 'important'); window.scrollTo({ top: 0, behavior: 'instant' }); };
  A.startWalk = () => { A.calm(); A._seen = []; A.active()?.blur(); };
  A.step = () => {
    const el = A.active(); if (!el) return { end: true };
    const again = A._seen.indexOf(el); if (again < 0) A._seen.push(el);
    let r = el.getBoundingClientRect(); const own = { w: r.width, h: r.height };
    // Custom checkboxes hide the real input: look at the visible label or wrapper as well.
    const extra = [...(el.labels || []), el.parentElement].filter(Boolean);
    const tiny = r.width <= 2 || r.height <= 2 || getComputedStyle(el).opacity === '0' || getComputedStyle(el).clipPath !== 'none';
    if (tiny) for (const x of extra) { const q = x.getBoundingClientRect(); if (q.width > 2 && q.width < 700 && q.height < 300) { r = q; break; } }
    const L = Math.max(0, r.left - 8), T = Math.max(0, r.top - 8), R = Math.min(innerWidth, r.right + 8), B = Math.min(innerHeight, r.bottom + 8);
    const clip = R - L > 2 && B - T > 2 ? { x: L, y: T, width: R - L, height: B - T } : null;
    // Focus styles are often drawn on a label or wrapper, so keep a wider area for a second look.
    let W = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (const x of [...(el.labels || []), el.parentElement, el.parentElement?.parentElement].filter(Boolean)) { const q = x.getBoundingClientRect(); if (q.width && q.width < 720 && q.height < 320) W = { l: Math.min(W.l, q.left), t: Math.min(W.t, q.top), r: Math.max(W.r, q.right), b: Math.max(W.b, q.bottom) }; }
    const wl = Math.max(0, W.l - 20), wt = Math.max(0, W.t - 20), wide = { x: wl, y: wt, width: Math.min(innerWidth, W.r + 20) - wl, height: Math.min(innerHeight, W.b + 20) - wt };
    let cover = null, hits = 0, points = 0;
    if (!tiny && clip) for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.15, 0.5, 0.85]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      points++; let h = document.elementFromPoint(x, y); while (h?.shadowRoot?.elementFromPoint(x, y) && h.shadowRoot.elementFromPoint(x, y) !== h) h = h.shadowRoot.elementFromPoint(x, y);
      if (!h || A.contains(el, h) || A.contains(h, el) || [...(el.labels || [])].some((l) => l.contains(h))) { hits++; continue; }
      for (let e = h; e; e = parent(e)) if (/fixed|sticky/.test(getComputedStyle(e).position)) { cover = A.path(e); break; }
    }
    return { index: again < 0 ? A._seen.length - 1 : again, again: again >= 0, tag: el.localName, type: el.type || '', isText: el.matches('textarea,select,[contenteditable=""],[contenteditable=true]') || (el.localName === 'input' && !/^(checkbox|radio|button|submit|reset|range|color|file|image)$/.test(el.type)), clip, wide, tiny, modal: !!A.closest(el, 'dialog[open],[aria-modal=true]'), own, offscreen: !clip, covered: points > 0 && hits === 0 && cover, ...A.node(el, '') };
  };
  A.blurActive = () => { A._last = A.active(); A._last?.blur(); };
  A.refocus = () => A._last?.focus({ preventScroll: true });

  A.overflow = () => {
    const root = document.scrollingElement, W = root.clientWidth, extra = root.scrollWidth - W;
    const clipped = /hidden|clip/.test(getComputedStyle(document.documentElement).overflowX + getComputedStyle(document.body).overflowX);
    const out = [];
    for (const el of A.all('body *')) {
      const r = el.getBoundingClientRect(); if (r.right <= W + 2 || r.width < 2 || r.left >= W || !A.visible(el)) continue;
      let skip = false;
      for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) { skip = true; break; }
      if (skip || /fixed/.test(getComputedStyle(el).position) || el.closest('[aria-hidden=true]')) continue;
      if (![...el.children].some((c) => c.getBoundingClientRect().right > W + 2)) out.push(A.node(el, `Reaches ${Math.round(r.right)}px on a ${W}px wide screen.`));
    }
    // Long words and addresses can spill out of a box that itself fits, so look at text too.
    if (!out.length) for (const el of A.all('body *')) {
      if (!ownText(el) || getComputedStyle(el).overflowX !== 'visible' || !A.visible(el)) continue;
      const g = document.createRange(); g.selectNodeContents(el); const right = g.getBoundingClientRect().right; if (right <= W + 2) continue;
      let inside = false; for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).overflowX !== 'visible') { inside = true; break; }
      if (!inside) out.push(A.node(el, `A long word or address reaches ${Math.round(right)}px on a ${W}px wide screen. Try overflow-wrap: anywhere.`));
    }
    return { extra, clipped, nodes: out.slice(0, 8) };
  };

  A.cutText = () => {
    const out = [];
    for (const el of A.all('body *')) {
      const s = getComputedStyle(el); if (!/hidden|clip/.test(s.overflowX + s.overflowY) || !el.textContent.trim() || !A.visible(el)) continue;
      const r = el.getBoundingClientRect(); if (el.clientWidth < 12 || el.clientHeight < 8 || r.right < 0 || r.bottom + scrollY < 0 || s.clip !== 'auto' || s.clipPath !== 'none') continue; // visually hidden on purpose
      out.push([el, el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight]);
    }
    return out;
  };
  A.spacingBefore = () => { A._cut = new Map(A.cutText().map(([e, w, h]) => [e, [w, h]])); };
  A.spacingAfter = () => A.cutText().filter(([e, w, h]) => { const b = A._cut.get(e) || [0, 0]; const s = getComputedStyle(e); return (h > 3 && h > b[1] + 3 && /hidden|clip/.test(s.overflowY)) || (w > 3 && w > b[0] + 3 && /hidden|clip/.test(s.overflowX) && s.textOverflow !== 'ellipsis'); }).filter(([e], i, all) => !all.some(([o]) => o !== e && e.contains(o))).slice(0, 8).map(([e]) => A.node(e, 'Text is cut off when people widen text spacing. Replace the fixed height or width with min-height or padding.'));

  A.moving = () => (document.getAnimations?.() || []).filter((a) => a.playState === 'running' && a.effect?.target && A.visible(a.effect.target) && (a.effect.getTiming().iterations === Infinity || a.effect.getComputedTiming().activeDuration > 1000) && a.effect.getKeyframes().some((k) => ['transform', 'translate', 'scale', 'rotate', 'left', 'top', 'backgroundPosition'].some((p) => p in k))).map((a) => a.effect.target).filter((e, i, l) => l.indexOf(e) === i).slice(0, 8).map((e) => A.node(e, 'Still moves when the person has asked their device to reduce motion.'));

  A.hoverTargets = (max) => {
    const seenSig = new Set(), out = [];
    for (const el of A.all('a[href],button,[role=button],[role=tab],summary')) {
      if (!A.visible(el) || el.disabled || el.closest('[aria-disabled=true]')) continue;
      const h = A.textHolder(el); if (!h) continue; const s = getComputedStyle(h);
      const sig = [el.localName, [...el.classList].sort().join('.'), s.color, s.fontSize, A.path(el.parentElement || el).replace(/:nth-of-type\(\d+\)/g, '')].join('|');
      if (seenSig.has(sig)) continue; seenSig.add(sig); out.push(el); if (out.length >= max) break;
    }
    A._hover = out; return out.length;
  };
  A.hoverRead = (i) => { const el = A._hover[i], h = A.textHolder(el), c = h && A.textContrast(h); return c && { ...c, ...A.node(el, '') }; };

  A.info = () => ({
    title: document.title, lang: document.documentElement.lang, h1: A.all('h1').filter(A.visible).length,
    headings: A.all('h1,h2,h3,h4,h5,h6,[role=heading]').filter(A.visible).slice(0, 60).map((h) => ({ level: +(h.getAttribute('aria-level') || h.localName[1]), text: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 90) })),
    nav: A.all('header a[href],nav a[href]').filter(A.visible).slice(0, 40).map((a) => (a.getAttribute('aria-label') || a.textContent).trim().replace(/\s+/g, ' ')),
    forms: A.all('form').length, media: A.all('video,audio').length, dialogs: A.all('dialog,[role=dialog],[role=alertdialog]').length,
    images: A.all('img').filter(A.visible).slice(0, 60).map((i) => ({ alt: i.getAttribute('alt'), src: (i.currentSrc || i.src).slice(0, 160) })),
    bg: getComputedStyle(document.body).backgroundColor + getComputedStyle(document.body).color,
  });
})();
