---
name: gap-review
description: Use when asked to review this design system as a whole, find what it lacks, compare it with other design systems, or decide what to build next, even if the request only says "review the codebase" or "what should be improved". Not for reviewing a diff or a single file for bugs.
---

# Gap review

## Overview

A code review finds defects in code that exists. It cannot find a component, a state or a token that does not
exist: absent code has no line to flag, and the repo's own tests, lint and `AGENTS.md` rules pass without it.
A gap review compares the library with reference design systems and reports what is missing, as issues with
acceptance criteria someone can verify.

Run both when asked to "review the codebase": the code review for defects, this one for gaps. Say which one each
finding comes from.

## The reference

Read the live docs of at least four of these, and record the page and the date read:

- Material 3 (`m3.material.io`): pages render with JavaScript, so a plain fetch returns only the title. Take the
  component list from `m3.material.io/sitemap.xml` and read pages in a browser.
- Carbon (`carbondesignsystem.com/components/overview/components/`)
- Polaris (`shopify.dev/docs/api/app-home/latest/web-components`): `polaris.shopify.com` now redirects to
  `shopify.dev/docs/api/polaris`, which has no component index.
- Fluent 2 (`fluent2.microsoft.design/components/web/react`)
- React Spectrum (`react-spectrum.adobe.com/llms.txt` lists every component as `<Name>.md`; `/components` returns
  404)
- Atlassian (`atlassian.design/components`)

These addresses were checked on 2026-12-03; when one fails, note it in the issue's limits and try the system's
sitemap.

Without web access, stop and say so. A gap review from memory invents durations and states.

## Steps

1. **Inventory.** List the components in `packages/design-system/src/components` and the tokens in
   `packages/design-system/src/styles/theme.css`. For each component, read its JSDoc `Rules:` block and its
   showcase demos in `apps/showcase/src/demos/<slug>`; they show which states exist.
2. **Matrix.** Build one table per component group: component × state. Mark each cell for this library (yes, no,
   partial, with `file:line` as evidence) and for the references (the systems that document it). A visual state is a yes
   only after you saw it in a zoomed picture of the built showcase: classes in the code may never paint. States to check:
   - interaction: rest, hover, focus-visible, pressed, selected, disabled, read-only
   - data: loading, empty, error, warning, success, indeterminate, partial; error on a control that is on
   - motion: enter, exit, the token it uses, reduced motion
   - layout: below 760px, below 480px, 320px of the container's own width; a long German label
   - theme: light, dark, each tenant in `apps/showcase/src/theme.ts`
   - input: keyboard only (the ARIA pattern and its keys), screen reader names, touch
3. **Missing components.** List the components that three or more references have and this library lacks. Check
   the existing pieces first: a reference's NumberField may be this library's NumberInput.
4. **Cross-cutting checks.** Patterns that span many files and slip past a file-by-file read: raw `duration-*` or
   `ease-*` values outside the tokens, colours outside the tokens, motion that ignores reduced motion, focus
   handling after an item is removed, components that collapse inside a shrink-to-fit parent.
5. **Group into issues.** One issue per theme (motion, control feedback, data states, missing components), not
   one per cell. Keep the library domain-neutral: healthcare is only the demo domain.

## The issue

Each issue has these sections, in this order:

- **Requested change.** Two or three sentences: what is missing and why it matters.
- **Acceptance criteria.** `AC1`, `AC2`, …, each a heading with checkboxes. Each box is one thing a reviewer can
  verify in the repo ("`theme.css` defines enter, exit and standard easing tokens"), never a wish ("motion feels
  smooth").
- **Verification.** The commands that must pass: `pnpm build && pnpm --filter showcase build && pnpm typecheck &&
  pnpm test && pnpm lint`, plus any browser check.
- **Scope and dependencies.** The files in scope, what is out of scope, and which issue must land first.
- **Findings.** The matrix rows behind the criteria, each with its source page.
- **Limits of the review.** What was not read or not checked.

Attach the full matrix as a Markdown file and link it from the issue. The `gh` CLI cannot attach files: post the
matrix as a comment on the first issue and link that comment from the others.

## Closing an issue

When the last pull request lands, tick every box in the issue body and add one comment that maps each AC to the
pull request that did it and to how it was verified, and lists what was left out. Without this, a later reader
sees unticked boxes and cannot tell what was done.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| Reviewing only for bugs, types and dead code | That is a code review; a gap review compares with the references |
| Listing what the library already has | Report only the cells marked no or partial |
| Values from memory ("Material uses 200ms") | Quote the reference page, with the date read |
| Criteria nobody can check | Each box names a file, a token, a state or a command |
| One issue per missing cell | One issue per theme, with a matrix behind it |
| A yes from the code alone | Look at the state on screen; the radio dot had its classes and a size of 0 |
| Reading a sample of files | Walk the inventory component by component; note any skipped |
