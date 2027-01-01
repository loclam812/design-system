# Design graph: DataTable

Given before this graph, so not asked again: `Table` stays presentation only, sorting and paging are the library's own
(no table engine), "many rows" means paging and not virtual scrolling, the first version has no row selection and no
rows that open, and a row opens its record through one `Link` on the cell that names it.

## 1. Job

Staff who look for one record among many, or compare records, sort a list by a column and page through it, on a desktop
and on a phone. Places:

- `apps/showcase/src/layouts/list-page.tsx`: orders, filtered and paged in the browser.
- `apps/showcase/src/examples/appointments/appointments-example.tsx`: today's appointments, with a loading and a failed
  state.
- A product list whose rows come from a server one page at a time. The repository has no such screen yet.

## 2. Existing pieces

- `Table`, `TableHead` with `sort`, `TableLoading`, `TableEmpty`: fit partly. They draw every state of the wide view and
  hold no order, no page and no phone view.
- `Pagination`: fits fully for the pages.
- `List` and `ListItem`: fit fully for the phone view, with one trap: when the page or the order changes, a `List` fades
  the old items out and moves focus, as if they had been removed.
- `FilterBar` and `ListLayout`: fit fully around it. Filters, the count and "Clear filters" stay there.
- `Select`: fits for sorting where there are no column headers.

What is missing is the part that joins them: one order and one page for both views.

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | short, long (wraps in the table), missing value, German | "Brandenburg Medizintechnik GmbH", "In Bearbeitung" |
| Count | 0 rows, 1, one page, many pages, 10,000 rows in the browser | "18 of 240 orders" |
| Container width | wide, below 760px, below 480px, 320px | 5 columns need about 590 to 640px in German |
| Order | ascending, descending; a column that does not sort | newest orders first |
| Data | first load, next page loading, empty after a filter, nothing yet, failed | the server is slow on page 7 |
| Where rows live | in the browser, on a server | 200 appointments, 80,000 orders |
| Interaction | rest, hover row, focus on a header, a link or a page button | Enter on "Placed" |
| Mode and theme | light, dark, `clinic` (32px controls), forced colors, reduced motion | |
| Input method | pointer, keyboard only, screen reader, touch | sorting with a thumb |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| first load | rows arrive | rows, sorted by the starting column, page 1 |
| first load | the request fails | failed |
| rows | press a header, or pick an order on a phone | rows in the new order, page 1 |
| rows | press the sorted header again | rows in the other direction, page 1 |
| rows | press a page (rows in the browser) | that page |
| rows | press a page or an order (rows on a server) | loading |
| loading | rows arrive | rows |
| loading | press another page or order | loading, for the last one pressed |
| loading | the request fails | failed, on the page that was asked for |
| failed | Retry | loading |
| failed | press another page or order | loading |
| rows | a filter leaves no row | empty after a filter |
| empty after a filter | Clear filters | rows, page 1, focus on the search |
| rows | a filter leaves fewer pages than the current one | the last page that exists |
| rows, wide | the container gets narrow | the same rows, order and page as a List, or scrolling sideways |

## 5. Distinct states

### rows, wide

```
┌──────────────────────────────────────┐
│ Order    Customer    Placed ↓  Total │ TableHead sort
│ ORD-1028 Brandenb…   28 Nov   1,310  │ Link on the ID
│ ORD-1027 Ana Weber   27 Nov      84  │
└──────────────────────────────────────┘
 18 of 240 orders          ‹ 1 [2] 3 … › Pagination
```

### rows, narrow, as a List

```
[ Placed: newest first             v ]  Select
 ORD-1028                            ›  ListItem, a link
 Brandenburg Medizin… · 28 Nov
 (In progress) 1,310.00 €               Badge, amount
 ------------------------------------
 ORD-1027                            ›
 18 of 240 orders      ‹ 1 [2] 3 … ›
```

### rows, narrow, scrolling

```
┌──────────────────────────┐
│ Order    Customer  Placed│→ the wrapper scrolls,
│ ORD-1028 Brandenb… 28 Nov│  as Table does today
└──────────────────────────┘
```

### loading

```
┌──────────────────────────────────────┐
│ Order    Customer    Placed ↓  Total │ headers stay
│ ▒▒▒▒▒    ▒▒▒▒▒▒      ▒▒▒▒       ▒▒▒  │ TableLoading,
│ ▒▒▒▒▒    ▒▒▒▒▒▒      ▒▒▒▒       ▒▒▒  │ one row per
└──────────────────────────────────────┘ row of a page
```

