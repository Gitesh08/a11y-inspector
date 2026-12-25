# A11y Inspector

A Claude plugin that checks a website for accessibility problems, fixes them in your code, and proves the fix.

You ask in plain words. It opens the site in a real browser, tests it against WCAG 2.2, explains who each problem affects, changes the source, and audits again to show what is gone.

![Top of an audit report: 18 WCAG failures, 15 of 55 criteria failing, 11 items to review by hand, then a list of failures with who is affected and how to fix each one.](docs/report.png)

## Install

**Claude Code**

```sh
claude plugin marketplace add YOUR-GITHUB-USERNAME/a11y-inspector
claude plugin install a11y-inspector@a11y-inspector
```

**Claude app:** download `a11y-inspector.skill` from the [latest release](https://github.com/YOUR-GITHUB-USERNAME/a11y-inspector/releases/latest) and add it as a skill.

**Other coding agents that read skills:** copy the `skills/a11y-inspector` folder to where your agent keeps skills.

You need Node 18 or newer. On first use the skill downloads axe-core and Playwright to a cache folder, and Chromium if you have no Chrome or Edge. Nothing is added to your project.

## Use

Just ask:

- "Check https://example.com for accessibility and give me the report."
- "Audit this project, fix what you can, and show me before and after."
- "Is #8A8D91 on white readable? Give me the closest colour that passes."
- "Which of our chart colours look the same to someone who is colour blind?"
- "Build an accessible date picker for this form."
- "What do I still need to test by hand before launch?"

## What it checks

It runs [axe-core](https://github.com/dequelabs/axe-core), then adds its own checks for things a rule engine cannot see:

| Area | Checks |
| --- | --- |
| Keyboard | Focus you can see (compares pictures with and without focus), focus order map, traps, focus on hidden or covered elements, controls only a mouse can use |
| Colour | Text, placeholder, hover and field-edge contrast, dark mode, nearest passing colour, colours that merge for each type of colour vision |
| Vision simulations | Protanopia, deuteranopia, tritanopia, no colour, blur and low contrast |
| Zoom and layout | Reflow at 320px, wider text spacing, blocked zoom, target size |
| Content | Alt text quality, vague links, text marked as the wrong language, tiny or justified text |
| Forms | Labels, autocomplete, blocked password managers, CAPTCHAs |
| Motion | Autoplay, endless animation, reduced-motion support |
| Whole site | Repeated titles, navigation that changes order |

It also reads source files (HTML, JSX, Vue, Svelte, Astro, PHP, CSS and more) to point to file and line.

## What is inside

| Guide | For |
| --- | --- |
| [WCAG 2.2 in plain words](skills/a11y-inspector/references/wcag22.md) | All 86 criteria, each with a hand test |
| [Practical checklist](skills/a11y-inspector/references/checklist.md) | Design, content and code |
| [Inclusive component patterns](skills/a11y-inspector/references/components.md) | 24 patterns, with code samples that are audited in the tests |
| [Colour and impairments](skills/a11y-inspector/references/color-and-impairments.md) | How choices affect people, and building a palette |
| [Testing by hand](skills/a11y-inspector/references/manual-testing.md) | Keyboard, zoom, forms and screen readers |
| [Fix recipes](skills/a11y-inspector/references/fixes.md) | A fix for each kind of finding |
| [Standards and law](skills/a11y-inspector/references/standards-and-law.md) | EU, US, UK and India. Not legal advice |
| [Reporting](skills/a11y-inspector/references/reporting.md) | Priorities, wording, statements and VPATs |

## Use the scripts without Claude

```sh
cd skills/a11y-inspector/scripts
node setup.mjs
node audit.mjs https://example.com --crawl --max 10
node scan-source.mjs ../../../src
node contrast.mjs pair "#777" "#fff"
node compare.mjs a11y-before a11y-after
```

To stop fixed problems coming back, copy [`assets/github-action.yml`](skills/a11y-inspector/assets/github-action.yml) into your site's repository.

## What it cannot do

**It cannot tell you a site is compliant.** At level AA its automated checks look at 30 of the 55 criteria, and only at part of each. The report lists the hand test for every one. Screen reader testing and testing with disabled people are still needed.

It never clicks, types or submits, so states behind a click (open dialogs, error messages, later steps in a checkout) are not audited unless you give it a page that shows them. It does not test native apps or PDFs. Some sites block automated browsers, and it says so when that happens.

## Privacy

Audits run on your computer. This plugin has no server and collects nothing. The report and pictures stay in the folder you choose. If you audit pages behind a sign-in, treat the report as private.

## Contribute

False alarms and missed problems are the most useful reports. See [CONTRIBUTING.md](CONTRIBUTING.md). Run `npm run setup` once, then `npm test`.

## Credits

Built on [axe-core](https://github.com/dequelabs/axe-core) (MPL-2.0) and [Playwright](https://playwright.dev) (Apache-2.0), both downloaded at setup and not included here. Colour vision simulation follows Machado, Oliveira and Fernandes (2009). Colour difference is CIEDE2000.

Learn more from [W3C WAI](https://www.w3.org/WAI/), [The A11y Project](https://www.a11yproject.com) and Heydon Pickering's [Inclusive Components](https://inclusive-components.design). This project is independent and not endorsed by any of them. The guides are written in our own words.

[MIT licence](LICENSE)
