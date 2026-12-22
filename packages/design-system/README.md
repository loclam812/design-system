# design-system

React components, page layouts and design tokens for product screens: React 19, Tailwind CSS v4, Radix.

The [showcase](https://baseplate-ui.vercel.app) (`apps/showcase` in this repository) has live components, usage rules, layouts and example screens.

The idea: a product screen is assembled from the pieces in this package, never from hand-made cards, headers or
buttons. Pick a layout for the page, fill it with components, follow their rules.

## 1. Install

The package is not published to a registry: `design-system` on npm is another library. Clone and build this
repository next to your project, pack it, and install the file:

```sh
git clone https://github.com/loclam812/design-system.git
cd design-system
pnpm install && pnpm build
cd packages/design-system && pnpm pack --out design-system.tgz

# in your project, with npm, or with pnpm add
npm install ../design-system/packages/design-system/design-system.tgz
```

After pulling a new version, build and pack again and run the same install. To let the project install on another
machine or in CI, copy the `.tgz` into the project and install it from there.

Do not install the folder itself. `link:`, a bare path, and `file:` with npm load the library's own copy of React next to
yours, and the page stays blank with `Cannot read properties of null (reading 'useRef')`.

Inside this repository the showcase (`apps/showcase`) uses the library from source, as a workspace package.

## 2. Set up

```css
/* app.css */
@import "tailwindcss";
@import "design-system/theme.css";
```

```tsx
import { Toaster, TooltipProvider } from 'design-system'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      {children}
      <Toaster />
    </TooltipProvider>
  )
}
```

- No Tailwind config is needed: `theme.css` carries an `@source` line that points Tailwind at the bundle.
- Next.js: no `transpilePackages`; the bundle starts with `"use client"`.
- Fonts: the tokens name Plus Jakarta Sans (display), Inter (text) and JetBrains Mono (code). Load them in the product.
- Brand: override the inputs after the import, e.g.
  `:root { --brand-h: 195; --brand-c: 0.1; --radius: 6px; --control-h: 32px; }`.
- Dark mode follows the OS; `data-mode="light"` or `data-mode="dark"` on `<html>` forces one. An app that has only light
  screens must set `data-mode="light"`: otherwise the components turn dark on its light pages when the OS is dark.

### Coming from Tailwind 3

The library needs Tailwind CSS v4, so move the project first and check every screen, including the ones you do not
rebuild. Three changes are easy to miss:

- `theme.css` sets the tokens behind `rounded-sm|md|lg`, `shadow-sm|md|lg` and `font-sans|mono` for the whole app, so
  existing screens change with it.
- Tailwind 4 gives buttons the default cursor. To keep the pointer on your own buttons:
  `@layer base { button:not(:disabled) { cursor: pointer; } }`.
- Tailwind 4 removes the look of the button inside `<input type="file">`, so it reads as plain text. Style it with the
  `file:` variant, or use FileUpload.

### Testing with jsdom

Popovers, selects and filters call browser APIs that jsdom lacks. Add this to the test setup file; the check skips
tests that run in Node:

```ts
if (typeof Element !== 'undefined') {
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
  Element.prototype.scrollIntoView ??= () => {}
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.releasePointerCapture ??= () => {}
}
```

## 3. Build a screen

1. **Frame.** Signed-in pages render inside `AppShell` (sidebar, header, content). Its content area is the
   container the layouts respond to, so a page adapts to the space it gets, not to the window.
2. **Pick a layout** by what the person on the page wants to do:

   | Intent | Use when | Layout |
   | --- | --- | --- |
   | List | scan, search and act on many records of one kind | `/layouts/list` in the showcase |
   | Detail | read and act on one record | `/layouts/detail` in the showcase |
   | Form | create or edit one record and save it in one step | `/layouts/form` in the showcase |
   | Settings | change preferences that apply at once | `/layouts/settings` in the showcase |
   | State | not found, forbidden, an error, or nothing yet | `/layouts/state` in the showcase |
   | Auth | sign in, register or verify before the app | `/layouts/auth` in the showcase |

   Each layout page shows the rules, a phone/tablet/desktop preview and the source. The same source ships in
   `node_modules/design-system/agents/<intent>-page.md`.
3. **Copy the layout source** into your page and swap the sample data for yours.
4. **Fill it with components.** Each component page lists its usage rules; the same rules are in the JSDoc your
   editor shows on hover.
5. **Check before review:**
   - no raw `button`, `input`, `select`, `textarea` or `table`;
   - colours, spacing, radius and type only from theme tokens, never `bg-[#…]` or `p-[13px]`;
   - one primary action per view;
   - no new card, header, toolbar or row component that copies one from the library.

**A piece is missing?** Do not build it in the product. Open an issue in
[loclam812/design-system](https://github.com/loclam812/design-system/issues) with the screen and what you need,
so it is built once for every product.

## 4. Use it with AI agents

The package ships `AGENTS.md` (golden rules, tokens, the layout picker and every component's rules) and
`agents/*.md` (one layout with its source each, read on demand). Point your tool at it once per project:

- Claude Code, in `CLAUDE.md`:
  ```
  @node_modules/design-system/AGENTS.md
  ```
- Codex and any tool that reads a root `AGENTS.md` as plain text, in your project `AGENTS.md`:
  ```
  Before building or changing UI, read node_modules/design-system/AGENTS.md and follow it.
  ```
- Cursor, in `.cursor/rules/design-system.mdc`:
  ```
  ---
  alwaysApply: true
  ---
  @node_modules/design-system/AGENTS.md
  ```

In a monorepo the path is relative to the file that holds the line: use the `node_modules` of the workspace
package that depends on the library.

Ask for screens by intent, e.g. "a list page of open orders with a status filter". Review the result
against the checklist in section 3, as you would a person's code.

## 5. Lint

The package ships a lint plugin at `design-system/eslint` that catches what the golden rules forbid, with the fix in
each message: raw form and table elements, arbitrary values, palette or raw CSS colours, direct imports of the
primitives the library wraps, and `className` that restyles a library component.

- ESLint, in `eslint.config.js`. It covers `.js`, `.jsx`, `.ts` and `.tsx`; for TypeScript files, list `typescript-eslint`'s
  config before it so ESLint has a TypeScript parser (TypeScript up to 6):
  ```js
  import designSystem from 'design-system/eslint'

  export default [designSystem.configs.recommended]
  ```
- oxlint, in `.oxlintrc.json` (use this with TypeScript 7, which `typescript-eslint` cannot parse yet):
  ```json
  {
    "jsPlugins": ["design-system/eslint"],
    "rules": {
      "design-system/no-raw-element": "error",
      "design-system/no-arbitrary-value": "error",
      "design-system/no-raw-color": "error",
      "design-system/no-direct-primitive": "error",
      "design-system/no-restyle": "warn"
    }
  }
  ```

`no-restyle` allows layout utilities (margin, size, position, grid and flex placement, text alignment). Allow more
per project with `'design-system/no-restyle': ['warn', { allow: ['text-fg-muted', 'pt-'] }]`; an entry ending in
`-` matches by prefix. Brand differences belong in the theme inputs (section 2), not in `className`.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Components render unstyled | `theme.css` is not imported in the CSS file that imports `tailwindcss`. |
| `Tooltip` throws | No `TooltipProvider` above it. |
| `toast()` shows nothing | No `Toaster` mounted. |
| Dialogs escape a preview or embedded frame | Wrap the frame content in `<PortalContainer container={element}>` and give `element` `contain: layout`. |
