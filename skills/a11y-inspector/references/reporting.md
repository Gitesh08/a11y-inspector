# Reporting

## Order the work

Rank by harm and reach, not by count.

| Priority | Meaning | Examples |
| --- | --- | --- |
| Blocker | Someone cannot finish a key task | Keyboard trap at checkout, unlabelled payment field, dialog that cannot be closed |
| High | Possible, but very hard, or affects every page | No visible focus, contrast failure in body text, sideways scrolling on phones |
| Medium | Slows or confuses people | Vague links, skipped headings, missing autocomplete |
| Low | Small annoyance or good practice | Landmark labels, long alt text |

`impact` in `findings.json` is a starting point set by rule. Raise it if the problem sits in a key journey or a shared component. Lower it if it is on a rarely used page and there is another way.

## Write a finding

> **Checkout: the pay button cannot be reached by keyboard** (Blocker, WCAG 2.1.1 A)
> **Where:** /checkout, `div.pay-btn`
> **Who it affects:** people who use a keyboard, switch or screen reader cannot pay.
> **Why:** it is a `div` with a click handler.
> **Fix:** use `<button type="submit">` and keep the class.
> **How to check:** Tab to it and press Enter.

One cause, one finding. List every place it appears under it.

## Summary for decision makers

1. What was tested: pages, date, standard, method.
2. Can people do the main things? Answer in one sentence each.
3. The three to five causes behind most of the problems.
4. What to do first, and who owns it.
5. What was not tested. Name it plainly: screen readers, real users, documents, apps, pages behind sign-in.

Give the number of failing criteria and the main causes. Avoid a percentage score: it hides blockers and invites claims the evidence does not support.

## Statement and conformance report

- `assets/accessibility-statement.md` is a template for a public statement. Fill it with true facts only and list known gaps.
- A VPAT is the blank form published by the Information Technology Industry Council. Filled in, it is an Accessibility Conformance Report. For each criterion the answer is Supports, Partially Supports, Does Not Support or Not Applicable, with a remark. Automated results alone cannot justify "Supports".
