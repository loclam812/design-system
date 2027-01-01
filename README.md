# Design System

React components, page layouts and design tokens for product screens: React 19, Tailwind CSS v4, Radix,
class-variance-authority.

**[See it live: baseplate-ui.vercel.app](https://baseplate-ui.vercel.app)**

[![The same booking card twice. Freehand: 37 lint errors, with wrong sizes, colours and a control the keyboard cannot reach marked in red. Design system: the same card from library components.](apps/showcase/public/og.png)](https://baseplate-ui.vercel.app)

An LLM writes a screen in seconds. Keeping the hundredth screen in line with the first is the hard part. This library
is built for that:

- **Rules that agents read.** Every component states when and how to use it. The build turns those rules into
  [a short guide](packages/design-system/AGENTS.md) and one file per component, which ship in the package for Claude
  Code, Codex and Cursor.
- **A lint that enforces them.** The ESLint and oxlint plugin catches raw elements, arbitrary values, palette colours
  and restyled components, and names the fix, so an agent can correct itself.
- **Accessibility checked in a real browser.** CI runs axe on every showcase page, in three themes, light and dark.
- **Four inputs set the brand.** Hue, chroma, radius and control height; every surface, border and state follows.
  Right-to-left and translated labels are supported throughout.

The same screen, the default theme and the clinic theme in dark mode:

| Default, light | Clinic, dark |
| --- | --- |
| ![A clinic dashboard in the default indigo theme, light mode](docs/images/today-light.png) | ![The same dashboard in a teal theme with denser controls, dark mode](docs/images/today-clinic-dark.png) |

| Path | What it is |
| --- | --- |
| `packages/design-system` | `baseplate-ui`, the component library |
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
pnpm lint         # the baseplate-ui lint on the showcase demos and examples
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
names contain the visible text. CI runs both. `apps/showcase/e2e/appearance.spec.ts` checks what is painted in the
normal mode, which jsdom and axe cannot see: a new state with its own look gets a case there. It runs in Chromium and
in WebKit, the engine of Safari. `test:e2e` also checks forced colors (Windows contrast themes, emulated) in Chromium and
Firefox, so install all three once: `pnpm --filter showcase exec playwright install chromium firefox webkit`.

A new component, layout or screen starts with a design graph before any code: its states, transitions, the
dimensions it varies on, and options for the cases that are not obvious, confirmed by the design owner. Claude Code
runs this from the project skill `.claude/skills/design-graph/SKILL.md`; the map is saved next to the component as
`design-graph.md`.

To find what the library lacks (components, states, tokens), run a gap review against reference design systems
rather than a code review: `.claude/skills/gap-review/SKILL.md`. Any LLM can follow it; Claude Code picks it up on
"review the codebase" or "what is missing".

## Showcase build

The build writes a route-specific `<title>`, description and `og:` tags into `dist/<route>/index.html` for every known
route (`apps/showcase/scripts/prerender-heads.mjs`), plus a `dist/404.html` for unknown paths. Every page shares one link
preview image, `apps/showcase/public/og.png`: the home page's comparison at 1200×630. Take it again when that section
changes.

`vercel.json` holds the Vercel settings: the project's root directory is the repository root, and the output is
`apps/showcase/dist`.

## Release

1. Every pull request that changes the library adds a line to `packages/design-system/CHANGELOG.md`; the release sets the
   version there and in `packages/design-system/package.json`.
2. On an up-to-date `main`, with CI green, tag it: `git tag v<version> && git push origin v<version>`. The tag starts
   `.github/workflows/publish.yml`, which refuses a tag that differs from the version or is not on `main`, runs the
   checks again, installs the packed library in a scratch project (`pnpm --filter baseplate-ui smoke`, also run by CI)
   and publishes to npm. It signs in through npm trusted publishing, so there is no token: the workflow is
   registered under the package's Settings, Trusted Publisher, on npmjs.com. A published version cannot be replaced.
3. By hand, when the workflow cannot run: `npm login`, then `cd packages/design-system && pnpm publish`. It typechecks,
   tests and builds first, and refuses a dirty tree or another branch. Run `pnpm build && pnpm smoke` and
   `pnpm publish --dry-run` before.

## License

[MIT](LICENSE)
