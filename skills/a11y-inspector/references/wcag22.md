# WCAG 2.2 in plain words

All 86 success criteria: 55 at A and AA (the usual target) and 31 at AAA (use where they help; W3C does not recommend AAA as a policy for whole sites). This is a plain-language aid, not the standard. When a decision is close, follow the W3C link.

4.1.1 Parsing was removed in WCAG 2.2, so do not report it against 2.2.

Generated from `data/wcag22.json` by `tools/build-wcag-md.mjs`. To jump to one criterion, search for its number.

## 1. Perceivable: levels A and AA

### 1.1.1 Non-text Content (A)

Every image, icon, chart and control has a text alternative that does the same job; decoration is hidden from assistive tech.

- **Check by hand:** Read each alt out of context: does it carry the image's purpose here? Linked images describe the destination. Charts need a summary plus the data. Decorative images use alt="".
- **Matters most for:** blind, low-vision, deaf
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)

### 1.2.1 Audio-only and Video-only (Prerecorded) (A)

Recorded audio has a transcript; silent video has a text or audio equivalent.

- **Check by hand:** Find each podcast, clip and silent video. Check a complete, linked equivalent sits next to it.
- **Matters most for:** blind, deaf
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html)

### 1.2.2 Captions (Prerecorded) (A)

Recorded video with sound has accurate, synchronised captions.

- **Check by hand:** Play with sound off. Check speakers, key sounds, timing and punctuation. Unedited auto-captions rarely qualify.
- **Matters most for:** deaf, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html)

### 1.2.3 Audio Description or Media Alternative (Prerecorded) (A)

Important visual information in video is also spoken or written out.

- **Check by hand:** Listen without watching. Anything you miss needs audio description or a full text alternative.
- **Matters most for:** blind, low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-or-media-alternative-prerecorded.html)

### 1.2.4 Captions (Live) (AA)

Live video with sound has live captions.

- **Check by hand:** Join a live stream or ask how captions are supplied. Record as not applicable if there is no live media.
- **Matters most for:** deaf
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html)

### 1.2.5 Audio Description (Prerecorded) (AA)

Recorded video has audio description where the soundtrack alone is not enough.

- **Check by hand:** As 1.2.3, but a transcript no longer counts at AA: there must be described audio, or nothing visual that needs describing.
- **Matters most for:** blind, low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html)

### 1.3.1 Info and Relationships (A)

Structure you can see (headings, lists, tables, groups, labels) is also in the code.

- **Check by hand:** List the headings: do they outline the page? Are related radios in a fieldset with a legend? Do data tables have real header cells? Is anything a heading in looks only?
- **Matters most for:** blind, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html)

### 1.3.2 Meaningful Sequence (A)

The order in the code makes sense when read straight through.

- **Check by hand:** Turn off CSS or read with a screen reader. Watch for flex/grid order, row-reverse and absolutely placed text.
- **Matters most for:** blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html)

### 1.3.3 Sensory Characteristics (A)

Instructions do not rely only on shape, size, position, colour or sound.

- **Check by hand:** Search for copy such as "the green button", "on the right" or "the round icon" and check a name is given too.
- **Matters most for:** blind, low-vision, cvd
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/sensory-characteristics.html)

### 1.3.4 Orientation (AA)

The page works in portrait and landscape.

- **Check by hand:** Rotate a phone. Nothing should be locked or ask the person to turn the device unless it is essential.
- **Matters most for:** motor, low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/orientation.html)

### 1.3.5 Identify Input Purpose (AA)

Fields about the person use the standard autocomplete tokens.

- **Check by hand:** Check name, email, phone, address, birthday and card fields for the right autocomplete value.
- **Matters most for:** cognitive, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html)

### 1.4.1 Use of Color (A)

Colour is never the only sign of meaning, state or a link.

- **Check by hand:** View the greyscale screenshot. Can you still find errors, required fields, the selected tab, chart series and links in text?
- **Matters most for:** cvd, low-vision, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

### 1.4.2 Audio Control (A)

Sound that plays by itself for over 3 seconds can be paused or turned down.

- **Check by hand:** Load each page with sound on. Look for a pause or mute control near the top.
- **Matters most for:** blind, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html)

### 1.4.3 Contrast (Minimum) (AA)

Text reaches 4.5:1 against its background, or 3:1 when large (24px, or 18.66px bold).

- **Check by hand:** Check text over photos and gradients at its worst spot, plus hover, focus, error, visited and dark-mode states. Disabled controls and logos are exempt.
- **Matters most for:** low-vision, cvd
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

### 1.4.4 Resize Text (AA)

Text can grow to 200% with nothing lost.

- **Check by hand:** Zoom to 200%. Look for clipped, overlapping or missing text and controls.
- **Matters most for:** low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)