### empty after a filter

```
┌──────────────────────────────────────┐
│ Order    Customer    Placed ↓  Total │
│        No orders match these filters │ TableEmpty with
│            [Clear filters]           │ an EmptyState
└──────────────────────────────────────┘
 no Pagination, no count
```

### failed

```
┌──────────────────────────────────────┐
│ Order    Customer    Placed ↓  Total │
│        Could not load the orders     │ TableEmpty with
│               [Retry]                │ an EmptyState
└──────────────────────────────────────┘
 Pagination stays, so another page can be tried
```

Every other combination:

- loading, empty and failed on a phone: same as the List's own loading and `empty`, because the List already has both;
  the order Select stays above them.
- nothing yet (first use): same as today, an EmptyState in place of the whole table, because there is nothing to sort.
- one page: same as rows without the Pagination, because `ListLayout` already leaves it out.
- 10,000 rows in the browser: same as rows, because only the rows of one page are drawn.
- a column that does not sort: same as a plain `TableHead`, and it is not offered in the phone's Select.
- dark, `clinic`, forced colors: same as `Table` and `List`, because no new fill, border or text style is added.
- right-to-left: same as `Table` and `Pagination` inside DirectionProvider, which mirror already.

## 6. Hard cells

### 1. New piece, or reuse Table

Why hard: `Table` is presentation only by a confirmed decision, yet every list page repeats the same order and page code.

- a. A second component, `DataTable`, that draws a `Table` or a `List` and keeps the order and the page. Cost: two tables
  to choose from; a rule has to say which.
- b. A hook for the order and the page, and the product draws the `Table` itself. Cost: the phone view, the states and the
  focus stay in every product.
- c. Sorting and paging inside `Table`. Cost: breaks the confirmed rule.

Recommendation: a. The rule: "Rows that people sort or page are a DataTable. Selection with bulk actions, and rows that
open, are a Table."

### 2. Narrow: scroll sideways, or a List

Why hard: `Table` scrolls sideways on a phone, which was confirmed on 2026-11-30; a List is easier to read there but
loses the columns.

- a. Always scroll. Picture `2a-358`: three of the five columns are in view, and the amount and the status are not. Cost:
  people scroll for what they compare.
- b. Always a List. Picture `2b-358`: every value is in view, three lines per row. Cost: numbers cannot be compared down a
  column, and every product has to say what an item shows.
- c. The product says what an item shows, and then it is a List; without that it scrolls. Cost: two phone views, and a
  rule to choose.

Recommendation: c. The rule: "People who open or act on one record get a List. People who compare numbers across rows
keep the table, which scrolls."

### 3. The width where it changes

Why hard: five German columns need 590px with wrapping and 640px without much of it, and the library's own steps are 480
and 760px.

- a. Below 480px. Picture `3-table-480` and `3-table-560`: the status is cut off and the long customer takes three lines.
  Cost: a bad table between 480 and 640px.
- b. Below 760px. Picture `3-table-640` fits, with one name on two lines; `3-list-640` shows the same rows as a List.
  Cost: some tables of three columns would still have fitted.
- c. Where this table stops fitting, by measuring it. Cost: the view can change with the data on each page, and the server
  cannot draw the right one first.

Recommendation: b, measured on the container. It is a step the library already has, and it does not depend on the data.

### 4. What an item shows at its end

Why hard: on a phone the end of a `ListItem` moves under its text, so what lines up at the right edge falls apart there.

- a. Amount above status. Picture `4a-358`: the amounts start at different places over the badges, and an item is four
  lines high. Cost: looks broken.
- b. Status and amount in one line. Picture `4b-358`: both start at the left, three lines. Cost: the amounts do not line up
  under each other.
- c. Only the status at the end, the amount with the other text. Picture `4c-358`: a long name pushes the amount onto a
  line of its own. Cost: the amount is hard to find.

Recommendation: b, as the rule for what a product passes: "At most a Badge and one value, in one line, the Badge first."

### 5. Sorting without column headers

Why hard: a List has no headers to press, and the column and its direction are two choices.

- a. One Select whose options name both, "Placed: newest first". Picture `5a-358`: the order is always readable. Cost: two
  options per column, and the product words each one.
