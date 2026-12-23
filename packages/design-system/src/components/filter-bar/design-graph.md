# Design graph: filter bar

## 1. Job

People on a list page narrow many records down to the ones they need (by status, owner, date or category), see
at a glance which filters are on, and take any of them off again in one click. Places:

- `apps/showcase/src/layouts/list-page.tsx`: the orders list filters by status (one of), category (any of) and
  order date (a range), next to the search it has today.
- `apps/showcase/src/examples/appointments/appointments-example.tsx`: appointments filter by status, doctor and
  date.
- `apps/showcase/src/layouts/split-page.tsx`: the support queue filters by priority and assignee; the SplitLayout
  rules already say what happens to the open record when a filter hides it (assumed).

## 2. Existing pieces

- `ListLayout` `toolbar` slot: fits partly. It places the search first (up to 320px) and lets filters follow and
  wrap, but it has no idea which filters are on, no Clear all, and below 480px every filter just shares one row.
- `SegmentedControl`: fits for 2-5 statuses of one field, as the list recipe uses it today; it does not show
  several filters, and it takes a full row at 320px.
- `Select`, `MultiSelect`, `Combobox`, `DateRangePicker`: fit as the inside of one filter, but each is a form
  field with a label above it; in a toolbar they would need hidden labels, and a MultiSelect's chips grow the bar
  taller with every pick.
- `Sheet`: fits for a full set of filters on a narrow screen; too heavy for one filter on a wide one.
- `Badge`: wrong as a removable chip; it has no button and no focus.
- `InputGroup` with `InputGroupIcon` and `InputGroupClear`: fits fully for the search and stays as it is.

The toolbar fits partly, so the first hard cell is "a new piece or the ListLayout toolbar with existing fields".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Filter kind | one of (status), any of (category, owner), a date range | "Status: Shipped", "Category: Shoes, Bags", "Nov 1 – Nov 30" |
| Count | 0 filters on, 1, all of them; 2-5 filters offered | "Clear all" only from 1 |
| Options per filter | 2-5, about 10, 50+ needing search | 40 account managers |
| Content | short value, several values, German length | "Kategorie: Schuhe, Taschen, Accessoires" |
| Container width | wide, below 760px, below 480px, 320px | the split view's 320px list pane |
| Data | client-side (instant), server-side (results load), options loading, options failed | owners fetched from a server |
| Result | some rows, zero rows | "No orders match these filters" |
| State kept | in the URL, lost on reload | a shared link opens the same filtered list |
| Input method | pointer, keyboard only, screen reader, touch | removing a filter without a mouse |
| Mode and theme | light, dark, tenants | tokens only |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| any | open a filter | focus moves to its search, or to its list of options when it has none; ↑ ↓ and Enter pick |
| a filter open without a search | Tab | focus stays in the popover: on the list, or between the list and Clear |
| no filters | open a filter, pick a value | that filter shows its value; the list updates; Clear all appears |
| a filter on | open it again, change the value | the filter shows the new value; the list updates |
| a filter on | its × | the filter is off; focus moves to its trigger; the list updates |
| filters on | Clear all | every filter and the search are off; focus moves to the search |
| filters on | the list has zero rows | the table shows TableEmpty "No … match these filters" with Clear filters |
| options loading | options arrive | the list of options shows and takes focus if it was waiting in the popover |
| options loading | the request fails | the filter's list shows an inline error with Retry; other filters still work |
| server results loading | results arrive | the table shows them; the bar never locks while it waits |
| any | reload or open a shared link | the same filters are on (from the URL) |
| below 480px, any | Filters (n) | a Sheet with every filter; changes apply at once; "Show n results" closes it |
| Sheet open | Esc, X, "Show n results" | the Sheet closes; focus returns to Filters (n) |

## 5. Distinct states

### wide, no filters on

```
[🔍 Search orders     ] [Status ▾] [Category ▾] [Date ▾]
InputGroup              filter triggers (outline Buttons)
```

### wide, filters on

```
[🔍 Search orders     ] [Status: Shipped ×] [Category: Shoes +1 ×]
[Date ▾]  Clear all
          filled trigger shows the value; × removes it
```

### a filter open

```
[Category: Shoes +1 ×]
┌──────────────────────┐
│ 🔍 Search categories │  only from about 8 options
│ ☑ Shoes              │
│ ☑ Bags               │
│ ☐ Accessories        │
│ 2 selected · Clear   │  same footer as MultiSelect
└──────────────────────┘  Popover
```

### options failed

```
┌──────────────────────┐
│ Could not load owners│
│ [Retry]              │
└──────────────────────┘
```

### zero results

```
[🔍 shoes ] [Status: Delivered ×] Clear all
┌─────────────────────────────────────┐
│ No orders match these filters        │  TableEmpty + EmptyState
│ [Clear filters]                      │
└─────────────────────────────────────┘
```

### below 480px

