# Fix recipes

How to fix what the audit reports. Find the rule id, then apply the smallest change that removes the cause.

**Contents:** [Principles](#principles) · [Colour and contrast](#colour-and-contrast) · [Images and icons](#images-and-icons) · [Names, roles and ARIA](#names-roles-and-aria) · [Keyboard and focus](#keyboard-and-focus) · [Structure](#structure) · [Forms](#forms) · [Layout and zoom](#layout-and-zoom) · [Motion and media](#motion-and-media) · [Fixes that make things worse](#fixes-that-make-things-worse)

## Principles

1. **Fix the source, not the instance.** Forty contrast failures are often one token. Fix the token, the shared component or the template.
2. **HTML first.** Replacing `<div onClick>` with `<button>` fixes role, focus, Enter, Space and forced colours in one go.
3. **Keep the look.** Reset the native style and keep the design, unless the design is the failure.
4. **Do not invent facts.** Alt text, link names, captions and transcripts need someone to look at or listen to the content. If you cannot see an image, leave a clear TODO and report it.
5. **Prove it.** Audit again and run `compare.mjs`. Then use the thing with a keyboard.

## Colour and contrast

**`color-contrast`, `state-contrast`, `placeholder-contrast`, `color-contrast-enhanced`**

Take the suggested colour from the finding or run `contrast.mjs pair`. It keeps the hue and changes lightness as little as possible.

```css
/* before */ :root { --muted: #9aa0a6 }
/* after  */ :root { --muted: #6b7076 } /* 4.5:1 or better on every background it is used on */
```

- Check the token on all the backgrounds it appears on, not only the one reported.
- Ask before changing a brand colour. Offer: darker shade for text, original for large shapes.
- For text over images, add a solid panel or a strong overlay, then measure the worst spot.
- Placeholders: `::placeholder { color: #6b7076; opacity: 1 }`. Firefox lowers opacity by default.
- "Review" means the tool could not see the background (image, gradient, overlap). Take a screenshot and measure by eye-dropper.

**`link-in-text-block`:** `main p a, main li a { text-decoration: underline; text-underline-offset: .15em }`

**`colour-only-risk`:** find where the listed colours carry meaning. Add an icon and a word: `✓ Paid`, `! Overdue`.

**`field-boundary-contrast`:** `input, select, textarea { border: 1px solid #767b82 }` or darker on white.

## Images and icons

**`image-alt`, `alt-quality`, `svg-img-alt`, `role-img-alt`**

| Image | Alt |
| --- | --- |
| Adds information | What it tells the reader here: "Queue outside the clinic at 7am" |
| Link or button | Where it goes or what it does: "Search", "Example Kitchen home" |
| Contains text | The same text |
| Chart | Short name, with the point and data in text nearby |
| Decoration, or repeats nearby text | `alt=""` |

Skip "image of". Do not use file names or keyword lists.

**Icon buttons (`button-name`, `link-name`):**

```html
<button type="button" aria-label="Close"><svg aria-hidden="true" focusable="false">…</svg></button>
```

Visible text is better than an icon alone. For a link around an image, put the name in `alt`.

**`canvas-no-alternative`:** `<canvas role="img" aria-label="Sales by month, table below"></canvas>` followed by a table.

## Names, roles and ARIA

- **`aria-allowed-attr`, `aria-roles`, `aria-required-*`, `aria-valid-attr-value`:** remove the ARIA first and see whether native HTML says the same thing. Usually it does.
- **`aria-hidden-focus`:** use `inert` or `hidden` on the part you want gone. `aria-hidden` does not stop focus.
- **`nested-interactive`:** a button inside a link has to come out. Use the card pattern in [components.md](components.md#card).
- **`label-content-name-mismatch`:** drop the `aria-label`, or start it with the visible words.
- **`language-mismatch`, `valid-lang`:** `<p lang="hi">…</p>`. For a language switcher, put `lang` on each option.
- **`duplicate-id-aria`:** make ids unique per instance, such as with `useId()` in React.

## Keyboard and focus

**`mouse-only-control`**

```jsx
// before
<div className="card-action" onClick={open}>Open details</div>
// after
<button type="button" className="card-action" onClick={open}>Open details</button>
```

```css
.card-action { all: unset; cursor: pointer; box-sizing: border-box }
.card-action:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px }
```

If it changes the address, use `<a href>`. `all: unset` also removes the outline, so the focus rule must come with it.

**`focus-not-visible`, `focus-weak`:** delete `outline: none`, then set one style for the whole site:

```css
:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px }
```

Pick a focus colour with 3:1 on every background, or use two tones: `outline: 3px solid #fff; box-shadow: 0 0 0 6px #111`. Keep the outline: shadows vanish in forced colours. If a parent has `overflow: hidden`, use a negative offset.

**`focus-on-hidden`:** closed menus, off-screen drawers and slides out of view need `hidden`, `display: none`, `visibility: hidden` or `inert`, not only `left: -9999px` or `opacity: 0`.

**`focus-obscured`:** `html { scroll-padding-top: 6rem; scroll-padding-bottom: 6rem }` sized to the sticky bars. Make cookie banners a dialog, or put them in the page flow.

**`keyboard-trap`:** remove `preventDefault()` on Tab. For editors where Tab indents, let Escape then Tab leave, and say so beside the editor.

**`tabindex`:** change positive values to 0 and put the elements in the right order in the HTML.

**`skip-link`, `bypass`:** see [components.md](components.md#skip-link).

## Structure

- **`heading-order`, `page-has-heading-one`, `empty-heading`:** choose the level by position in the outline and the size by CSS.
- **`region`, `landmark-*`:** wrap the page in header, nav, main and footer. Label repeats: `<nav aria-label="Footer">`.
- **`list`, `listitem`:** only `<li>` inside `<ul>`. With `list-style: none`, Safari can drop list meaning, so add `role="list"` where the count matters.
- **`document-title`, `duplicate-title`:** "Checkout: delivery | Shop name".
- **`html-has-lang`:** `<html lang="en-IN">`, set per locale on multilingual sites.
- **`td-headers-attr`, `th-has-data-cells`, `empty-table-header`:** see [the table pattern](components.md#data-table).

## Forms

- **`label`, `select-name`, `placeholder-as-label`:** add a visible `<label for>`. If the design has no room, talk to the designer before hiding it.
- **`autocomplete-missing`:** `name`, `given-name`, `family-name`, `email`, `tel`, `street-address`, `postal-code`, `country`, `bday`, `cc-number`, `current-password`, `new-password`, `one-time-code`. Only for the person's own details, not for a recipient.
- **`password-help-blocked`:** remove paste blocking and `autocomplete="off"`.
- **`captcha-present`:** move to a check that needs no action, rate limiting, a hidden honeypot field or an emailed link.

## Layout and zoom

- **`meta-viewport`:** `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- **`reflow`:** look for fixed `width`, `min-width`, `white-space: nowrap`, long unbroken strings (`overflow-wrap: anywhere`), wide images (`max-width: 100%`), and grid tracks that need `minmax(0, 1fr)`. Wide tables scroll inside their own area.
- **`reflow-clipped`:** remove `overflow-x: hidden` from html or body, and the real culprit appears.
- **`text-spacing`:** `min-height` in place of `height`, and no `overflow: hidden` or line clamps on text people need.
- **`target-size`:** `min-width: 24px; min-height: 24px`, or 44px, with padding. The icon can stay small.

## Motion and media

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important }
}
```

This is a safety net. Scripted motion (GSAP, Lenis, Framer Motion) needs its own check with `matchMedia('(prefers-reduced-motion: reduce)')`. Make sure content that fades in on scroll is visible without the animation.

- **`moving-content`:** a real pause button that comes before the moving part and works by keyboard.
- **`video-caption`:** `<track kind="captions" srclang="en" label="English" src="…vtt">`. Have a person check the text.

## Fixes that make things worse

- Adding `role="button"` and `tabindex` to a div with no key handling.
- `aria-label` on a plain `<div>` or `<span>`: most screen readers ignore it.
- `tabindex="0"` on headings and paragraphs.
- `alt="image"`, or generated alt text nobody read.
- `role="menu"` on site navigation.
- `aria-live` on large areas, which reads everything again and again.
- `outline: none` with a colour change nobody can see.
- `aria-hidden="true"` to silence a warning on something people need.
- An overlay widget in place of fixing the code.
