# Page layouts

Ready frames for a dashboard, a list page, a form page, a detail page and a settings page, plus main and side columns.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/page-layout/page-layout.d.ts`.

Exports: `ListLayout`, `FormLayout`, `DetailLayout`, `PageColumns`, `SettingsLayout`, `DashboardLayout`.

- **ListLayout**: Put a FilterBar alone in `toolbar` when the list has filters; a search with no filters is a SearchField that grows up to 320px. Below 480px the FilterBar folds its filters into "Filters (n)".
- **ListLayout**: Children are the Table. When a search or filter matches nothing, keep the Table and put a TableEmpty in its body; an EmptyState replaces the Table only when there is nothing yet (first use).
- **ListLayout**: Show `summary` and `pagination` only when there are rows; leave them out for an empty result.
- **ListLayout**: Accessibility: The layouts are plain structure with no landmark or role of their own (AppShell supplies `main`); the page title comes from the header's heading. FormLayout renders a native `form`, which is a landmark only when named with `aria-label`; its action bar is a group named "Form actions".
- **FormLayout**: Children are FormSections; the frame stacks them 24px apart in a column up to 768px wide.
- **FormLayout**: `actions` holds Cancel (`type="button"`) and one submit button; validation runs in JS, so the form sets `noValidate`.
- **FormLayout**: The frame fills its parent's height: the sections scroll above the ActionBar, which stays outside the scrolling area, so it never moves while the page scrolls or bounces. Make it the only child of a parent with a height, such as AppShell's main; put banners inside it, above the sections.
- **FormLayout**: A flow of several steps passes its Stepper in `stepper`, never among the children, so it always sits between the header and the step.
- **FormLayout**: In a flow, `leading` holds Cancel on every step (far left), and `actions` holds Back from step 2 and Next or the final Create (right). Cancel with nothing typed leaves the flow; with anything typed it asks "Discard …?" in an AlertDialog first, and so does in-app navigation (a router blocker such as react-router `useBlocker`). Closing the tab with anything typed gets the browser's own prompt (`beforeunload`).
- **FormLayout**: After the final step, go to the record the flow created, with a success toast, and move focus to its heading. The current step lives in state, not the URL, while the values live in memory.
- **DetailLayout**: Children are Tabs, with one Card, one Table or PageColumns per tab body; a record with one part skips the Tabs.
- **DetailLayout**: Safety-critical information goes in `alerts`, above the tabs, never inside one. At most two Alerts; they stack 16px apart.
- **DetailLayout**: Keep the record identifiers that lists show in the header meta, and always give a breadcrumb back to the list.
- **DetailLayout**: While loading, show Skeletons in the shape of the header and two cards, with a `role="status"` text for screen readers; not found, forbidden and errors render a StatePage instead of the frame.
- **PageColumns**: Use it for a detail tab with a summary, or the Card widgets of a dashboard: the main content in children, short facts in `aside`.
- **PageColumns**: A Table needs 560px, more than the main column has below about 1060px: put a Table in the full row, never in a column.
- **PageColumns**: Below 768px the columns stack with the main column first.
- **PageColumns**: Each column stacks its Cards 16px apart.
- **SettingsLayout**: Each change applies at once and is confirmed with a toast; there is no form and no Save button. A failed save puts the control back and shows `toast.error` with the reason.
- **SettingsLayout**: Up to four groups: one FormSection each, on one page. From five groups: Tabs as children, each TabsContent holding FormSections with no extra heading, and the selected tab kept in the URL.
- **SettingsLayout**: Each row is a SettingRow with one control in FieldControl; a control the person may not change is disabled, and its description says why.
- **SettingsLayout**: Keep destructive or irreversible actions off the settings page.
- **DashboardLayout**: `stats` is one Card with `<DescriptionList layout="stacked">` of 2 to 6 figures; each figure may carry a `change` with its `tone` and one `action` link to its list.
- **DashboardLayout**: Children are the widgets, each a Card with a title: a Table widget takes the full row; Card widgets without a Table sit side by side in PageColumns.
- **DashboardLayout**: A widget that fails shows its message and a Retry button inside its own Card; the rest of the page stays. Only when everything fails does a StatePage replace the frame.
- **DashboardLayout**: A widget with nothing to show holds an EmptyState with one way forward, never a blank Card.
- **DashboardLayout**: A figure's shape over time is a Sparkline in its DescriptionItem `chart`; a trend widget is a LineChart, a comparison a BarChart, each in its own Card.