```
[🔍 Search orders              ]
[Filters (2)              ]  Clear all
          one Button with the count
```

### below 480px, Sheet open

```
Filters                          ×
Status    (●) All ( ) Pending …        RadioGroup
Category  ☑ Shoes ☑ Bags ☐ …           Checkbox list
Date      [Nov 1 – Nov 30      ]       DateRangePicker
──────────────────────────────────
Clear all            [Show 12 results]  Sheet footer
```

Other combinations:
- server-side results: same as filters on; the table shows its own loading, the bar stays usable.
- all filters on: same as filters on, wrapped onto a second row when wide.
- German length: same as filters on; a trigger truncates its value at about 24 characters and shows "+n".
- dark mode, tenants: same as each state above; tokens only.
- keyboard only: same states; every trigger, × and Clear all is a Tab stop.

## 6. Hard cells

### 1. A new piece or the ListLayout toolbar with existing fields

Why hard: the toolbar plus Select and MultiSelect almost works, and a new piece costs a name.

- a. A `FilterBar` that fills the toolbar slot: the search, one trigger per filter that shows its value and a ×,
  Clear all, and the narrow-screen Sheet. Cost: one more component, and each filter kind needs its own popover.
- b. A recipe only: Select and MultiSelect in the toolbar with hidden labels, plus a rule. Cost: chips grow the
  bar, no Clear all, every product rebuilds the narrow layout differently, which is the drift this library exists
  to stop.

Recommendation: a.

### 2. When a filter applies

Why hard: instant feels fast but can fire many server requests; an Apply button is safe but slow.

- a. At once: each pick updates the list; the search waits about 300ms after typing stops.
- b. Apply per filter: a popover holds its picks until Apply. Cost: one more click per filter; people forget it.
- c. One Apply for all filters (in a Sheet). Cost: slowest, and the list does not show what each pick does.

Recommendation: a. A product with a slow server shows the table loading; the bar never waits.

### 3. How a filter that is on shows

Why hard: people must see which filters are on and remove each fast, without the bar growing.

- a. The trigger itself becomes the chip: "Status: Shipped ×", filled; several values read "Shoes +1". Cost: the
  × sits inside the trigger and needs its own Tab stop.
- b. Fixed triggers, plus a second row of chips under the bar. Cost: the same filter shows twice; the bar grows a
  row.
- c. "+ Filter" adds a filter from a menu, and only active filters show (as chips). Cost: hides what can be
  filtered; better for 10+ filters, which no screen here has.

Recommendation: a. c can come later for products with many filters.

### 4. Below 480px

Why hard: three triggers and a search do not fit in 320px, and wrapping makes a tall, ragged block.

- a. The search keeps its row; the filters fold into one "Filters (n)" Button that opens a Sheet with every filter
  as a normal field, applied at once, closed by "Show n results". Cost: one more tap to reach a filter.
- b. The triggers scroll sideways in one row. Cost: hidden filters, poor with a keyboard.
- c. Everything wraps. Cost: up to three rows before the list starts.

Recommendation: a.

### 5. Where the state lives

Why hard: filters must survive a reload and a shared link, but the library does not know the router.

- a. The bar is controlled: the product passes the values and keeps them in the URL (search params). A rule says so.
- b. The bar writes the URL itself. Cost: ties the library to one router and one URL format.

Recommendation: a.

### 6. Which filter kinds

Why hard: every kind is a new popover to build and keep right.

- a. Three kinds: one of (a list of options, a radio list), any of (a checkbox list with search from about 8
  options), a date range (DateRangePicker's calendar and presets). Cost: a number range or a toggle waits.
- b. Those three plus a slot for any custom content. Cost: the custom slot is where consistency leaks out.

Recommendation: a.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01: every recommendation and assumption below, as written.

1. A new `FilterBar` in the ListLayout toolbar slot. Recommended: 1a.
2. Filters apply at once; the search waits about 300ms. Recommended: 2a.
3. An active filter's trigger becomes its chip ("Status: Shipped ×"); several values read "+n". Recommended: 3a.
4. Below 480px the filters fold into "Filters (n)", which opens a Sheet applied at once, closed by "Show n
   results". Recommended: 4a.
5. The product keeps the values in the URL; the bar is controlled. Recommended: 5a.
6. Three filter kinds: one of, any of (search from about 8 options), date range. Recommended: 6a.
7. Clear all shows from one active filter and clears the search too; removing a filter moves focus to its
   trigger, Clear all moves it to the search. Assumed.
8. Results and their count stay in ListLayout's `summary` and the Table (TableEmpty with Clear filters); the bar
   shows no count of its own except "Show n results" in the Sheet. Assumed.
9. A filter whose options load from a server shows loading and an inline error with Retry inside its popover.
   Assumed.
10. Demos: the orders list (status, category, date), the appointments example (status, doctor, date), and the
    support queue's priority and assignee. Assumed.
