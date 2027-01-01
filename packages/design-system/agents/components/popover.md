# Popover

A small floating panel anchored to a trigger, for details and quick actions.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/popover/popover.d.ts`.

Exports: `Popover`, `PopoverAnchor`, `PopoverContent`, `PopoverTrigger`.

- Popover: interactive content. Opens on click and closes on Esc or a click outside.
- Accessibility: A Radix `dialog` opened by its trigger (`aria-expanded`); focus moves into the content on open, and Esc or a click outside closes it and returns focus to the trigger. Name the content with `aria-label` or `aria-labelledby`.
