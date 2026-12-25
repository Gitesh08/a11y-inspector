# Practical checklist

A working list for design, content and code. It is ordered by who usually owns the task. Topics overlap with [The A11y Project checklist](https://www.a11yproject.com/checklist/), which is a good second opinion and explains each item. The wording here is our own. WCAG numbers are for level A and AA unless marked.

## Before you design

- [ ] Real people with disabilities are part of research.
- [ ] Target agreed: WCAG 2.2 AA unless the law or a contract says more.
- [ ] A design system with accessible components is the starting point.

## Design

- [ ] Text contrast 4.5:1, large text 3:1 (1.4.3). Controls, icons and focus 3:1 (1.4.11).
- [ ] Meaning never by colour alone (1.4.1).
- [ ] Links in text are underlined.
- [ ] Hover, focus, pressed, selected, error, disabled and loading states are all drawn.
- [ ] Focus style is thick and visible on every background (2.4.7).
- [ ] Targets are 44px where possible, never under 24px without spacing (2.5.8).
- [ ] Layout is drawn at 320px and with 200% text (1.4.4, 1.4.10).
- [ ] Every drag, swipe and hover has a click or tap alternative (2.5.1, 2.5.7).
- [ ] Reading and focus order is annotated where it is not obvious.
- [ ] Navigation, names and help stay in the same place (3.2.3, 3.2.4, 3.2.6).
- [ ] Motion has a reduced version.

## Content

- [ ] One h1 that names the page, then headings in order (1.3.1, 2.4.6).
- [ ] Page titles are unique, specific part first (2.4.2).
- [ ] Links and buttons say what they do (2.4.4).
- [ ] Alt text gives the purpose. Decoration has alt="" (1.1.1).
- [ ] Charts and complex images have a text version.
- [ ] No text inside images (1.4.5).
- [ ] Plain words, short sentences, abbreviations explained.
- [ ] Captions and transcripts (1.2.1 to 1.2.5).
- [ ] Errors say what happened and how to fix it (3.3.1, 3.3.3).
- [ ] Words in another language are marked (3.1.2).
- [ ] Emoji are few, and never the only way to say something.

## Code

- [ ] `lang` on `<html>` (3.1.1). Zoom is not blocked (1.4.4).
- [ ] Landmarks: header, nav, main, footer. One main. Skip link (2.4.1).
- [ ] Native elements before ARIA. Every ARIA role has its keyboard behaviour (4.1.2).
- [ ] Lists are lists, tables have headers and captions, quotes are quotes (1.3.1).
- [ ] Everything works by keyboard, with no traps (2.1.1, 2.1.2).
- [ ] Closed menus and dialogs are out of the tab order. Focus is managed (2.4.3).
- [ ] No positive tabindex. No autofocus without a reason.
- [ ] Labels tied to fields, groups in fieldsets, errors tied with aria-describedby (1.3.1, 3.3.2).
- [ ] autocomplete tokens on personal fields (1.3.5).
- [ ] Icons are hidden from assistive tech, and icon buttons have names.
- [ ] Status messages use live regions (4.1.3).
- [ ] `prefers-reduced-motion`, `prefers-color-scheme` and forced colours are handled.
- [ ] No fixed heights on text containers (1.4.12).
- [ ] `::selection`, placeholder and visited colours pass contrast.
- [ ] No autoplay with sound. Moving content can be paused (1.4.2, 2.2.2).
- [ ] Time limits can be extended (2.2.1).

## Before release

- [ ] `audit.mjs` on key templates, with no failures.
- [ ] Keyboard, zoom and screen reader passes from [manual-testing.md](manual-testing.md).
- [ ] Automated check runs in CI, so fixed problems stay fixed.
- [ ] Accessibility statement with known gaps and a way to report problems.
- [ ] Someone owns the backlog.
