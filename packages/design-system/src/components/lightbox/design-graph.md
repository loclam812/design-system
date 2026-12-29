# Design graph: lightbox

## 1. Job

People look through a set of pictures in a grid, open one as large as the screen allows, and step to the next without
going back. Uploading, editing, reordering and selecting pictures are out of scope. Places:

- `apps/showcase/src/layouts/detail-page.tsx`: the Documents tab, one line of text today, becomes a grid of pictures and
  clips on the record (assumed; the MediaThumbnail graph names the same place).
- `apps/showcase/src/layouts/split-page.tsx`: a ticket shows the few pictures the customer sent (assumed).
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: scanned pages to read, as pictures, in the
  Documents tab (assumed; it lists PDF files today, and a PDF does not open in the viewer).

## 2. Existing pieces

- `MediaThumbnail`: fits fully as one tile: crop, caption (its title), play mark, loading, failed, removed, link or
  button. Its rules say it is not a grid, "List and plain layout do those", and that what opens is the product's.
- `Dialog`: fits partly. Right behaviour (modal, Escape, scrim, focus returns), wrong box: at most 560px wide with 20px
  padding, so a 16:9 picture is at most 518 × 291px; no stepping. A larger size: hard cell 1, option c.
- `Sheet`: does not fit: a side panel for one item's details. `FileUpload`: neither: rows with a file icon, no picture.
- `Card`: fits as the frame around the grid. `ScrollArea`: not for the grid (the main content never gets a second
  scrollbar); fits the open caption, a bounded, named region that the keyboard can scroll.
- `List`: does not fit a grid (rows, one Tab stop, ↑ ↓). Its "about 20, then Show more" and its focus rules do fit.
- `Pagination`: does not fit in the viewer: 7 numbered slots for "one further". Its ends are the pattern: Next is
  disabled there, and focus moves on when the pressed button becomes disabled. For the grid: hard cell 2.
- `Button`, `ButtonGroup`, `Tooltip`, `DropdownMenu`: fit: icon buttons with tooltips, a pair, a ⋯ menu.
- `Skeleton`, `Spinner`, `EmptyState`: fit: a known shape loading, an unknown one, and a grid with no pictures.

