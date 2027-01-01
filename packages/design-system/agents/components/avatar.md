# Avatar

A person as initials or an image, in sizes, tones and stacked groups.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/avatar/avatar.d.ts`.

Exports: `Avatar`, `AvatarFallback`, `AvatarGroup`, `AvatarImage`.

- Avatars show 2 initials.
- A group shows at most 3, then a count.
- Accessibility: Static, no role of its own; a fallback name longer than its initials shows hidden initials and reads the full name to screen readers; an AvatarImage names the avatar through its own `alt`. In an AvatarGroup the "+N" badge is hidden text and reads "N more" (from `labels`).
- **AvatarGroup**: Words come in `labels` (more: the name of the "+N" overflow badge).
