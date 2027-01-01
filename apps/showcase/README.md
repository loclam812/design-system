# showcase

The design system site (Vite + React 19 + React Router 7). Deployed as a static site; never published to npm.

## Run

```bash
pnpm install
pnpm --filter showcase dev      # predev extracts usage rules first
pnpm --filter showcase test
pnpm --filter showcase build    # tsc, then vite build into dist/
```

## How it works

- `scripts/extract-rules.mjs` reads every `Rules:` JSDoc block in `packages/design-system/src/components/**/*.tsx` and writes
  `src/generated/rules.json` (`Record<ComponentName, string[]>`). It runs in `predev` and `prebuild`; the file is generated, do not edit it. It is committed, and CI fails when a
  build changes anything in `src/generated/`, so commit the regenerated files with the JSDoc change.
- The header sets `data-tenant` and `data-mode` on `<html>` (stored in `localStorage` as `ds-tenant` and `ds-mode`), so portalled
  content (Dialog, Sheet, Popover, Toaster) follows the choice.
- Use `CodeBlock` from `src/code/code-block.tsx` for any code on a page. Use library components for all UI; site-only layout CSS is fine.
- The one exception is `src/home/freehand-card.tsx`: the home page's booking card written the way an LLM writes it in one
  go, with its drifts and hidden bugs left in on purpose. Keep it close to `src/home/system-card.tsx` at a glance.
  `scripts/lint-freehand.mjs` runs the baseplate-ui lint on it and writes `src/generated/freehand-lint.json`, which the
  home page shows; it runs in `predev` and `prebuild`, so a change to the card needs a rebuild and a commit of that file.

- `scripts/build-agents.mjs` renders `packages/design-system/AGENTS.md` (the short guide), `packages/design-system/agents/<slug>-page.md` (one per layout), `packages/design-system/agents/components/<slug>.md` (one per component) and the layout table in `packages/design-system/README.md` from the layouts registry, the catalog, `rules.json` and `src/styles/theme.css`. It runs at the end of `build` (or `pnpm --filter showcase agents`); the files are generated and committed, shipped in the npm package, and CI fails when a build changes it. A recipe edit needs a rebuild.

## Adding things

- **Page:** create `src/pages/<name>.tsx`, then register the route in `src/routes.tsx`. Unknown slugs must render `NotFound`.
- **Component demo:** add the demo as a real component in its own file, show its source with a Vite `?raw` import in `CodeBlock`,
  and read its rules from `rules.json` by component name.
- **Example screen:** add a complete screen built only from library components and register its slug in the examples catalog.

Rules extraction: a `Rules:` block on `export function|const|class|type|interface X` is stored under `X` (`XProps` maps to `X`);
nested bullets are flattened into their parent bullet. The script exits non-zero when a `Rules:` block cannot be attached.

## Adding a component entry

Add demo files in `src/demos/<slug>/`, a thumbnail in `src/thumbs/<group>.tsx` and an entry in `src/catalog/<group>.ts`. Thumbnails are static compositions drawn inside `ThumbStage`; never render open Radix content (Dialog, Sheet, Popover, Tooltip, DropdownMenu, Select) in one, because portals escape the stage.
