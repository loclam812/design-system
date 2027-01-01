# ContextualHelp

A ? after a field label or setting title that opens a short explanation, with at most one link.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/contextual-help/contextual-help.d.ts`.

Exports: `ContextualHelp`.

- Use it for an explanation people need now and then: what a value means, how it is counted, where to change it. One line everyone needs is the Field's help text; a label for an icon-only control is a Tooltip.
- Put it in FieldLabel's or SettingRow's `contextualHelp`, so it sits after the label, outside the `<label>`: the field keeps its own name and a label click still focuses the field.
- It opens on click, Enter or Space, never on hover. Focus moves into the panel; Escape returns it to the button; Tab out of the panel closes it.
- The panel holds a `title`, one to three sentences and at most one Link; no controls, images or lists. It is at most 280px wide and stays 16px inside the viewport.
- It stays enabled when its field is disabled, so it can say why. Opening one closes any other.
- Words come in `labels` (trigger).
- Accessibility: an icon button named "About <label>" (`labels.trigger`) opens a popover dialog named by its `title`; Enter, Space or a click opens it, focus moves into the panel, Escape returns focus to the button, and Tab or Shift+Tab out of the panel closes it and continues from the button; the ? icon is hidden; it stays enabled when its field is disabled.
