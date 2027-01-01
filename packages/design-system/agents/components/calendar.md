# Calendar

The month grid behind the date pickers, for single dates or ranges.

Props: the JSDoc in `node_modules/baseplate-ui/dist/components/calendar/calendar.d.ts`.

Exports: `Calendar`.

- The week starts on Monday.
- Pass a `locale` from `react-day-picker/locale` to localise the month and weekday names and the words read out ("Today", "selected", the month arrows); a plain date-fns locale leaves those words in English. The week start stays Monday unless `weekStartsOn` is set.
- Selected values are local calendar dates (midnight in the user's time zone). Never serialise them with `toISOString()`; use `toLocalDateString` from date-picker.
- Inside DirectionProvider in right-to-left, the grid, the arrow keys and the month chevrons mirror.
- A month arrow that stops at `startMonth` or `endMonth` is faded and does not answer the pointer.
- Today has a dot under the number (light on a filled day, dark inside a range), the selected day a primary fill, and days outside the month are muted.
- In forced colors (Windows contrast themes) today keeps its dot, and the month and year dropdowns keep a focus outline.
- In forced colors (Windows contrast themes) selected days are filled, a range as one band; an unavailable selected day has a grey edge, which stays under keyboard focus.
- In forced colors (Windows contrast themes) an unavailable day is grey at full strength; a day outside the month keeps the text colour, since it can be picked.
- In forced colors (Windows contrast themes) the arrows take the text colour around them, and an arrow that stops is grey at full strength.
- Accessibility: A `grid` named by its month and year, each day a button named by its full date in the locale, with the visible number as a word ("Monday, October 26, 2026") so voice control can say it; the grid is one Tab stop, arrow keys move by day and week, Home moves to the start of the week and PageUp or PageDown to another month (arrows mirror in right-to-left); the previous and next month buttons are named and their chevrons are hidden from assistive tech.