### 1.4.5 Images of Text (AA)

Real text is used in place of pictures of words, logos aside.

- **Check by hand:** Try to select the text in banners, quotes and buttons. If you cannot, it may be an image.
- **Matters most for:** low-vision, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/images-of-text.html)

### 1.4.10 Reflow (AA)

At 320 CSS px wide (400% zoom on a 1280px window) people scroll one way only.

- **Check by hand:** Zoom to 400% on desktop. Check menus, dialogs, sticky bars and forms. Maps, data tables, code and diagrams may scroll inside their own area.
- **Matters most for:** low-vision, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

### 1.4.11 Non-text Contrast (AA)

Control edges, icons, states and the meaningful parts of graphics reach 3:1.

- **Check by hand:** Check field borders, checkbox ticks, toggle on/off states, icon buttons, focus rings and chart lines against what is next to them.
- **Matters most for:** low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

### 1.4.12 Text Spacing (AA)

Wider line, letter, word and paragraph spacing does not break the page.

- **Check by hand:** Apply line height 1.5, letter 0.12em, word 0.16em and paragraph spacing 2em. Nothing should be cut off or overlap.
- **Matters most for:** low-vision, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)

### 1.4.13 Content on Hover or Focus (AA)

Pop-ups on hover or focus can be dismissed, hovered over and stay until no longer wanted.

- **Check by hand:** For each tooltip and hover menu: press Escape to close it, move the pointer onto it, and wait to see that it does not vanish.
- **Matters most for:** low-vision, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)

## 2. Operable: levels A and AA

### 2.1.1 Keyboard (A)

Everything works with a keyboard alone.

- **Check by hand:** Unplug the mouse. Finish the main tasks with Tab, Shift+Tab, Enter, Space, arrows and Escape. Try menus, sliders, date pickers, uploads and hover-only features.
- **Matters most for:** motor, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)

### 2.1.2 No Keyboard Trap (A)

Focus can always leave a component using the keyboard.

- **Check by hand:** Tab into and out of embeds, editors, players and dialogs. A modal may loop focus, but Escape or a close button must release it.
- **Matters most for:** motor, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html)

### 2.1.4 Character Key Shortcuts (A)

Single-letter shortcuts can be turned off, remapped or only work on focus.

- **Check by hand:** Press letters outside any field. If something happens, look for a setting to change it.
- **Matters most for:** speech, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html)

### 2.2.1 Timing Adjustable (A)

Time limits can be turned off, adjusted or extended.

- **Check by hand:** Ask about session length and holds. Is there a warning with at least 20 seconds to extend it with one simple action?
- **Matters most for:** cognitive, motor, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)

### 2.2.2 Pause, Stop, Hide (A)

Moving, blinking or updating content that starts by itself can be paused.

- **Check by hand:** Look for carousels, tickers, background video and live feeds that run over 5 seconds. Find and use the pause control by keyboard.
- **Matters most for:** cognitive, vestibular
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

### 2.3.1 Three Flashes or Below Threshold (A)

Nothing flashes more than three times a second.

- **Check by hand:** Watch video, ads and animation. Test anything doubtful with a photosensitive analysis tool.
- **Matters most for:** seizure
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)

### 2.4.1 Bypass Blocks (A)

There is a way past repeated blocks such as the header.

- **Check by hand:** Press Tab once on a fresh page. Use the skip link and press Tab again: focus should now be inside the main content.
- **Matters most for:** motor, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html)

### 2.4.2 Page Titled (A)

Each page has a title that says what it is.

- **Check by hand:** Compare titles across tabs. They should be unique, with the specific part first, and update on in-app navigation and form errors.
- **Matters most for:** blind, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html)

### 2.4.3 Focus Order (A)

Focus moves in an order that keeps the meaning.

- **Check by hand:** Follow the numbered focus map. Open a dialog: focus goes in, and returns to the trigger when it closes. New content is reached next, not at the page end.
- **Matters most for:** motor, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)

### 2.4.4 Link Purpose (In Context) (A)

Each link's purpose is clear from its text or its sentence.

- **Check by hand:** List the links on their own. Fix "click here", "read more" and bare URLs, or add the subject to the name.
- **Matters most for:** blind, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html)

### 2.4.5 Multiple Ways (AA)

There is more than one way to find a page, steps in a process aside.

- **Check by hand:** Look for two of: navigation, search, site map, related links or an index.
- **Matters most for:** cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/multiple-ways.html)

### 2.4.6 Headings and Labels (AA)

Headings and labels describe their topic or purpose.

- **Check by hand:** Read headings and labels on their own. Would you know what each one is for?
- **Matters most for:** blind, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html)

### 2.4.7 Focus Visible (AA)

You can always see which element has keyboard focus.

