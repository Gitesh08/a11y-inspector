# Colour, vision and other impairments

How design choices affect people with different impairments, and what to do about it. Use it to explain a finding, plan a palette or review a design.

**Contents:** [Contrast in one minute](#contrast-in-one-minute) · [Colour vision deficiency](#colour-vision-deficiency) · [Low vision](#low-vision) · [Blindness](#blindness) · [Hearing](#deaf-and-hard-of-hearing) · [Movement](#motor-and-dexterity) · [Cognition](#cognitive-learning-and-attention) · [Motion and light](#vestibular-photosensitive-and-migraine) · [Building a palette](#building-a-palette) · [Temporary and situational](#temporary-and-situational)

People vary, often have more than one impairment, and know their own needs best. Treat this as a prompt for testing with people, not a replacement for it.

## Contrast in one minute

Contrast ratio compares how light two colours are, from 1:1 (same) to 21:1 (black on white). It ignores hue, which is why red on green can look vivid and still fail.

| What | Minimum | Criterion |
| --- | --- | --- |
| Normal text | 4.5:1 | 1.4.3 AA |
| Large text: 24px and up, or 18.66px and up in bold | 3:1 | 1.4.3 AA |
| Control edges, icons, states, focus rings, chart shapes | 3:1 | 1.4.11 AA |
| Normal and large text, enhanced | 7:1 and 4.5:1 | 1.4.6 AAA |

- Never round up. 4.49:1 fails.
- Logos, disabled controls and pure decoration are exempt. Disabled text people still need to read deserves contrast anyway.
- Translucent text is measured after blending with what is behind it. Text over a photo is measured at its worst spot, so add a solid or strong overlay.
- Check hover, focus, selected, error, placeholder, visited and dark-mode states. Most missed failures live there.
- WCAG 2 contrast is a floor, not a promise of comfort. Thin fonts and light-on-dark text often need more. Other models, such as APCA, are used for design work but do not count towards WCAG 2 conformance.

## Colour vision deficiency

Around 1 in 12 men and 1 in 200 women of Northern European descent have an inherited form. Rates are lower in many other populations. It can also come later in life from eye disease, diabetes or some medicines.

| Type | What happens | Pairs that merge |
| --- | --- | --- |
| Deuteranomaly, deuteranopia (green cones, the most common) | Greens shift towards red, or are missing | Red and green, green and brown, blue and purple, pink and grey |
| Protanomaly, protanopia (red cones) | Reds shift, and look darker | Red and black, red and brown, green and orange, blue and purple |
| Tritanomaly, tritanopia (blue cones, rare, equal in men and women) | Blues shift towards green | Blue and green, yellow and pink, purple and dark red |
| Achromatopsia (very rare) | Little or no colour, usually with low acuity and light sensitivity | Any two colours of similar lightness |

**Common failures:** red and green status dots, required fields marked only in red, links that differ only by colour, charts with a colour key, error borders with no text, red text on a black background.

**What to do**

1. Give every colour signal a partner: text, icon, shape, pattern, position or underline.
2. Make colours that carry meaning differ in lightness too. Then they survive greyscale.
3. Blue and orange is a safer pair than red and green.
4. Name colours in words where people choose them: "Navy", not only a swatch.
5. Run `contrast.mjs palette` and read the greyscale and deuteranopia pictures from the audit.

Good contrast does not fix this. Dark red and dark green can both pass on white and still look the same as each other.

## Low vision

A wide range: blurred vision, loss in the centre (macular degeneration) or at the edges (glaucoma, retinitis pigmentosa), patches (diabetic retinopathy), cloudy and glare-prone sight (cataract), and reduced contrast sensitivity, which is common with age.

| Need | Design response |
| --- | --- |
| Larger text | Works at 200% text and 400% zoom without sideways scrolling. Sizes in rem |
| Stronger contrast | Pass AA everywhere, aim for 7:1 in long text, support `prefers-contrast: more` and forced colours |
| Less glare | Offer a dark theme, avoid large areas of pure white, do not force either |
| A small visible area when magnified | Keep labels, fields, errors and help close together. Do not put a message far from its cause |
| Own colours and spacing | No text inside images, no fixed heights, text spacing can change |
| Finding focus | Thick focus ring, 3:1, not hidden under sticky bars |

Full justification, long capitals, light grey text and thin fonts hurt the most.

## Blindness

Screen reader and braille users move by headings, landmarks, links and form fields. They need real structure, names on every control, text for images, a sensible reading order, announcements when things change, and focus that goes where the action is. Colour matters only when copy depends on it: "press the green button".

## Deaf and hard of hearing

Captions with speakers and sounds, transcripts, no audio-only alerts, and a way to get help that is not a phone call. For many people who sign, a written language is a second language, so plain text helps.

## Motor and dexterity

Includes tremor, limited reach or strength, paralysis, missing limbs, arthritis and repetitive strain. People may use a keyboard, a switch, voice, eye tracking, a mouth stick or one thumb.

- Everything works by keyboard, with short tab paths and skip links.
- Targets of 44px with space between, destructive actions kept apart.
- No timing pressure, no path gestures or drags without a button.
- Visible labels that match accessible names, so voice control works.
- Undo for mistakes.

## Cognitive, learning and attention

Includes dyslexia, ADHD, autism, dyscalculia, memory loss, brain injury and dementia. This is the largest group and the least covered by automated tests.

- Plain words, short sentences, one idea per paragraph, headings that say something.
- Left-aligned text (right-aligned for right-to-left scripts), lines under about 80 characters, line height around 1.5. No long italics or capitals.
- Consistent layout and names. One main action per screen.
- Show progress, save work, let people check and go back.
- No memory tests at sign-in. No surprise pop-ups, countdowns or moving things beside text.
- Colour: calm, limited palettes suit many people. Some people with dyslexia prefer an off-white background, though the evidence for one best colour is weak, so let people choose.

## Vestibular, photosensitive and migraine

- **Vestibular:** parallax, zooming, sliding full-screen panels and scroll hijacking can cause dizziness and nausea for hours. Honour `prefers-reduced-motion` by replacing movement with a fade or nothing.
- **Photosensitive epilepsy:** nothing may flash more than three times a second. Saturated red flashes are the most dangerous. Do not judge this by eye: use a photosensitive epilepsy analysis tool.
- **Migraine and light sensitivity:** strong stripes, tight repeating patterns, flicker and bright white pages can trigger an attack. Offer a dark theme and a way to stop motion.

## Building a palette

1. Choose the neutral text and background pairs first. Aim for 7:1 for body text.
2. Build each hue as a scale by lightness. Record which steps pass 4.5:1 and 3:1 on each background.
3. Name tokens by job: `text`, `text-muted`, `border-control`, `focus`, `danger-text`, `danger-fill`. Fix a failure in the token and it is fixed everywhere.
4. Use one border colour for decoration and a stronger one, 3:1 or more, for controls.
5. Check status colours against each other as well as against the background: `contrast.mjs palette "#…" "#…"`.
6. Repeat for the dark theme. Do not invert: mid tones usually need new values.
7. When a brand colour fails as text, keep it for large shapes and use a darker shade of the same hue for text. `contrast.mjs pair` gives the nearest one.

## Temporary and situational

A broken arm, a baby in one arm, bright sun, a noisy train, a cracked screen, tiredness, a second language. The same fixes help all of these, which is often the quickest way to explain their value to a team.
