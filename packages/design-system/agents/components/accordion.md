# Accordion

Collapsible sections for secondary detail.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/accordion/accordion.d.ts`.

Exports: `Accordion`, `AccordionContent`, `AccordionItem`, `AccordionTrigger`.

- For long, secondary content the user opens when needed.
- Information people must not miss (a safety warning, a contract term) starts open and is never hidden behind a closed section: use `type="multiple"` and list it in `defaultValue`.
- Several sections can be open at once: use `type="multiple"`.
- In forced colors (Windows contrast themes) the focus outline is drawn inside the title, so nothing clips or covers it.
- In forced colors (Windows contrast themes) a disabled title is grey at full strength.
- In forced colors (Windows contrast themes) the chevron takes the text colour of its title.
- Accessibility: each title is a button inside a heading, with `aria-expanded` and `aria-controls`, and its open panel is a region named by the title; Tab reaches each title, Enter and Space open or close it, and the arrow keys, Home and End move focus between titles, skipping disabled ones; focus stays on the title; the chevron is hidden from assistive tech.
