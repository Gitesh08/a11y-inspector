# Testing by hand

Software reports on roughly half the A and AA criteria, and only on part of each. This routine covers the rest. Allow about an hour for the first page and less for later ones.

An agent can do sections 1 to 4 and 6 with a browser tool. Sections 5 and 7 need a person. Say so in the report and do not mark them as done.

**Contents:** [1 Look](#1-look-5-minutes) · [2 Keyboard](#2-keyboard-15-minutes) · [3 Zoom and spacing](#3-zoom-and-spacing-5-minutes) · [4 Forms](#4-forms-10-minutes) · [5 Screen reader](#5-screen-reader-20-minutes) · [6 Motion, media and time](#6-motion-media-and-time-5-minutes) · [7 People](#7-test-with-people) · [Choosing pages](#choosing-pages)

## 1. Look (5 minutes)

- [ ] Read only the headings. Do they outline the page?
- [ ] Look at the greyscale picture. Can you still find links, errors, selected items and chart series?
- [ ] Look at the blurred picture. Can you find the main action?
- [ ] Read the page aloud. Any jargon, long sentences or "click here"?
- [ ] Search the copy for "green", "red", "left", "right", "above", "below", "round".
- [ ] Read every alt text in place of its image. Does the page still make sense?

## 2. Keyboard (15 minutes)

Put the mouse away. On a Mac, turn on Keyboard navigation in System Settings > Keyboard, and in Safari turn on "Press Tab to highlight each item".

- [ ] First Tab shows a skip link. Use it, then Tab again: you are inside the main content.
- [ ] Focus is always visible, on every background.
- [ ] Order follows reading order. Nothing invisible takes focus.
- [ ] Every action you can do with a mouse works: menus, filters, sliders, uploads, video, maps, drag and drop, hover-only buttons.
- [ ] Enter works on links, Enter and Space on buttons, arrows inside tabs, menus and radio groups.
- [ ] Open each dialog: focus goes in, stays in, Escape closes, focus returns to the opener.
- [ ] Open each menu: Escape closes and focus is not lost.
- [ ] Delete something: focus lands somewhere sensible.
- [ ] Sticky headers, cookie banners and chat bubbles never cover the focused item. Check Shift+Tab too.

## 3. Zoom and spacing (5 minutes)

- [ ] Browser zoom 200%: nothing lost or overlapping.
- [ ] Zoom 400% on a 1280px window: one column, no sideways scrolling, sticky parts do not fill the screen.
- [ ] Phone: portrait and landscape both work.
- [ ] Larger text size in the phone or browser settings is respected.
- [ ] Windows contrast theme, or forced colours in DevTools: buttons, fields, icons, focus and selected states can all be seen.

## 4. Forms (10 minutes)

Use a test environment. Do not submit real forms on someone else's live site.

- [ ] Every field has a visible label that stays while typing.
- [ ] Rules, formats and required fields are stated first.
- [ ] Submit empty: errors are in text, beside the field, summarised at the top, and focus moves to help.
- [ ] Error text says how to fix it. What was typed is still there.
- [ ] Autofill offers name, email, address and card. Password managers and pasting work.
- [ ] No field changes the page when you move through it or pick an option.
- [ ] Money, legal and delete steps can be checked, undone or confirmed.
- [ ] No repeated questions in one process. Sign-in works without a puzzle or memory test.
- [ ] If there is a time limit, a warning gives a simple way to extend it.

## 5. Screen reader (20 minutes)

Test at least one pair, ideally NVDA with Firefox or Chrome and VoiceOver with Safari on iPhone.

| | Start and stop | Read on | Headings | Other lists | Activate |
| --- | --- | --- | --- | --- | --- |
| NVDA (Windows, free) | Ctrl+Alt+N, Insert+Q | Down arrow, Insert+Down for all | H, or 1 to 6 | Insert+F7 | Enter or Space |
| JAWS (Windows) | Insert+F4 to quit | Down arrow, Insert+Down for all | H, or Insert+F6 | Insert+F7 links, Insert+F5 fields | Enter or Space |
| VoiceOver (Mac) | Cmd+F5 | Ctrl+Option+Right, Ctrl+Option+A for all | Ctrl+Option+Cmd+H | Ctrl+Option+U | Ctrl+Option+Space |
| VoiceOver (iPhone) | Settings, or triple-press the side button if set | Swipe right | Turn the rotor to Headings, swipe down | Rotor | Double tap |
| TalkBack (Android) | Hold both volume keys if set | Swipe right | Swipe up or down to pick Headings, then swipe | Reading controls | Double tap |

- [ ] The page title is announced and is right.
- [ ] Headings and landmarks let you jump to the main parts.
- [ ] Each control says a name, a role and its state. Toggles say when they change.
- [ ] Images are described usefully or skipped.
- [ ] Tables say the row and column header as you move.
- [ ] Fields read their label, hint, required state and error.
- [ ] Status messages are spoken once without moving focus.
- [ ] A dialog says its name when it opens, and the page behind cannot be read.
- [ ] Words in another language are spoken in that language.

Finish one real task with the screen off. That shows more than any list.

## 6. Motion, media and time (5 minutes)

- [ ] Turn on Reduce motion and reload. Parallax, sliding and zooming stop.
- [ ] Anything that moves for over 5 seconds can be paused with the keyboard.
- [ ] Nothing flashes more than three times a second.
- [ ] No sound starts by itself.
- [ ] Video has accurate captions, and description where the picture carries meaning. Audio has a transcript.
- [ ] Tooltips can be hovered, stay open and close with Escape.

## 7. Test with people

Invite people with different disabilities and pay them. Ask them to do real tasks with their own devices. Five sessions will show problems that no audit finds. A technical pass is not the same as a usable product.

## Choosing pages

Testing every page is rarely possible. A fair sample, in the spirit of W3C's [evaluation methodology](https://www.w3.org/WAI/test-evaluate/conformance/wcag-em/), has:

1. The home page, main landing pages, search, contact, help, legal and accessibility pages.
2. One of each template and one of each component state.
3. Every step of the key journeys, such as sign-up, search and checkout, including errors.
4. A few pages picked at random, to check the sample was fair.