No piece fits fully: hard cell 1. This graph covers both the grid and the viewer; it recommends **one** new piece, the
viewer, and a rule for the grid.

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 0, 1, 2 to 24, hundreds | one picture in a ticket; 240 on a record |
| Place in the set | first, middle, last, only one, not fetched yet | "1 of 12"; the 25th when the grid shows 24 |
| Picture shape, size | wide 16:9, tall 9:16, square, very long; fitted, full size | a scan, a phone picture, a panorama |
| Item | picture, video, video still being made or failed | a clip between two pictures |
| Data | the set: loading, failed, none, more, more failed; a picture: not fetched, loading, shown, failed, removed | a file deleted by someone else |
| Caption | none, short, long, German length | "Reader on a table"; four sentences |
| Actions; way in | none, one, several; from its thumbnail, by its address | Download, Share; a link sent by a colleague |
| Interaction | rest, hover, focus-visible, pressed, disabled (previous, next at an end) | never read-only |
| Container width | wide, below 760px, below 480px, 320px; also low: under 400px high | a phone held sideways; 400% zoom |
| Input method | pointer, keyboard, screen reader, touch | no field, so the 16px text rule does not apply |
| Mode and theme | light, dark, three tenants, forced colors, reduced motion, right-to-left | |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| grid loading, failed, none | as in the MediaThumbnail graph | grid; Retry; EmptyState |
| grid, more exist | Show more | the button shows loading; the new tiles follow; focus moves to the first new one, as in List |
| Show more loading | the request fails | more failed: the tiles stay; the button keeps focus, says Retry, and loads again when pressed |
| grid | click, tap or Enter on a thumbnail (Space too on a button) | viewer on that picture; the page behind does not scroll |
| any page | the address of a picture is opened | the grid's page with the viewer open on it |
| viewer | next, → or a swipe towards the start (previous, ← or towards the end) | the next (previous) picture, whatever state this one is in; focus stays; the place is announced |
| viewer, last (first) picture | next (previous) | nothing: the button is disabled, a swipe springs back |
| viewer | a step or an address leads to a picture whose data is not here | not fetched yet; then picture loading, or failed |
| any control in the viewer has focus | it is disabled or leaves (› at the end, Retry, a player's Play) | focus moves to the place, "12 of 12" (hard cell 9); with no place, to the viewer |
| shown, larger than the stage | zoom button | full size, centred; a drag or the arrow keys scroll it; the button again, or ‹ ›, brings back fitted |
| viewer | Escape, ✕, a click on the empty space, browser Back | closed; focus on the thumbnail that opened it (by picture: Safari does not focus a clicked button) |
| ⋯ menu or tooltip open in the viewer | Escape | only that closes |
| viewer | an action opens a Dialog (Share) | it lies on top and has Escape and the arrow keys; after it, focus is on the action, or on ⋯ if it was in the menu |
| closed | the thumbnail is gone, or never opened it (an address) | focus on that picture's tile or its neighbour, else the heading above the grid |
| picture loading | it loads, or fails | shown, in the same place and size, no fade; or failed |
| failed | Retry | not fetched yet or picture loading, whichever failed |
| shown | the picture is removed | removed; caption, zoom and actions leave |
| removed | next, previous | the neighbour; the removed one leaves the set and the total drops by one |
| removed, it was the only one | close | EmptyState in the grid's place, focus on it |
| caption cut | Show more | caption open; Show less, or a step, closes it |
| video in the viewer | next, previous, close | the video stops; coming back does not start it |

Polite status messages, since Spinner and Skeleton are silent: "Loading" (after 300ms), "Could not load this picture"
(again when a Retry fails), "No longer available", "Could not load more".

## 5. Distinct states

### grid, more to come
```
┌──────────────┐ ┌──────────────┐  MediaThumbnail tiles in a plain grid:
│   (picture)  │ │▶ 26 s        │  2 per row, 3 from 480px, 4 from 760px
└──────────────┘ └──────────────┘  of its container; 12px gap
Reader on a      Setting up the    the tile's title, optional; one
table            reader            shape for all: square when mixed
[ Show more ]  24 of 240           Button outline; gone when all are here
```
### viewer, wide
```
┌──────────────────────────────────────┐ full window, `surface`
│ [‹][›] 3 of 12          [⊕][⤓][↗] [✕]│ pair, place, zoom, actions, close
├──────────────────────────────────────┤ 1px `border`
│          ┌────────────────┐          │ stage: `surface-2`, 16px padding
│          │   (picture)    │          │ whole picture, never cropped,
│          └────────────────┘          │ 1px `border` around it
├──────────────────────────────────────┤
│ Reader on a table                    │ title, any longer text: 2 lines kept
└──────────────────────────────────────┘
```
### viewer, below 480px
```
│ [‹][›] 3 of 12  [⋯] [✕]│  zoom and actions in a DropdownMenu
├────────────────────────┤
│▒▒▒▒▒▒ (picture) ▒▒▒▒▒▒▒│  no side padding; a swipe steps
├────────────────────────┤
│ Reader on a table      │  bars also pad the phone's safe areas
```
### full size
```
│ [‹][›] 3 of 12          [⊖][⤓][↗] [✕]│ icon and name change: "Fit to screen"
│▒▒▒▒▒▒ (part of the picture) ▒▒▒▒▒▒▒▒▐│ the stage scrolls both ways
```
### long caption, open
```
│          (picture, same size)        │ grows over the stage, solid `surface`,
├──────────────────────────────────────┤ at most half the height, then scrolls
│ The reader after the second cleaning…│ (`ScrollArea`)
│ …                         Show less  │ closed: 2 lines, then "Show more"
```
### picture loading
```
│ [‹][›] 3 of 12 ◌        [⊕][⤓][↗] [✕]│ Spinner after 300ms, in the bar
│          │ (small, soft)  │          │ the thumbnail's own file at the final
│          └────────────────┘          │ size; with none, a Skeleton of it
```
### not fetched yet
```
│ [‹][›] 25 of 240                  [✕]│ named "Picture 25 of 240"; no caption,
│                  ◌                   │ zoom or actions; by an address no
│                                      │ place and no ‹ › until the total comes
```
### picture failed
```
│                  ⚠                   │ icon `danger`, words `fg`
│     Could not load this picture      │
│               [Retry]                │ Button outline sm; bars stay
```
### removed while open
```
│ [‹][›] 3 of 12                    [✕]│ no zoom, no actions, no caption
│                  ⊘                   │ icon `fg-muted`, words `fg`
│         No longer available          │ never the old picture
```
### a video among the pictures
```
│ [‹][›] 4 of 12 [⋯] [✕]│ the viewer's bars and caption, no zoom
│ ▒▒▒▒▒▒ (video) ▒▒▒▒▒▒▐│ the product's VideoPlayer on the stage; the
│  ━━●──╷───  [⏸][♪]   ▐│ video is at most 75% of the stage high, so
│ 0:00  Unpacking      ▐│ its bar is in view. Its list is beside it from
│ 1:12▶ Reader on      ▐│ 688px, else below, where the stage scrolls
```

Other combinations:
- grid loading, failed, none; a tile's hover, focus, pressed, broken still: same as the MediaThumbnail graph because the
  tiles are MediaThumbnails; its 5a (one cropped shape per group) stands, and the viewer shows the whole picture.
- more failed: same as more to come because only the button changes, to Retry with "⚠ Could not load more".
- failed before its data came: same as picture failed because only the caption, zoom and actions are missing too.
- first or last picture: same as wide because only ‹ or › is a disabled Button, still in its place.
- tall picture on a wide screen, wide on a tall one, a panorama: same as wide because only the empty stage around the
  picture changes: at 1440 × 900px a 9:16 picture is about 425 × 756px, on a 390px phone a 16:9 one 390 × 219px.
- one picture: in the grid same as the MediaThumbnail graph (4a); in the viewer same as wide without pair, place, swipe.
- a video being made, failed or removed: same as a video among the pictures because the player draws these states; the
  first two keep the caption and stay in the count, or "3 of 12" would jump.
- a tall video, a low window: same as a video among the pictures because the 75% counts from the stage: at 768px high
  that is 624px, and 468px of video with its 72px bar fit. A stage under 288px scrolls.
- no caption, a picture no larger than the stage: same as wide because only the bottom bar is empty (it goes when no
  picture has a caption), or only the zoom button leaves.
- the address of a picture that does not exist: same as removed because only the place and the pair are missing.
- 320px: same as below 480px because the pair, "128 of 240", ⋯ and ✕ need about 270px (estimated). Under 400px high the
  caption keeps one line instead of two, which leaves a stage of about 165px at 320 × 256px.
- hover, pressed, focus-visible: same as rest because only the Buttons react, with their own look and `focusRing`. The
  place shows that ring when focus lands on it; the viewer itself shows none, as Dialog.
- dark, tenants: same as each state because of tokens; pictures are not dimmed; buttons are 36px, 32px in `clinic`.
- forced colors: same as each state because bars and Buttons have real edges, a disabled one is grey, and failed and
  removed are an icon with words. Reduced motion: same because only the fade and the slide after a swipe go.
- right-to-left: same as each state because it mirrors: the pair sits right, chevrons flip, ← is next, the swipe turns
  round, "3 of 12" keeps its order; the picture itself is never mirrored.

## 6. Hard cells

### 1. One new piece, two, or reuse Dialog
Why hard: the grid is nearly there already, the viewer is not, and they are always used together.
- a. One new piece, the viewer; the grid is a rule and a demo: `[MediaThumbnail × n] → [viewer]`. Cost: products write
  the grid's columns, and its focus after Show more and after a removal.
- b. Two pieces: `[grid piece] → [viewer]`. Cost: a second piece whose own part is a few classes and two focus moves; it
  reverses "no grid piece", confirmed for MediaThumbnail on 2026-12-28.
- c. Dialog gets a whole-window size, products fill it: `[Dialog: picture, ‹ ›]`. Cost: that size turns off Dialog's
  padding, corner X and scrolling, and each product still builds stepping, swipe, messages and picture states.
- Recommended: a, on Dialog's base (modal, focus return) as Sheet is, so that is not written twice. Of the systems read
  only Atlassian has a viewer, a piece of its own too. The wide Dialog in the `video-player` graph (14a) is for one
  video on its own; the viewer does not use it, so 1a and that 14a go together. Take b once two products copy the same grid.
### 2. How hundreds of pictures arrive in the grid
Why hard: 240 tiles at once are 240 Tab stops; loading in small steps is many clicks.
- a. 24 at first, then "Show more" brings 24: `[tiles] [Show more] 24 of 240`. Cost: nine clicks to the last of 240.
- b. `Pagination`: `‹ 1 2 3 … 10 ›`. Cost: a step in the viewer crosses a page, and closing lands on another page.
- Recommended: a, as in List and the MediaThumbnail graph. 24 fills whole rows of 2, 3 and 4.
### 3. Where next stops
Why hard: the set has two ends, and the grid may have loaded only a part of it.
- a. At the real ends; the place counts the whole set: `[‹][›] 24 of 240`, and next on the 24th fetches the 25th. Cost:
  the product must know the total and load ahead; a slow page shows as "not fetched yet", a failed one as failed.
- b. It wraps: `12 of 12 › 1 of 12`, the default in PhotoSwipe (not under 3) and yet-another-react-lightbox. Cost:
  people start over without noticing, and "previous" from the first of 240 needs one nobody loaded.
- Recommended: a. Pagination stops at its ends too. The next 24, fetched by stepping past the 24th, are in the grid
  after closing; pictures reached from an address further on are not (decision 21), so the grid never has a hole.
### 4. An address per picture, or only state
Why hard: a link can be shared and Back closes it, but every step could fill the history.
- a. Each picture has an address, each thumbnail is a link: `/record/7/pictures/3`. Opening adds a history entry, a step
  replaces it, so one Back closes, as ✕ and Escape do (to the grid's address when a link led here). Cost: router work.
- b. Only state, thumbnails are buttons: `[picture] → open`. Cost: Back leaves the whole page, which hurts most on a
  phone, and "look at picture 3" cannot be sent.
- c. As a, but each step adds an entry: `Back, Back, Back…`. Cost: after 20 pictures, 20 times Back.
- Recommended: a, with b allowed where a picture has no lasting place (a message not sent yet). The MediaThumbnail graph
  asks for an address in a List (10a); this extends it to the grid.
### 5. What the picture sits on
Why hard: "as large as fits" wants the whole window, "closes by the backdrop" wants some page left around it.
- a. The whole window, solid: `surface` bars, `surface-2` stage; the empty stage is the backdrop: `│░░(picture)░░│`.
  Cost: the page is hidden; a picture can leave no stage to click, or, on a phone, so much that a stray tap closes (19).
- b. A panel with a 16px margin on the `scrim`, whole window below 480px: `▒│(picture)│▒`. Cost: two layouts.
- c. Always dark: `█(picture)█`. Cost: dark mode is set on the root only, so new tokens for one piece, in three tenants.
- Recommended: a. Bars on a solid token are readable on any picture; the scrim is not (MediaThumbnail, 2c). A backdrop
  click closes in Atlassian and Fluent, by default not in yet-another-react-lightbox; a drag never counts as one here.
  Reply "page" to see a, b and c on pictures first.
### 6. Where previous and next sit
Why hard: people expect them at the sides, where a narrow screen has no room and the empty space closes the viewer.
- a. In the top bar beside the place, at every width: `[‹][›] 3 of 12`. Cost: a longer way for a mouse on a wide screen.
- b. At both sides of the picture: `‹ (picture) ›`. Cost: at 320px two 36px buttons cover the picture or take a fifth of
  its width, a near miss closes the viewer, and they lie over a video's controls.
- Recommended: a. They never move, never cover the picture, and → and a swipe are faster anyway. Material 3 also keeps
  arrows out of and away from a carousel; Fluent and the lightboxes read do use chevrons.
### 7. Zoom
Why hard: scans need it (fitted, 11pt text of an A4 page is about 10px high at 1440 × 900px, 7px on a 390px phone), but
swipe and arrow keys want the same gestures. A browser's page zoom is no help: a fitted picture stays fitted.
- a. None of our own; the product adds "Open original": `[↗]`. Cost: a rule to remember, and reading leaves the viewer.
- b. Two sizes, fitted and full, by a Button: `[⊕]` / `[⊖]`. Cost: a state where arrow keys and drags scroll, not step.
- c. Free zoom by pinch, wheel and buttons: `[−][+]`. Cost: a gesture engine or a new dependency, and the most to test.
- Recommended: b, since one of the three places is for reading. No double tap: beside the picture its first tap closes.
  The browser's own pinch should keep working, a swipe then moving the page (assumed: check on an iPhone).
### 8. A video among the pictures
Why hard: a player has its own arrows, swipes, height and full screen, and the viewer uses the same ones.
- a. The same viewer; the player sits on the stage: `[‹][›] 4 of 12 / VideoPlayer`. Cost: a hand-over both must keep:
  - ← →: the player's on its seek bar, volume bar and menu; the viewer's elsewhere, on the player's Play too.
  - Room: the player's 75% limit counts from the stage, not the window. An open caption makes the stage lower instead of
    covering the player's bar.
  - Swipe: steps, except when it starts on the player's controls. Escape: leaves full screen first, then closes.
  - Stepping or closing stops the video; stepping onto it never starts it. If its thumbnail's click starts it is for the
    `video-player` graph, as are its poster, captions and all its states, being made and removed included.
- b. Videos open on their own: `▶ → player page`. Cost: the viewer must skip them, so its count does not match the grid.
- Recommended: a. One set, one count.
### 9. Focus and what is heard
Why hard: the first control is "Previous", the least likely wish, and a screen reader does not notice a new picture.
- a. Focus on the viewer itself: "Reader on a table, 3 of 12, dialog". A step leaves focus alone; a polite message says
  "4 of 12, Setting up the reader". Cost: no control is marked at first; Tab goes to the pair.
- b. Focus on ✕, as Carbon does without a form: `[✕]`. Cost: Enter closes at once, and ✕ is the last thing in the bar.
- c. Focus moves to each new picture: `(picture)`. Cost: next twice means going back to the button, against APG and WAI.
- Recommended: a; the APG dialog page suggests a static element at the top for large content, and this is close to it.
  When the focused control goes, focus moves to the place, as in Pagination to the current page: the ring stays visible,
  Enter does nothing. Name and messages use the short title, else the picture's description, else "Picture", never the
  longer text. A picture is described once: silent when its title already does that.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.

Revised by the owner on 2026-12-29, before the first release. These replace 5a and 6a and restyle 10a and 17a; the
sketches of section 5 keep their content, without the two bars. Everything else stands.

- 5c. The viewer is dark in light mode and in dark mode alike: one solid dark backdrop over the whole window, and the
  picture on it with no frame and no bars. The empty space still closes it.
- 6b. Previous and next are round buttons that float at the middle of the start and the end edge, at every width. On
  a narrow window they lie over the edges of the picture. They show only with two or more pictures.
  With a video in a window under 760px the pair sits beside the place instead, since over the player it took the
  presses meant for its buttons.
- The place is a pill at the bottom centre, only with two or more pictures.
- Close and the actions, zoom included, are round buttons that float in the top end corner. 17a stands: below 480px
  two or more are in a ⋯ menu.
- 10a stands: the caption keeps its lines under the picture, on the backdrop, with no bar and no border.

```
+--------------------------------------+
|                      (zoom) (dl) (X) |
|                                      |
| (<)        +------------+        (>) |
|            |  picture   |            |
|            +------------+            |
|              ( 3 of 12 )             |
| Title                                |
| Two lines of text…         Show more |
+--------------------------------------+
```

1. New pieces? Recommended: 1a, one, the viewer, on Dialog's base; the grid is a rule and a demo of MediaThumbnails.
2. Hundreds in the grid? Recommended: 2a, 24, then "Show more" by 24.
3. Where does next stop? Recommended: 3a, at the real ends, counting the whole set.
4. Address or state? Recommended: 4a, an address each; one Back closes; state only where no lasting address exists.
5. What is behind the picture? Recommended: 5a, the whole window, solid; the empty space closes ("page" shows it).
6. Previous and next? Recommended: 6a, in the top bar beside the place, at every width.
7. Zoom? Recommended: 7b, a button for fitted or full size, since scans are read here; no free zoom.
8. A video among them? Recommended: 8a, the VideoPlayer on the same stage; there its 75% counts from the stage.
9. Focus and messages? Recommended: 9a, focus on the viewer; each step, wait and failure is announced.

Smaller choices, "a" recommended:

10. A long caption: a. two lines always kept, so no picture jumps, and "Show more" opens the rest over the stage; b. the
    whole caption, and the picture shrinks; c. beside the picture when wide, a second layout.
11. While it loads: a. the small picture, stretched, and one neighbour each side loaded ahead; b. a Skeleton that flashes.
12. Removed while open: a. "No longer available" until the person steps or closes; b. the next picture takes its place,
    under a pointer about to press Download; c. the viewer closes, and nobody learns why.
13. Focus after closing: a. the thumbnail that opened it, as asked; b. the one last seen, which moves the page.
14. Failed: a. "Could not load this picture" and Retry; b. no Retry, as on a thumbnail, though here it is all there is.
15. A small picture: a. never larger than its own size; b. stretched to fit, so it looks soft.
16. Motion: a. a fade on opening, a 200ms slide after a swipe, other steps at once; b. every step slides, slower.
17. Zoom and actions below 480px: a. in a ⋯ menu, a single one stays a Button; b. at most one, the rest left out.
18. Swipe down to close: a. no, Back and ✕ do it; b. yes, as in PhotoSwipe, one more gesture to tell apart.
19. The empty space closes: a. by mouse and by touch, as asked; b. by mouse only, so no stray tap closes; c. never.
20. Next had focus and the end is reached: a. focus on "12 of 12"; b. on previous, where one more Enter steps back.
21. Closed after an address past the first 24: a. the grid shows its 24; b. it loads up to that picture, 140 at once.
22. Columns: a. 2, 3 from 480px, 4 from 760px of the container; b. 2, then as many as fit at one tile width.
23. A video being made or failed: a. a stop in the viewer, as in the count; b. skipped, since its tile does not open.
24. Under 400px high: a. one caption line, for a larger picture; b. two lines everywhere.

Assumptions:

25. The product knows the total and the order of the set. Assumed.
26. Every picture has a short title or a description; a longer text is separate from the title. Assumed.
27. Small and large files are separate, and the small one is not cropped. Assumed.
28. The large picture's width and height come with its data; without them the small file gives the shape, or the Spinner
    stands alone, and the size may change once on arrival. Assumed.
29. Up to about 240 pictures and four or fewer actions; the three places and their captions are examples. Assumed.
30. No strip of small pictures in the viewer, no slide show, no full screen for pictures. Assumed.
