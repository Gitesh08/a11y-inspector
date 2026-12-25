# Where to fix things in common stacks

Read this after the audit, to find the source of a finding.

## From a finding to a file

1. Take the class name, id, visible text or `data-` attribute from the finding's `html` and search the source for it.
2. Run `scan-source.mjs` on the source folder. It gives file and line for the most common causes.
3. Same finding on many pages: look for the layout, the shared component or the design token, not the page.
4. Hashed class names (`css-1x2y3z`, `Button_root__a1b2`) usually keep the component name at the front. If not, search for the text.

## Stacks

| Stack | Look in | Watch for |
| --- | --- | --- |
| React, Next.js | `app/layout`, `components/ui`, `globals.css`, Tailwind config | `htmlFor`, `tabIndex`, fragments that break lists, route changes that need focus, `next/image` alt. Add `eslint-plugin-jsx-a11y` |
| Vue, Nuxt | `app.vue`, `layouts/`, `components/` | `useHead` for title and lang, `v-if` that removes the focused element. Add `eslint-plugin-vuejs-accessibility` |
| Svelte, SvelteKit | `app.html`, `+layout.svelte` | The compiler's a11y warnings are useful: do not silence them |
| Angular | `index.html`, shared modules | `Title` service, CDK `A11yModule` for focus and announcements, template lint rules |
| Astro, Hugo, Jekyll, Eleventy | Layouts and partials | One layout fix covers the site. Markdown images need alt |
| WordPress | Child theme, block templates, `theme.json` palette | Fix in a child theme. Page builders and plugins often add the worst markup. Media Library alt does not update old posts |
| Shopify | `sections/`, `snippets/`, theme settings colours | App embeds and pop-ups, variant pickers, cart drawer focus |
| Webflow, Wix, Squarespace, Framer | Element settings, semantic tag choice, site-wide colour styles | You can set tags, alt and labels. Some widgets cannot be fixed, only replaced |
| Tailwind | Theme colours, `@layer base` | `outline-none` without `focus-visible:`, light grey text such as `text-gray-400` on white |
| Component kits | Theme tokens and wrapper components | Radix, React Aria, Headless UI, Ariakit and similar handle keyboard and ARIA. You still own names, contrast and focus style |

## No access to the source

For a site you can only view, write the fix as a change the owner can apply: the selector, the current HTML, the new HTML or CSS, and why. Do not suggest a script that patches the page in the browser as the final answer.

## Keep it fixed

- Lint while writing, audit in CI on key pages (`audit.mjs … --fail-on serious`), and test by hand before release.
- Put one keyboard test in the end-to-end suite for each key journey.
- `assets/github-action.yml` is a ready workflow.