- **Check by hand:** Tab through every state, including on dark sections, over images, and on cards and custom checkboxes.
- **Matters most for:** motor, low-vision, cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)

### 2.4.11 Focus Not Obscured (Minimum) (AA, new in 2.2)

The focused element is not completely hidden by sticky bars, banners or chat widgets.

- **Check by hand:** Tab forwards and backwards with cookie banners and sticky headers showing, at desktop and phone widths.
- **Matters most for:** motor, low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)

### 2.5.1 Pointer Gestures (A)

Swipes, pinches and path gestures have a single-tap alternative.

- **Check by hand:** For each carousel, map and slider, find plain buttons that do the same thing.
- **Matters most for:** motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html)

### 2.5.2 Pointer Cancellation (A)

Actions fire on release, so a slip can be undone.

- **Check by hand:** Press on a control, slide off it and let go. Nothing should happen.
- **Matters most for:** motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html)

### 2.5.3 Label in Name (A)

The accessible name contains the visible label.

- **Check by hand:** Say the words you see: "click Search". If aria-label uses other words, voice control cannot find it.
- **Matters most for:** speech
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)

### 2.5.4 Motion Actuation (A)

Features triggered by shaking or tilting also have ordinary controls and can be turned off.

- **Check by hand:** Ask whether the device motion API is used. Usually not applicable on websites.
- **Matters most for:** motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html)

### 2.5.7 Dragging Movements (AA, new in 2.2)

Anything done by dragging can also be done with single taps or clicks.

- **Check by hand:** Check sortable lists, sliders, boards, maps and file drops for move buttons, inputs or a picker.
- **Matters most for:** motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

### 2.5.8 Target Size (Minimum) (AA, new in 2.2)

Targets are at least 24 by 24 CSS px, or have enough space around them.

- **Check by hand:** Check icon rows, pagination, tags, close buttons and footer links on a phone. Links inside sentences are exempt.
- **Matters most for:** motor, low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

## 3. Understandable: levels A and AA

### 3.1.1 Language of Page (A)

The page declares its main language correctly.

- **Check by hand:** Check the lang value matches what is written, including on translated pages.
- **Matters most for:** blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html)

### 3.1.2 Language of Parts (AA)

Passages in another language are marked.

- **Check by hand:** Look for quotes, language switchers and mixed-script text. Names and common loan words are exempt.
- **Matters most for:** blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html)

### 3.2.1 On Focus (A)

Focusing something does not trigger a surprise.

- **Check by hand:** Tab through the page. Nothing should submit, navigate or open a window because focus arrived.
- **Matters most for:** blind, cognitive, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html)

### 3.2.2 On Input (A)

Changing a value does not trigger a surprise without warning.

- **Check by hand:** Change each select, radio and checkbox with the keyboard. The page should not jump away.
- **Matters most for:** blind, cognitive, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)

### 3.2.3 Consistent Navigation (AA)

Repeated navigation keeps the same order on every page.

- **Check by hand:** Compare the header and footer on several templates, including checkout, blog and account pages.
- **Matters most for:** cognitive, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html)

### 3.2.4 Consistent Identification (AA)

The same function has the same name and icon everywhere.

- **Check by hand:** Compare search, cart, download and close across pages.
- **Matters most for:** cognitive, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html)

### 3.2.6 Consistent Help (A, new in 2.2)

Help such as contact details or chat stays in the same relative place.

- **Check by hand:** On pages that offer help, check it appears in the same order. This does not require you to add help.
- **Matters most for:** cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html)

### 3.3.1 Error Identification (A)

Errors are described in text and point to the field.

- **Check by hand:** Submit forms empty and with bad values. Is each error in words, next to its field and announced?
- **Matters most for:** blind, cognitive, cvd
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)

### 3.3.2 Labels or Instructions (A)

Fields have visible labels and any rules are given up front.

- **Check by hand:** Fill in a field: is the label still visible? Are formats, required fields and limits stated before submission?
- **Matters most for:** cognitive, blind
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)

### 3.3.3 Error Suggestion (AA)

Error messages say how to fix the problem.

- **Check by hand:** Check messages go past "invalid": "Enter a date after today, such as 27 3 2027".
- **Matters most for:** cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)

### 3.3.4 Error Prevention (Legal, Financial, Data) (AA)

Legal, money and data-changing submissions can be reversed, checked or confirmed.

- **Check by hand:** Walk through payment, contracts and account deletion up to the last step. Look for a review page, undo or confirmation.
- **Matters most for:** cognitive, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)

### 3.3.7 Redundant Entry (A, new in 2.2)

People are not asked for the same information twice in one process.

- **Check by hand:** Go through checkout or sign-up. Earlier answers should be filled in or selectable, such as "billing same as delivery".
- **Matters most for:** cognitive, motor
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)

