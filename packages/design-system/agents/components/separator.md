# Separator

A thin horizontal or vertical divider between related content.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/separator/separator.d.ts`.

Exports: `Separator`.

- Use a separator only when spacing alone cannot split the groups.
- Decorative by default. Pass `decorative={false}` when it divides regions a screen reader should know about.
- In forced colors (Windows contrast themes) the line is drawn in the text colour.
- Accessibility: Decorative by default (`role="none"`, hidden from assistive tech); with `decorative={false}` it is `role="separator"`, with `aria-orientation` when vertical; no keys and no focus.
