# baseplate-ui

React components, page layouts and design tokens for product screens: React 19, Tailwind CSS v4, Radix.

The [showcase](https://baseplate-ui.vercel.app) (`apps/showcase` in this repository) has live components, usage rules, layouts and example screens.

The idea: a product screen is assembled from the pieces in this package, never from hand-made cards, headers or
buttons. Pick a layout for the page, fill it with components, follow their rules.

## 1. Install

```sh
npm install baseplate-ui
```

React 19 and Tailwind CSS 4 are peer dependencies. [CHANGELOG.md](https://github.com/loclam812/design-system/blob/main/packages/design-system/CHANGELOG.md)
says what each version changes and what to do about it.

To try a change that is not released, clone [the repository](https://github.com/loclam812/design-system), pack the
library and install the file. Do not install the folder itself: that loads the library's own copy of React next to yours,
and the page stays blank with `Cannot read properties of null (reading 'useRef')`.

```sh
pnpm install && pnpm build
cd packages/design-system && pnpm pack --out baseplate-ui.tgz

# in your project
npm install <path to>/packages/design-system/baseplate-ui.tgz
```

Inside this repository the showcase (`apps/showcase`) uses the library from source, as a workspace package.

## 2. Set up

```css
/* app.css */
@import "tailwindcss";
@import "baseplate-ui/theme.css";
```

```tsx
import { Toaster, TooltipProvider } from 'baseplate-ui'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      {children}
      <Toaster />
    </TooltipProvider>
  )
}
```

- No Tailwind config is needed: `theme.css` carries an `@source` line that points Tailwind at the built modules.
- Tree-shaking: the package is built one module per source file, so your bundler drops the components you do not import.
  Import from `baseplate-ui`; there are no deep imports.
- Next.js: no `transpilePackages`. Modules that need the client start with `"use client"`, so their components work in
  the App Router without wrappers. `cn`, `focusRing`, `buttonVariants`, `badgeVariants`, `controlFocusClasses`,
  `selectTriggerClasses`, `toLocalDateString`, `paginationSlots`, `timeSlots`, `inlineKey` and `isTime` do not, so a
  Server Component can call them (`dateProblem` is for client code only); `Badge`, the `Card` parts, `Skeleton`, `EmptyState`, `StatePage` and the page layouts render on the server.
- Fonts: the tokens name Plus Jakarta Sans (display), Inter (text) and JetBrains Mono (code). Load them in the product.
- Brand: override the inputs after the import, e.g.
  `:root { --brand-h: 195; --brand-c: 0.1; --radius: 6px; --control-h: 32px; }`.
- Dark mode follows the OS; `data-mode="light"` or `data-mode="dark"` on `<html>` forces one. An app that has only light
  screens must set `data-mode="light"`: otherwise the components turn dark on its light pages when the OS is dark.

### Another language

The components speak English. Wrap the app in `LanguageProvider` to change all of them at once, with the dates, numbers
and calendars, and set the same `lang` on `<html>`:

```tsx
import { german, LanguageProvider } from 'baseplate-ui'

<LanguageProvider language={german}>
  <Providers>
    <App />
  </Providers>
</LanguageProvider>
```

- Keep `Toaster` inside it, or the toasts stay English.
- German is included. Any other language is an object of the type `Language`; words it leaves out stay English.
- To switch at run time, pass another `language`, or `undefined` for English.
- To change one word, pass it where it is used (`labels`, `placeholder`, `locale`): that wins over the language.
  The calendar of a date picker takes `calendarProps.locale`.
- In Next.js, render the provider in a file with `"use client"`, and change words of a language there too.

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

   <!-- layouts:start -->
   | Intent | Use when | Layout |
   | --- | --- | --- |
   | Dashboard | people start their day: key figures, what needs attention, and a way into each list. | [/layouts/dashboard](https://baseplate-ui.vercel.app/layouts/dashboard) |
   | List page | people scan, search and act on many records of one kind. | [/layouts/list](https://baseplate-ui.vercel.app/layouts/list) |
   | Detail page | people read and act on one record, such as a customer or an order. | [/layouts/detail](https://baseplate-ui.vercel.app/layouts/detail) |
   | Split view | people work through many records one after another and act on each, such as a review queue or an inbox. | [/layouts/split](https://baseplate-ui.vercel.app/layouts/split) |
   | Form page | people create or edit one record and save it in one step. | [/layouts/form](https://baseplate-ui.vercel.app/layouts/form) |
   | Multi-step flow | people create one record in ordered steps: a later step depends on an earlier answer, a server check sits between steps, or the form passes about 12 fields. | [/layouts/flow](https://baseplate-ui.vercel.app/layouts/flow) |
   | Settings page | people tune preferences that take effect as soon as they change. | [/layouts/settings](https://baseplate-ui.vercel.app/layouts/settings) |
   | State page | a page cannot show its content: not found, forbidden, an error, or nothing yet. | [/layouts/state](https://baseplate-ui.vercel.app/layouts/state) |
   | Auth page | people sign in, register or verify before they reach the app. | [/layouts/auth](https://baseplate-ui.vercel.app/layouts/auth) |
   <!-- layouts:end -->

   Each layout page shows the rules, a phone/tablet/desktop preview and the source. The same source ships in
   `node_modules/baseplate-ui/agents/<intent>-page.md`.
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

If the product cannot wait, build a stand-in in `src/stand-ins/`. Use only the library's tokens and parts, name the issue
at the top of the file, and delete it when the library ships the real one.

## 4. Use it with AI agents

The package ships `AGENTS.md`, a short guide: the golden rules, the tokens, the layout picker and a list of the
components. It names the files an agent reads only when it needs them: `agents/*.md`, one layout with its source each, and
`agents/components/*.md`, the rules of one component each. Point your tool at the guide once per project:

- Claude Code, in `CLAUDE.md`:
  ```
  @node_modules/baseplate-ui/AGENTS.md
  ```
- Codex and any tool that reads a root `AGENTS.md` as plain text, in your project `AGENTS.md`:
  ```
  Before building or changing UI, read node_modules/baseplate-ui/AGENTS.md and follow it.
  ```
- Cursor, in `.cursor/rules/baseplate-ui.mdc`:
  ```
  ---
  alwaysApply: true
  ---
  @node_modules/baseplate-ui/AGENTS.md
  ```

In a monorepo the path is relative to the file that holds the line: use the `node_modules` of the workspace
package that depends on the library.

Ask for screens by intent, e.g. "a list page of open orders with a status filter". Review the result
against the checklist in section 3, as you would a person's code.

## 5. Lint

The package ships a lint plugin at `baseplate-ui/eslint` that catches what the golden rules forbid, with the fix in
each message: raw elements and hand-made buttons, arbitrary values, palette or raw CSS colours, direct imports of the
primitives the library wraps, and `className` or `style` that restyles a library component.

- ESLint, in `eslint.config.js`. It covers `.js`, `.jsx`, `.ts` and `.tsx`; for TypeScript files, list `typescript-eslint`'s
  config before it so ESLint has a TypeScript parser (TypeScript up to 6):
  ```js
  import baseplate from 'baseplate-ui/eslint'

  export default [baseplate.configs.recommended]
  ```
- oxlint, in `.oxlintrc.json` (use this with TypeScript 7, which `typescript-eslint` cannot parse yet):
  ```json
  {
    "jsPlugins": ["baseplate-ui/eslint"],
    "rules": {
      "baseplate-ui/no-raw-element": "error",
      "baseplate-ui/no-arbitrary-value": "error",
      "baseplate-ui/no-raw-color": "error",
      "baseplate-ui/no-direct-primitive": "error",
      "baseplate-ui/no-restyle": "error"
    }
  }
  ```

`no-arbitrary-value` and `no-raw-color` read class strings in `className` and `*ClassName`, in every `cn`, `clsx`,
`cva`, `twMerge` and `twJoin` call, and in a `const` of the same file that `className` refers to (a string, a template
literal, a map such as `tone[status]`, a `cva` result). `no-restyle` reads the same strings only where they reach the
`className` of a baseplate-ui component, since a helper call on its own names no component. None of the three follows
an import, a function parameter or return value, a destructured binding, string concatenation, a spread, or a
`let` or `var` (a helper call assigned to one is still read by the first two).

`no-raw-element` reports a raw `button`, `input`, `select`, `textarea`, `table`, `dialog`, `details`, `progress` or
`hr`, and `onClick` on a non-interactive element such as `div` or `span`, or `role="button"` on any element. An item of
a composite widget (`role="option"`, `menuitem`, `menuitemcheckbox`, `menuitemradio`, `tab`, `treeitem`, `row` or
`gridcell`) may take `onClick`. It does not see `createElement` calls, `<motion.button>` or a spread of props.

`no-arbitrary-value` reports a bracket or `-(...)` value and an arbitrary variant that starts with `[` (`[&_svg]:`);
a bracketed state variant such as `data-[state=open]:` passes,
and so does any other variant that does not start with `[`, such as `min-[900px]:`. It also reports a Tailwind default type, radius or shadow
step that the package's `theme.css` does not define, even if your own `@theme` does (`text-2xl`, `rounded-xl`,
`shadow-2xl`); `rounded-full`, `rounded-none` and
`shadow-none` pass. It does not check font weight, leading, tracking, step-less `rounded` and `shadow`, or
`inset-shadow-*`, `drop-shadow-*` and `text-shadow-*`.

`no-arbitrary-value` also reports a literal `fontSize`, `padding*`, `margin*`, `gap` or `borderRadius` in a `style`
object, and `no-raw-color` reads colours in `style` (through `?:`, `&&`, `||` and `??`) and in the `fill`, `stroke`,
`color` and `stopColor` attributes of HTML and SVG elements, except inside `<mask>` and `<clipPath>`. A value computed
at run time passes, and so do a whole-value `var(--...)` size and a style object held or spread from a variable.

`no-restyle` reports any `style` prop on a library component (`allow: ['style']` turns that part off) and allows layout utilities (margin, size, position, grid and flex placement, text alignment, overflow, truncation and white space, aspect ratio, visibility and screen-reader-only text). Allow more
per project with `'baseplate-ui/no-restyle': ['error', { allow: ['text-fg-muted', 'pt-'] }]`; an entry ending in
`-` matches by prefix. Brand differences belong in the theme inputs (section 2), not in `className`.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Components render unstyled | `theme.css` is not imported in the CSS file that imports `tailwindcss`. |
| `Tooltip` throws | No `TooltipProvider` above it. |
| `toast()` shows nothing | No `Toaster` mounted. |
| Dialogs escape a preview or embedded frame | Wrap the frame content in `<PortalContainer container={element}>` and give `element` `contain: layout`. |