### 3.3.8 Accessible Authentication (Minimum) (AA, new in 2.2)

Signing in does not depend on memory or puzzles without help.

- **Check by hand:** Check paste and password managers work, codes can be pasted, and any puzzle CAPTCHA has another route.
- **Matters most for:** cognitive
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)

## 4. Robust: levels A and AA

### 4.1.2 Name, Role, Value (A)

Custom controls expose their name, role and state.

- **Check by hand:** Use a screen reader on each custom widget: does it say what it is, what it is called, and when it changes?
- **Matters most for:** blind, speech
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)

### 4.1.3 Status Messages (AA)

Updates are announced without moving focus.

- **Check by hand:** Trigger search results, add to cart, saving, loading and form success. Each should be spoken once.
- **Matters most for:** blind, low-vision
- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

## Level AAA in brief

| Criterion | What it asks | Check |
| --- | --- | --- |
| 1.2.6 Sign Language (Prerecorded) | Recorded speech has a sign language version. | Check for an interpreted version. |
| 1.2.7 Extended Audio Description (Prerecorded) | Video pauses to fit longer descriptions where needed. | Check scenes with no gap for description. |
| 1.2.8 Media Alternative (Prerecorded) | Recorded video has a full text alternative. | Check that a complete transcript covers sound and visuals. |
| 1.2.9 Audio-only (Live) | Live audio has a live text version. | Check live radio or calls for captions. |
| 1.3.6 Identify Purpose | The purpose of controls, icons and regions is available in code. | Check landmarks and consistent, machine-readable icon meaning. |
| 1.4.6 Contrast (Enhanced) | Text reaches 7:1, or 4.5:1 when large. | Run the audit with --level AAA. |
| 1.4.7 Low or No Background Audio | Speech is not drowned by background sound. | Listen for music under speech. |
| 1.4.8 Visual Presentation | Text blocks can be narrow, unjustified, well spaced and recoloured. | Check for a measure under 80 characters, no justified text and 1.5 line spacing. |
| 1.4.9 Images of Text (No Exception) | Images of text are decoration or essential only. | Check that every meaningful word is real text. |
| 2.1.3 Keyboard (No Exception) | Every function works by keyboard with no exceptions. | Include drawing and path-based features. |
| 2.2.3 No Timing | There are no time limits. | Ask about every limit. |
| 2.2.4 Interruptions | Interruptions can be postponed or switched off. | Look for alerts, chat prompts and pop-ups. |
| 2.2.5 Re-authenticating | No data is lost when a session ends and the person signs back in. | Let a session expire halfway through a form. |
| 2.2.6 Timeouts | People are told how long before inactivity loses their data. | Look for a stated time limit at the start. |
| 2.3.2 Three Flashes | Nothing flashes more than three times a second at any size. | Check every animation. |
| 2.3.3 Animation from Interactions | Motion triggered by interaction can be turned off. | Turn on reduced motion and scroll, open and navigate. |
| 2.4.8 Location | People can tell where they are in the site. | Look for breadcrumbs or a marked current page. |
| 2.4.9 Link Purpose (Link Only) | Links make sense from their text alone. | List links out of context. |
| 2.4.10 Section Headings | Content is divided up with headings. | Check long pages for regular, useful headings. |
| 2.4.12 Focus Not Obscured (Enhanced) | No part of the focused element is hidden. | Tab with every sticky element showing. |
| 2.4.13 Focus Appearance | The focus indicator is large and changes by at least 3:1. | Aim for at least a 2px solid outline around the control. |
| 2.5.5 Target Size (Enhanced) | Targets are at least 44 by 44 CSS px. | Measure controls on a phone. |
| 2.5.6 Concurrent Input Mechanisms | People can switch between touch, mouse, keyboard and others. | Use a touch laptop both ways. |
| 3.1.3 Unusual Words | Jargon and idioms are explained. | Look for a glossary or inline definitions. |
| 3.1.4 Abbreviations | Abbreviations are expanded. | Check first use. |
| 3.1.5 Reading Level | Text suits a lower secondary reading level, or has a simpler version. | Run a readability check on key pages. |
| 3.1.6 Pronunciation | Pronunciation is given where meaning depends on it. | Mostly relevant to names and some languages. |
| 3.2.5 Change on Request | Big changes happen only when asked for. | Check for automatic redirects and new windows. |
| 3.3.5 Help | Context-sensitive help is available. | Check complex fields for hints. |
| 3.3.6 Error Prevention (All) | Any submission can be reversed, checked or confirmed. | As 3.3.4, for every form. |
| 3.3.9 Accessible Authentication (Enhanced) | Signing in never uses object or picture recognition. | As 3.3.8, with no image puzzles. |
