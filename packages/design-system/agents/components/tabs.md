# Tabs

Switches between views of one object without leaving the page.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/tabs/tabs.d.ts`.

Exports: `Tabs`, `TabsContent`, `TabsList`, `TabsTrigger`.

- Switch between views of the same object. Never for the steps of a flow.
- ← → move between tabs; Tab moves into the panel.
- In forced colors (Windows contrast themes) the focus outline is drawn inside the tab, so nothing clips or covers it.
- In forced colors (Windows contrast themes) only the active tab is underlined (in the disabled colour when it is disabled), over a line under the whole list.
- In forced colors (Windows contrast themes) a disabled tab is grey at full strength.
- Accessibility: Radix `tablist`, `tab` and `tabpanel`; the list is one Tab stop, ← → move between tabs (disabled ones are skipped) and Tab moves into the panel; the active tab has `aria-selected`.
