# Skeleton

A placeholder with the shape of content that is still loading.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/skeleton/skeleton.d.ts`.

Exports: `Skeleton`.

- Skeleton when the layout is known (lists, cards). Spinner for actions or unknown layout.
- Show after about 300ms, so fast loads do not flash.
- The animation stops under reduced motion.
- In forced colors (Windows contrast themes) a skeleton is an outlined box; with reduced motion the outline is its only mark.
- Accessibility: Decorative: `aria-hidden`, no role, no focus and no announcement, so the loading region around it carries `aria-busy` or a `role="status"` text; the pulse stops under reduced motion.
