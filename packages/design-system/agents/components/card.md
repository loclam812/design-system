# Card

Groups one object and its actions on a raised surface.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/card/card.d.ts`.

Exports: `Card`, `CardContent`, `CardDescription`, `CardFooter`, `CardHeader`, `CardTitle`.

- One card groups one object.
- A card that contains buttons is not clickable as a whole.
- Accessibility: a plain container with no role or landmark of its own; CardTitle is a heading (`h3` by default, `headingLevel` 2 to 4) that names the card in the page outline; the card is not focusable or clickable as a whole, so each action inside is its own Tab stop.
