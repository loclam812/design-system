# Design System

React components, page layouts and design tokens for product screens: React 19, Tailwind CSS v4, Radix,
class-variance-authority.

The showcase (`apps/showcase`) has live components, usage rules and full example screens: run `pnpm dev`.

| Path | What it is |
| --- | --- |
| `packages/design-system` | `design-system`, the component library |
| `apps/showcase` | The showcase site, built from the library source |

## Use it in a product

How to set up the library, build a screen from layouts and components, and work with AI agents:
[`packages/design-system/README.md`](packages/design-system/README.md).

## Develop

```sh
pnpm install
pnpm dev          # the showcase, with the library from source
pnpm test         # library and showcase tests
pnpm typecheck
pnpm lint         # the design-system lint on the showcase demos and examples
pnpm build        # the library: packages/design-system/dist
pnpm --filter showcase build
pnpm --filter showcase test:e2e   # axe in a real browser, after the showcase build
```

Each component lives in `packages/design-system/src/components/<name>/` with its tests. Its usage rules sit in
the component's JSDoc `Rules:` block; the showcase reads them at build time. How to add a component page or an
example screen: `apps/showcase/README.md`.

Every showcase demo also runs through axe (`apps/showcase/src/a11y.test.tsx`), so a demo of a new component or state
is checked for accessibility violations. jsdom has no layout, so `apps/showcase/e2e/a11y.spec.ts` runs axe again in
Chromium on every built showcase page, in each tenant, light and dark: it checks colour contrast and that accessible
names contain the visible text. CI runs both.

A new component, layout or screen starts with a design graph before any code: its states, transitions, the
dimensions it varies on, and options for the cases that are not obvious, confirmed by the repo owner. Claude Code
runs this from the project skill `.claude/skills/design-graph/SKILL.md`; the map is saved next to the component as
`design-graph.md`.

To find what the library lacks (components, states, tokens), run a gap review against reference design systems
rather than a code review: `.claude/skills/gap-review/SKILL.md`. Any LLM can follow it; Claude Code picks it up on
"review the codebase" or "what is missing".

## Showcase build

The build writes a route-specific `<title>`, description and `og:` tags into `dist/<route>/index.html` for every known
route (`apps/showcase/scripts/prerender-heads.mjs`), plus a `dist/404.html` for unknown paths.

`vercel.json` holds the Vercel settings: the project's root directory is the repository root, and the output is
`apps/showcase/dist`.

## License

[MIT](LICENSE)