- b. A "Sort" button with a menu. Picture `5b-358`: small, at the end of the line. Cost: the current order is hidden until
  the menu opens.
- c. A Select for the column and a button for the direction. Picture `5c-358`. Cost: an arrow alone does not say whether ↓
  is newest or oldest, and two controls take the line.

Recommendation: a. It reads as words, for a screen reader too.

### 6. The next page is loading from a server

Why hard: a skeleton hides what people were reading; old rows that stay can be taken for the new page.

- a. Skeleton rows on every load. Picture `6a-760`: clearly not the old page. The columns move, because the skeleton does
  not know their widths: "Customer" jumps about 50px to the side. Cost: a flash on a fast server, and that jump unless
  the widths are held.
- b. Old rows, faded, until the new ones arrive. Picture `6b-760`: nothing moves. Cost: page 2 is marked while page 1 is
  still shown, faded text is under the contrast limit, and its links can still be pressed.

Recommendation: a, with one skeleton row per row of a page and the column widths held. `FilterBar` already says that a
slow server shows the table loading, so the library keeps one answer.

### 7. Loading failed

Why hard: `Table`'s graph puts an Alert above the table, and the trial stand-in puts the message inside it.

- a. An EmptyState with Retry in the table's body. Picture `7a-760`: the headers stay and the message is where the rows
  were. Cost: no rows at all, even when page 1 was fine.
- b. An Alert above the rows that were there. Picture `7b-760`. Cost: it says "could not load" above a full table, and the
  page number and the rows disagree.

Recommendation: a. It changes the line "product shows an Alert above the table" in `table/design-graph.md` for DataTable.

### 8. Pressing a header again

Why hard: `TableHead` can also show "not sorted", so a third press could turn the order off.

- a. Two directions, and always one sorted column. Cost: no way back to the order the server sent.
  `Placed ↓ → Placed ↑ → Placed ↓`
- b. Three steps, the third without an order. Cost: people who press once too often lose the order without knowing why.
  `Placed ↓ → Placed ↑ → Placed ⇅`

Recommendation: a. The product names the column and the direction to start with. Rows with no value come last in both
directions.

### 9. Where people are after changing the page

Why hard: on a phone the page buttons are under ten items, so the new page starts out of view.

- a. Nothing moves. Cost: people see the end of the new page first and scroll up each time.
- b. The top of the rows comes into view when it is not, and focus stays on the page button. Cost: a pointer has to come
  back down to press Next again.
- c. Focus goes to the first row. Cost: pressing Next twice with the keyboard no longer works, which `Pagination` promises.

Recommendation: b. On a desktop where the whole table is in view, nothing moves.

## 7. Decisions for design

1. A new component beside Table, and the rule that says which to use? Recommended: 1a.
2. On a phone: a List when the product says what an item shows, else scrolling? Recommended: 2c.
3. Change below 760px of its own width? Recommended: 3b.
4. The end of an item: Badge, then one value, in one line? Recommended: 4b.
5. Sorting on a phone: one Select that names the column and the direction? Recommended: 5a.
6. Loading the next page: skeleton rows, with the column widths held? Recommended: 6a.
7. Failed: an EmptyState with Retry in the table's body? Recommended: 7a.
8. Two directions, always one sorted column, empty values last? Recommended: 8a.
9. After a page change: the top of the rows comes into view, focus stays? Recommended: 9b.

Assumptions for the product owner:

- assumed: a page has 10 to 50 rows, and people do not choose how many.
- assumed: lists above 10,000 records come from a server that can sort and page; smaller ones may be sent whole.
- assumed: sorting by one column at a time is enough.
- assumed: the order and the page belong in the address, as the filters do, so a shared link shows the same rows.

Assumptions for the copy owner:

- assumed: an order reads "Placed: newest first", "Total: highest first", "Customer: A to Z"; in German "Bestellt am:
  neueste zuerst", "Summe: höchste zuerst", "Kunde: A bis Z".
- assumed: the failed state says "Could not load the orders" with "Retry"; in German "Aufträge konnten nicht geladen
  werden" with "Erneut versuchen".

Assumptions for the repo owner:

- assumed: names are compared by the rules of the page's language, so "Ä" stands beside "A" in German.
- assumed: both views are in the page and CSS shows one, so the server can draw it; a test finds each row twice.
