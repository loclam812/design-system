# Working on this repository

For people and agents who change the library or the showcase. How to use the library in a product is in
`packages/design-system/AGENTS.md`, which the showcase build generates: never edit it by hand. Setup and layout of the
repository are in `README.md`.

- **Look at it.** After adding or changing how a part looks, build the showcase and look at a zoomed picture of each
  state, light and dark, against the component's `Rules:` lines. Include the combinations: invalid and on, disabled and
  on, focused, popup open. Reading the classes shows the intent, not the picture; unit tests and axe do not see it either.
- **Pin what you saw.** A state with its own look gets a case in `apps/showcase/e2e/appearance.spec.ts`, and one in
  `forced-colors.spec.ts` when forced colors changes it.
- **Red first, for the right reason.** Watch a new test fail before the fix, and read why it fails. A pixel sample that
  misses its target is red too.
- **New component, layout or screen:** start with `.claude/skills/design-graph/SKILL.md`.
- **Before a pull request:** `pnpm build`, `pnpm --filter showcase build`, `pnpm typecheck`, `pnpm lint`, `pnpm test`,
  `pnpm --filter showcase test:e2e`. Commit the files the showcase build regenerates.
- **A change a product can notice** gets a line in `packages/design-system/CHANGELOG.md`, a difference only a
  screenshot shows included.
