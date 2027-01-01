# AuthLayout

The sign-in frame: a brand panel beside the form column, with a header for the screen title.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/auth-layout/auth-layout.d.ts`.

Exports: `AuthHeader`, `AuthLayout`.

- The frame for sign-in, register and password screens: a brand panel on the left, the form column on the right.
- `logo` is an icon, shown in a tile; `brand` is the product name and names the panel for assistive technology. `headline` and `description` say what the product is for; `stat` is one key figure with its label; `footer` is one small line such as hosting or compliance.
- Put an AuthHeader first in the form column, then the form.
- In forced colors (Windows contrast themes) the brand panel has an edge.
- Accessibility: the brand panel is an `aside` named by the brand text and is removed from assistive tech below 760px along with its content; the logo tile and the dot pattern are hidden; the form column is the `main` landmark (to show AuthLayout inside a page that has its own `main`, wrap it in EmbeddedScreen); AuthHeader's title is the page `h1`, so the screen has one heading to name it.
- **AuthHeader**: The title of an auth screen, with one muted sentence below it.
- **AuthHeader**: The title is the page `<h1>` by default; use `headingLevel` only when the page already has one.
