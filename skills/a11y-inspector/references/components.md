# Inclusive component patterns

How to build common components so they work for everyone. Use the native HTML element first: it brings the role, keyboard support and states for free. Add ARIA only for what HTML cannot say.

The markup here is original and minimal. Keyboard behaviour follows the W3C [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/). For the design thinking behind many of these, read Heydon Pickering's [Inclusive Components](https://inclusive-components.design).

**Contents:** [Rules for all](#rules-for-every-component) · [Button](#button) · [Link](#link) · [Toggle](#toggle-and-switch) · [Disclosure](#disclosure-and-accordion) · [Site navigation](#site-navigation) · [Menu button](#menu-button) · [Tabs](#tabs) · [Modal](#modal-dialog) · [Tooltip](#tooltip-and-toggletip) · [Form field](#form-field-and-errors) · [Combobox](#combobox-and-select) · [Date](#date-entry) · [Carousel](#carousel) · [Notifications](#notifications-and-live-updates) · [Table](#data-table) · [Card](#card) · [List that changes](#list-that-changes) · [Drag and drop](#drag-and-drop) · [Load more](#load-more-and-infinite-scroll) · [Theme](#theme-switcher) · [Charts](#charts) · [Skip link](#skip-link) · [Page change](#page-change-in-a-single-page-app) · [Hidden text](#visually-hidden-text)

## Rules for every component

1. **Name, role, state.** A screen reader must be able to say what it is, what it is called, and what state it is in.
2. **Keyboard.** Tab moves between components. Arrow keys move inside composite ones (tabs, menus, radio groups). Escape closes what opened.
3. **Focus.** Always visible, never lost. If the focused element disappears, move focus somewhere sensible on purpose.
4. **State in more than colour.** Pair colour with text, an icon, a shape or an underline.
5. **Size.** Aim for 44px targets; 24px is the AA minimum.
6. **Zoom.** No fixed heights around text. Test at 320px wide and 200% text.
7. **Motion.** Movement is an extra, off when `prefers-reduced-motion: reduce` is set.

A role is a promise. `role="menu"` tells people that arrow keys work, so without that code it is worse than no role.

## Button

```html
<button type="button">Save</button>
<button type="button" aria-label="Close"><svg aria-hidden="true" focusable="false" width="20" height="20">…</svg></button>
```

- Use a button for actions and a link for going somewhere.
- Set `type="button"` inside forms, or it submits.
- Avoid `disabled` on submit buttons: it gives no reason and cannot take focus. Let people submit, then show what is missing.
- While loading, keep the button in place, keep its name, and announce progress in a live region.

## Link

- Name the destination: "Read the refund policy", not "Read more".
- Underline links inside text. Colour alone fails unless it also has 3:1 against the text around it plus another cue on hover and focus.
- If a link opens a new tab, say so in the text: "Price list (opens in a new tab)".
- For downloads, include type and size: "Annual report (PDF, 2 MB)".

## Toggle and switch

Pick one approach. Do not change the label and the state together, or it reads as "Mute, not pressed" when sound is off.

```html
<!-- The label stays, the state changes -->
<button type="button" aria-pressed="false">Mute</button>

<!-- A setting that applies at once -->
<button type="button" role="switch" aria-checked="true">Email alerts</button>
```

Show on and off with position, text or an icon as well as colour. Inside a form that needs a Save button, use a checkbox.

## Disclosure and accordion

```html
<h3><button type="button" aria-expanded="false" aria-controls="ship">Shipping times</button></h3>
<div id="ship" hidden>…</div>
```

- Toggle `aria-expanded` and `hidden` together.
- Keep the heading around the button so the outline survives.
- `<details><summary>` works for simple cases. Some screen readers flatten a heading inside summary, so test if headings matter.
- Let several panels stay open. Closing one because another opened makes the page jump.

## Site navigation

Site navigation is a list of links, not an application menu. Do not use `role="menu"` here.

```html
<nav aria-label="Main">
  <button type="button" aria-expanded="false" aria-controls="nav-list">Menu</button>
  <ul id="nav-list">
    <li><a href="/" aria-current="page">Home</a></li>
    <li><button type="button" aria-expanded="false" aria-controls="sub">Products</button>
      <ul id="sub" hidden><li><a href="/shoes">Shoes</a></li></ul></li>
  </ul>
</nav>
```

- Open submenus on click, not only on hover. Escape closes and returns focus to the button.
- A closed mobile menu must be `hidden`, `display: none` or `inert`. Moving it off screen leaves its links in the tab order.
- Mark the current page with `aria-current="page"` and a visible sign that is not only colour.

## Menu button

For a list of commands, such as Edit, Duplicate, Delete. If the items are links, use a disclosure instead.

```html
<button type="button" id="mb" aria-haspopup="menu" aria-expanded="false" aria-controls="m">Actions</button>
<ul id="m" role="menu" aria-labelledby="mb" hidden>
  <li role="none"><button role="menuitem" type="button" tabindex="-1">Duplicate</button></li>
</ul>
```

Enter, Space or Down opens it and focuses the first item. Up and Down move, Home and End jump, letters jump to a match, Escape closes and returns focus, Tab closes and moves on.

## Tabs

```html
<div role="tablist" aria-label="Plan details">
  <button role="tab" id="t1" aria-selected="true" aria-controls="p1" type="button">Features</button>
  <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1" type="button">Limits</button>
</div>
<div role="tabpanel" id="p1" aria-labelledby="t1" tabindex="0">…</div>
<div role="tabpanel" id="p2" aria-labelledby="t2" tabindex="0" hidden>…</div>
```

```js
const list = document.querySelector('[role=tablist]'), tabs = [...list.querySelectorAll('[role=tab]')];
const select = (tab) => { for (const t of tabs) { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; } tab.focus(); };
list.addEventListener('click', (e) => { const t = e.target.closest('[role=tab]'); if (t) select(t); });
list.addEventListener('keydown', (e) => {
  const i = tabs.indexOf(document.activeElement), n = tabs.length;
  const next = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
  if (next !== undefined) { e.preventDefault(); select(tabs[next]); }
});
```

Only the selected tab is in the tab order. Drop `tabindex="0"` from a panel that starts with a focusable element. If a panel loads slowly, wait for Enter or Space before switching. If each view has its own address, use links in a `<nav>`. On small screens, stacked headings or a disclosure often work better.

## Modal dialog

```html
<button type="button" id="open">Delete project</button>
<dialog id="dlg" aria-labelledby="dlg-t" aria-describedby="dlg-d">
  <h2 id="dlg-t">Delete this project?</h2>
  <p id="dlg-d">All 14 files will be removed. You cannot undo this.</p>
  <form method="dialog"><button value="cancel" autofocus>Keep project</button> <button value="delete">Delete project</button></form>
</dialog>
<script>
  const dlg = document.getElementById('dlg');
  document.getElementById('open').addEventListener('click', () => dlg.showModal());
</script>
```

- `showModal()` makes the page behind inert, closes on Escape and returns focus to the opener.
- Put first focus on the safest useful control. For long content, focus the heading with `tabindex="-1"` so nothing is skipped.
- Give it a visible close button, and let the dialog scroll at 320px and 200% zoom.
- Do not open one by itself on page load. If the opener is gone when it closes, send focus to the nearest sensible place.

## Tooltip and toggletip

A **tooltip** adds a hint to a control that already has a name. It shows on hover and on focus.

```html
<button type="button" aria-describedby="tip">Archive</button>
<span role="tooltip" id="tip" hidden>Moves it out of your inbox</span>
```

- Escape hides it, the pointer can move onto it, and it stays until the person leaves (1.4.13).
- Never put links, buttons or anything essential in it. Touch users may never see it.
- `title` is not a substitute: keyboard and touch users do not get it.

A **toggletip** is an "i" button that shows information on click. Put the text in a `role="status"` element after the button, filled when opened, so it is announced.

## Form field and errors

```html
<label for="em">Email address</label>
<p id="em-h">We send your receipt here.</p>
<input id="em" type="email" autocomplete="email" aria-describedby="em-h em-e" aria-invalid="true" required>
<p id="em-e"><svg aria-hidden="true" width="16" height="16">…</svg> Enter an email address with an @, such as name@example.com</p>
```

- Labels sit above the field and stay visible. A placeholder is not a label.
- Say which fields are optional or required in words. If you use an asterisk, explain it first.
- Group related radios and checkboxes with `<fieldset>` and `<legend>`.
- Check when the person leaves the field or submits, not on every key.
- After a failed submit, show a summary at the top with links to each field, and move focus to it. Repeat each error beside its field. Add "Error:" to the page title.
- Set `aria-invalid` only when there is an error. Say what is wrong and how to fix it.
- Keep what they typed. Allow spaces in card and phone numbers and strip them yourself.
- Allow pasting into passwords and codes. Use `autocomplete="current-password"`, `"new-password"` and `"one-time-code"`.

## Combobox and select

Use `<select>` whenever it can do the job. Build a combobox only for long lists that need filtering.

```html
<label for="city">City</label>
<input id="city" role="combobox" aria-expanded="false" aria-controls="city-l" aria-autocomplete="list" aria-activedescendant="" autocomplete="off">
<ul id="city-l" role="listbox" aria-label="Cities" hidden><li role="option" id="c1" aria-selected="false">Pune</li></ul>
<p role="status" class="visually-hidden">4 results</p>
```

- Focus stays in the input. `aria-activedescendant` points to the highlighted option.
- Down and Up move, Enter picks, Escape closes, Tab leaves.
- Announce the number of results. Do not lose typed text when nothing matches.
- Use a well-tested library if you can, and still test it with a screen reader. This is the hardest common component.

## Date entry

- For a known date, such as a birthday, use three labelled text fields with `inputmode="numeric"` and an example.
- For choosing a day, offer a text field plus a calendar. Never the calendar alone.
- In a calendar grid, arrows move by day, Page Up and Page Down by month. Each day needs its full date as its name.

## Carousel

Ask first whether it should exist: people often miss slides after the first. If it stays:

- Do not rotate by itself. If it must, put a pause button before the slides, and stop on focus and hover.
- Wrap it in `<section aria-roledescription="carousel" aria-label="Customer stories">`. Give each slide a label such as "2 of 5".
- Use real Previous and Next buttons as well as swipe. Focus stays on the button after a press.
- Links in slides that are out of view must leave the tab order (`inert`).
- A plain scrolling list with `scroll-snap-type` and buttons is simpler and holds up better.

## Notifications and live updates

```html
<div role="status" id="st"></div>  <!-- polite: saved, added, results updated -->
<div role="alert" id="al"></div>   <!-- interrupts: payment failed, session ending -->
```

- The region must be on the page, empty, before you put text in it.
- Change the text only. Do not move focus for a status message.
- Keep it short and say each thing once. Too many announcements are noise.
- Do not remove a message after a few seconds if someone may need to read it or act on it. Give it a close button, and a place to find it again.
- A message with buttons or a decision is a dialog, not a toast.

## Data table

```html
<div role="region" aria-labelledby="cap" tabindex="0" class="scroll">
  <table>
    <caption id="cap">Quarterly sales, in lakh rupees</caption>
    <thead><tr><th scope="col" aria-sort="descending"><button type="button">Quarter</button></th><th scope="col">Sales</th></tr></thead>
    <tbody><tr><th scope="row">Q1</th><td>42</td></tr></tbody>
  </table>
</div>
```

- Use a table for data, and CSS grid for layout.
- Let a wide table scroll inside its own focusable, labelled area.
- Avoid `display: block` on table parts: it can remove table meaning. If you restyle rows as cards on phones, test with a screen reader.
- Show sort direction with `aria-sort` and an icon. Put a real button in the header.
- Avoid merged cells. Split complex tables.

## Card

```html
<li class="card">
  <h3><a href="/trips/goa">Goa in the monsoon</a></h3>
  <p>Five days from ₹14,000</p>
</li>
<style>.card{position:relative}.card a::after{content:"";position:absolute;inset:0}.card:focus-within{outline:3px solid}</style>
```

- Do not wrap the whole card in a link: the whole text becomes its name.
- One real link in the heading, stretched with `::after`, gives a large target and a short name. Other controls in the card need `position: relative` to stay clickable.
- Put cards in a list so people hear how many there are. Keep the heading before the image in the code if the image carries nothing extra.

## List that changes

For to-do lists, baskets and tags:

- Name remove buttons with their item: "Remove blue shirt, size M".
- After deleting, move focus to the next item, the previous one, or the list heading. Announce "Blue shirt removed".
- Offer undo in place of "Are you sure?" where you can.
- Write a proper empty state in text.

## Drag and drop

Dragging can never be the only way (2.5.7 and 2.1.1).

- Add Move up and Move down buttons, or a "Move to…" menu, on each item.
- Announce the result: "Invoice moved to position 2 of 6".
- Keep focus on the moved item. For file drops, always include a normal file input.

## Load more and infinite scroll

- Prefer pagination or a Load more button. Endless scrolling keeps keyboard users from the footer and loses their place.
- After loading, move focus to the first new item or announce "20 more results, 60 in total".
- Update the address so Back returns to the same place.

## Theme switcher

- Follow `prefers-color-scheme` first, then offer Light, Dark and System as radio buttons and remember the choice.
- Set `color-scheme` so form controls and scrollbars match.
- Check contrast again in every theme, focus rings and hover states included. Avoid pure white on pure black, which can blur for people with astigmatism.
- In Windows contrast themes (`forced-colors: active`), backgrounds and shadows vanish. Give buttons a border (`border: 2px solid transparent` appears there) and use system colours for icons.

## Charts

- State the main point in text above the chart.
- Label lines and bars directly in place of a colour key. Add patterns, shapes or line styles.
- Neighbouring areas and lines need 3:1 against the background, or a 2px gap or border.
- Offer the same data as a table. Give the chart `role="img"` and a short name, or make each point reachable if it is interactive.
- Check it with `contrast.mjs palette` and the greyscale picture from the audit.

## Skip link

```html
<a class="skip" href="#main">Skip to main content</a>
…
<main id="main" tabindex="-1">
<style>.skip{position:absolute;left:1rem;top:-6rem}.skip:focus{top:1rem}</style>
```

It must become visible on focus and move focus, not only the scroll position. `tabindex="-1"` on the target makes that reliable.

## Page change in a single-page app

The browser does nothing on a client-side route change, so do it yourself: update `document.title`, move focus to the new `<h1 tabindex="-1">`, reset the scroll position, and restore it on Back. Announce slow loads in a status region.

## Visually hidden text

```css
.visually-hidden:not(:focus):not(:active){clip-path:inset(50%);height:1px;width:1px;overflow:hidden;position:absolute;white-space:nowrap}
```

Use it for text only screen reader users need. If everyone would benefit, show it.
