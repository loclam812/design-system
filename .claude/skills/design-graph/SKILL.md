---
name: design-graph
description: Use when a new component, pattern, menu, header, panel, layout or screen comes up for this design system, or an existing one is being redesigned, before any code exists, even if nobody says "design graph". Also on "map the states of X", "what permutations does X have", "explore X before we build it".
---

# Design graph

## Overview

Before code, map everything the piece can look like, so the hard cases are decided by the design authority (the
repo owner) instead of improvised during implementation. The owner gets a filled map with recommendations to
confirm, not open questions to answer from scratch.

Not for pieces that already exist in `packages/design-system/src/components`: show a built component's states on
its showcase demo, and stress-test it in the Playwright sweep at 390, 768 and 1440px.

## The deliverable

One Markdown file, written before any component code:

- a component: `packages/design-system/src/components/<slug>/design-graph.md`
- a layout or screen: `apps/showcase/src/layouts/<slug>.design-graph.md`

It has exactly these sections, in this order. Every section is required; write "none" with a reason when one is
empty.

1. **Job.** One sentence: who uses it, to do what. Then 2-3 real places it will appear, named as screens in
   `apps/showcase/src/examples` or `apps/showcase/src/layouts`.
2. **Existing pieces.** The library components closest to it (read `packages/design-system/AGENTS.md`) and, for
   each, why it fits or does not. If one fits fully, stop here and say so: no new piece is needed. If one fits
   partly, continue, and make "new piece or reuse <that piece>" the first hard cell.
3. **Dimensions.** A table: `dimension | values | example`. Go through each row below and keep the ones that
   apply:
   | Dimension | Values to consider |
   | --- | --- |
   | Content | short, long (wraps or truncates?), missing, localized German length |
   | Count | 0, 1, typical, maximum |
   | Container width | wide, below 760px, below 480px, 320px (the library collapses by `@container`) |
   | Interaction | rest, hover, focus-visible, pressed, disabled, read-only |
   | Data | loading, empty, error, success, partial |
   | Mode and theme | light, dark, the `clinic` brand inputs, reduced motion |
   | Input method | pointer, keyboard only, screen reader, touch |
4. **States and transitions.** A table: `from | event | to`. Every state is reachable and every state has a way
   out. Include the error and cancel paths.
5. **Distinct states.** The matrix of section 3 collapsed to the states that look or behave differently, error and
   empty states included. Each distinct state is a sub-heading with its own fenced block below it: a monospace
   sketch about 40 characters wide, naming the library pieces it uses (`Button`, `Badge`, ...). One state per
   block. Then write every other combination as "same as <state> because <reason>".
6. **Hard cells.** The combinations where the right design is not obvious: two dimensions that fight (a long label
   at 320px, an error on a disabled step), or a choice with real trade-offs. For each hard cell:
   - why it is hard, in one line;
   - 2-3 options, each with a sketch and its cost;
   - your recommendation and the reason.
7. **Decisions for the owner.** A numbered list, one line per hard cell: the question and your recommended answer,
   so the owner can reply "ok" or "2b". Then every assumption you made about real data (a step count, a label, a
   flow the repo does not show yet), each marked "assumed", for the owner to confirm.

Then stop: reply with the file path and section 7, and wait for the owner's answer. No component file, API,
branch or demo until the owner confirms.

## After the owner confirms

- Write the answers into section 7 as decisions, with the date.
- Each decision becomes a line in the component's JSDoc `Rules:` block.
- Each distinct state becomes a showcase demo; each transition becomes a test.
- Each state with its own look gets a case in `apps/showcase/e2e/appearance.spec.ts`, written after looking at a zoomed
  picture of the built state.
- Build only from tokens and existing pieces, under the source rules in `packages/design-system/AGENTS.md`.

## When text sketches are not enough

If two options differ mainly in colour, motion or density, offer the owner a visual page in one line. Build it only
when the owner asks.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| Asking the owner which states the piece needs | Map the states yourself; the owner confirms or corrects |
| Listing every combination | Collapse to distinct states; name the reason each other combination is the same |
| A hard cell with one option | Give 2-3 real options, or it is not a hard cell |
| Proposing a props API in the map | Props follow the confirmed states; leave them for implementation |
| Skipping width and keyboard because the mockup is desktop | The library collapses by container width and must work by keyboard; both are dimensions |
