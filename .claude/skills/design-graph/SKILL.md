---
name: design-graph
description: Use when a new component, pattern, menu, header, panel, layout or screen comes up for this design system, or an existing one is being redesigned, before any code exists, even if nobody says "design graph". Also on "map the states of X", "what permutations does X have", "explore X before we build it".
---

# Design graph

## Overview

Before code, map everything the piece can look like, so the hard cases are decided by the design owner instead of
improvised during implementation. The design owner gets a filled map with recommendations to confirm, not open
questions to answer from scratch.

Use it to redesign a piece that exists, not to look at one: show a built component's states on its showcase demo, look
at a screen in the showcase preview (phone 390px, tablet 768px, desktop at full width), and pin states in the
Playwright specs (`apps/showcase/e2e`).

## Who answers

| Question | Who |
| --- | --- |
| Design: the hard cells | the design owner |
| Product: what real data looks like, a step count, a flow | the product owner |
| Copy: a label, text in another language | the copy owner of that language |
| Engineering: the API, props and build | the repo owner |

In this repository the repo owner holds all four roles.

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
   - 2-3 options, each with its cost and a sketch, or a picture when they differ in colour, density, spacing or motion
     (see "Pictures of options");
   - your recommendation and the reason.
7. **Decisions for design.** A numbered list, one line per hard cell: the question and your recommended answer, so
   the design owner can reply "ok" or "2b". Then every assumption you made about real data (a step count, a label, a
   flow the repo does not show yet), each marked "assumed" and grouped under who answers it, as in "Who answers".

Then stop: reply to the person who asked, with the file path, the options of section 6, section 7 and the pictures, so
they can pass each part to who answers it. Wait for the answers. No component file, API, branch or demo until the
design owner confirms and every assumption has its answer; the throwaway page of "Pictures of options" is the one
exception.

## After the answers

- Write the answers into section 7 as decisions, each with who gave it and the date.
- The repo owner decides the API and props.
- Each decision becomes a line in the component's JSDoc `Rules:` block.
- Each distinct state becomes a showcase demo; each transition becomes a test.
- Each state with its own look gets a case in `apps/showcase/e2e/appearance.spec.ts`, written after looking at a zoomed
  picture of the built state.
- Build only from tokens and existing pieces, under the source rules in `packages/design-system/AGENTS.md`.

## Pictures of options

A text sketch shows content and order. It cannot show colour, density, spacing or motion, so a hard cell whose options
differ in one of those gets a picture per option:

1. Build the options side by side on a throwaway showcase page, from the library's tokens and parts only.
2. Take a picture of each at the widths the cell is about, in light and dark when colour decides.
3. Save the pictures outside the repository, named after the option (`1a-390-dark.png`), and attach them to the reply.
   Then delete the page.
4. In section 6, say in words what each picture shows: the map is committed, the pictures are not.

## Common mistakes

| Mistake | Fix |
| --- | --- |
| Asking which states the piece needs | Map the states yourself; the design owner confirms or corrects |
| Comparing colours or density in a text sketch | Draw them: "Pictures of options" |
| One list of assumptions for everyone | Group them under who answers, so each person gets only their own |
| Listing every combination | Collapse to distinct states; name the reason each other combination is the same |
| A hard cell with one option | Give 2-3 real options, or it is not a hard cell |
| Proposing a props API in the map | Props follow the confirmed states; leave them for implementation |
| Skipping width and keyboard because the mockup is desktop | The library collapses by container width and must work by keyboard; both are dimensions |
