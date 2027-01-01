# Badge

A compact status label with a semantic colour and a dot.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/badge/badge.d.ts`.

Exports: `Badge`.

- Badge color follows status meaning: the same status has the same color in every product.
- In forced colors (Windows contrast themes) a badge has an edge and no tone colour, so its words alone tell the status.
- Accessibility: Static text with no role of its own, so the status is read from its words, never from colour alone; the dot is hidden from assistive tech.
