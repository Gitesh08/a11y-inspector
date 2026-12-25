# Contributing

Reports of false alarms and missed problems are the most useful thing you can send. Please include the smallest HTML that shows it.

1. `npm run setup` once, then `npm test`.
2. For a new or changed check, add the failing case to `tests/fixtures/broken.html` and the correct case to `tests/fixtures/clean.html`. Both matter: a check that cries wolf does harm.
3. Use status `fail` only when the tool can be sure. Use `review` when a person has to judge.
4. WCAG wording lives in `skills/a11y-inspector/data/wcag22.json`. After editing it, run `npm run docs`.
5. Write in plain words, and in your own words. Link to sources, do not copy them.
