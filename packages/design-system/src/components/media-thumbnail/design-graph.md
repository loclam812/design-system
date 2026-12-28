# Design graph: media thumbnail

## 1. Job

People recognise a video or an image by a still picture, see how long it is, and open it, or see at once that it cannot
be opened. Playing it is out of scope. Places:

- `apps/showcase/src/layouts/detail-page.tsx`: the Documents tab, one line of text today, becomes a grid of pictures and
  clips on the record (assumed).
- `apps/showcase/src/layouts/split-page.tsx`: a ticket shows the clip the customer sent with the message (assumed).
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: a List of clips shared with the person, each
  row a 64px picture, a title and a meta line (assumed).

## 2. Existing pieces

- `Avatar`: does not fit. The only piece that draws a picture that covers its box, but round, 28, 36 or 48px, and its
  fallback is initials. A script loads its image first, so the browser cannot delay pictures far down a long grid.
- `Skeleton`: fits fully as the loading look; it says nothing about failed, missing or removed.
- `List` (`leading`): fits partly, for "a thumbnail beside a title and a meta line" in rows that are links. A row cannot
  be a button, and three details would need to change: hard cell 10.
- `Card`: fits as the frame around one item. Its rules keep the card itself from being a target.
- `Badge`: does not fit on a picture: soft status tints, no place in a corner. Fits beside the title for a status.
- `Button`, `Link`: fit partly. They bring the right behaviour (Enter, Space, router links), but Button is a
  control-height, one-line box, and Link is styled as text.
- `EmptyState`: fits for "no media at all" in a grid or List; far too big inside one thumbnail.

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Shape | wide 16:9, tall 9:16, square, 4:3 | a phone clip is tall |
| Own width | small (under 120px), large (120px and up) | 64px in a row; 156px, two per row in a Card at 390px |
| Role | target (link or button), picture only | a grid tile; a List row |
| Media | ready, being made, failed to be made, removed | a clip still being converted |
| Picture | loading, shown, failed, none | a file with no still picture |
| Mark and text | play mark, short text, both, neither | "▶ 8 min 46 s"; an image has neither |
| Text length | short, long, German | "26 s"; "8 min 46 s"; "8 Min. 46 Sek.", "1 Std. 12 Min. 8 Sek." |
| Count | 0, 1, 2 per row, about 20, more | one clip in a ticket; a record's 6 pictures |
| Interaction | rest, hover, focus-visible, pressed | targets only; never disabled or read-only |
| Container width | wide, below 480px, 320px | an 800px Card; two per row in a Card at 320px: 121px each |
| Input method | pointer, keyboard, screen reader, touch | no field, so the 16px text rule does not apply |
| Mode and theme | light, dark, three tenants, forced colors, reduced motion, right-to-left | |

Media and Picture are separate: a clip whose picture failed still plays, and a removed clip may still have a picture.

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| items not known | data arrives | thumbnails take the Skeletons' places; nothing moves |
| items not known | the request fails | items failed |
| items failed | Retry | items not known |
| items not known | none exist | EmptyState in the grid's or List's place |
| picture loading | 300ms pass | the plain box starts to pulse (Skeleton's own rule: fast loads must not flash) |
| picture loading | it loads | picture shown; no fade |
| picture loading | it fails, or there is none | placeholder; the mark, the text and the target stay |
| placeholder | the page or the data loads again | picture loading |
| target, any picture state | click, tap or Enter (Space too on a button) | the media opens; the product owns what opens |
| target | the opened media closes (a Dialog) | focus returns to the thumbnail |
| target | Tab | focus ring; the next Tab goes to the next thumbnail |
| target | pointer over, press | hover, pressed; leaving goes back to rest |
| being made | the media becomes ready | target, with picture and text; focus does not move |
| being made | making it fails | failed to be made |
| failed to be made | Retry | being made; Retry is gone, so focus moves to the thumbnail's box |
| ready | the media is removed | removed; if the thumbnail had focus, focus stays on its box |
| being made, failed, removed | the product drops the item | gone; List moves focus itself, in a grid the product does |

"Focus on its box": by script only, no Tab stop; the box is then a group named by the title and the status words.

## 5. Distinct states

### large, rest
```
┌──────────────────────────────┐  picture covers the box, centred
│        (picture)             │  1px `border`, `rounded-md`
├────────────┐                 │
│▶ 8 min 46 s│                 │  plate: `bg-fg`, `text-bg`, caption,
└────────────┴─────────────────┘  flush in the bottom start corner
```
### small, in a List row
```
│ ┌──────┐ Setting up the reader  › │  List row is the link
│ │▶     │ Video · 8 min 46 s       │  64 × 36px, `rounded-sm`
│ └──────┘                          │  mark only; the length is in the row
```
### tile: picture and title, one target
```
┌──────────────┐ ┌──────────────┐
│▶ 26 s        │ │▶ 8 min 46 s  │  two per row at 390px
└──────────────┘ └──────────────┘
Setting up the   Cleaning         title: inside the target,
reader           Added Nov 12     wraps to 2 lines, then is cut
Added today                       meta: `text-fg-muted`, outside it
```
### hover and pressed
```
┏━━━━━━━━━━━━━━┓ ┏━━━━━━━━━━━━━━┓  2px `primary` edge over the picture,
┃ (picture)    ┃ ┃ (no plate)   ┃  so it works with no plate or title
┃[▶ 26 s]      ┃ ┃              ┃  plate `primary` with `primary-fg`
┗━━━━━━━━━━━━━━┛ ┗━━━━━━━━━━━━━━┛  pressed: both `primary-press`
title underlined; no zoom, no movement
```
### focus-visible
```
╔══════════════╗  `focusRing` outside the whole target,
║ (picture)    ║  so no picture can hide it
║▶ 26 s        ║  forced colors: Highlight outline
╚══════════════╝
```
### picture loading
```
┌──────────────┐ ┌──────┐  `surface-3` in the final size at once,
│░░░░░░░░░░░░░░│ │░░░░░░│  Skeleton pulse after 300ms; silent;
│▶ 26 s        │ │▶     │  the target already works
└──────────────┘ └──────┘
```
### picture failed or missing
```
┌──────────────┐ ┌──────┐ ┌──────┐  film or image icon, 20px,
│      ▧       │ │      │ │  ▧   │  `fg-muted` on `surface-3`; still opens
│▶ 26 s        │ │▶     │ │      │  small: the play mark alone;
└──────────────┘ └──────┘ └──────┘  the icon only when there is no mark
```
### being made
```
┌──────────────────┐ ┌──────┐ Setting up the reader
│        ◷         │ │  ◷   │ Still being made
│ Still being made │ └──────┘ no link, no arrow; no plate
└──────────────────┘ words: caption size, wrap to 2 lines
```
### failed to be made
```
┌──────────────────┐ ┌──────┐ Setting up the reader     ⋯
│        ⚠         │ │  ⚠   │ Could not be made: file damaged
│Could not be made │ └──────┘ Retry is in the ⋯ menu
└──────────────────┘ icon `danger`, words `fg`, on `surface-3`
Title · File damaged · [Retry] `Button`, below the box
```
### removed
```
┌───────────────────┐ ┌──────┐ Setting up the reader
│         ⊘         │ │  ⊘   │ No longer available
│No longer available│ └──────┘ no link, no arrow
└───────────────────┘ never shows the old picture
```
### items loading
```
░░░░░░░░░░░░░░ ░░░░░░░░░░░░░░  Skeletons, same shape and grid,
░░░░░░░░       ░░░░░░          one role=status "Loading"
```
### items failed
```
Could not load the clips.   role=status, in the grid's or List's place
[Retry]                     `Button` outline sm, as Today's lab card
```
### none
```
EmptyState: No clips yet · Clips appear here once they are added
```

Other combinations:
- square, 4:3, tall: same as each state because only the box changes; limits and mixed shapes are hard cells 4 and 5.
- hover, focus or press on media that cannot open, or picture only: same as rest because none is a target.
- touch: same as each state because hover tells nothing extra.
- a selectable List: same as the small state because List draws its own checkbox before the picture.
- an image, or text with no play mark ("12 pictures"): same as large because only the plate loses parts, or goes.
- more than about 20: same as each state because "Show more" brings the rest; List moves focus, in a grid the product does.
- 320px: same as large because a 121px plate holds "8 Min. 46 Sek."; longer text follows hard cell 3.
- dark, tenants: same as each state because of tokens; the plate turns light in dark mode; pictures are not dimmed.
- right-to-left: same as each state because it only mirrors: the plate sits bottom right, the play triangle does not
  turn (assumed), and the text keeps its own direction, or "8 min 46 s" would be reordered.
- forced colors: same as each state because none rests on a fill: the box keeps a real border, the plate gets an edge as
  Badge does, icons and words name the state, and pictures stay.
- reduced motion: same as each state because only the Skeleton pulse moves, and it stops.

## 6. Hard cells

### 1. A new piece, or a rule plus existing pieces
Why hard: most parts exist, and of the systems read only Polaris has a video thumbnail, in an outdated React library.
- a. One small piece: box, picture states, plate, and an optional title inside the target: `[box + plate + title]`.
  Cost: one more piece to learn and test, with little precedent.
- b. A rule: "an image in a fixed shape, a Badge on top, a Link around it". `<Link><img/><Badge/></Link>`. Cost: every
  product rebuilds loading, failed and forced colors; the lint forbids a raw `button`, and Button cannot hold a picture.
- c. A plain picture piece (shape, loading, failed), as React Spectrum and Polaris have; products add the rest:
  `[picture] + plate + title`. Cost: they still rebuild the plate, the button and the media that cannot open.
- Recommended: a, and nothing more: no media card, no grid piece (List and plain layout do that). It adds what no
  existing piece can do, and without mark and text it is c's picture.
### 2. Where the play mark and the text sit
Why hard: both must be readable on any picture, and 64 × 36px has room for one thing.
- a. One plate at the bottom start, as in Polaris: `│▶ 26 s      │`. Cost: a quieter mark than a big central one.
- b. A round mark in the centre, the text in a corner: `│   (▶)  26 s│`. Cost: two plates; the mark covers the subject.
- c. As a or b, on the `scrim` token: `│░▶ 26 s░░░░░│`. Cost: white text on a white picture stays under 3:1 in light
  mode; the solid `fg` and `bg` pair is at least 16:1 on any picture, in every tenant and mode.
- Recommended: a, for its contrast. Material 3 advises against anything on an image and, where it is needed, accepts a
  scrim or a backing shape; our scrim is too light for that.
### 3. Text that does not fit the picture
Why hard: with mark, gap and padding "8 min 46 s" needs 88px, "8 Min. 46 Sek." 111px and "1 Std. 12 Min. 8 Sek." 142px,
while the picture is 64px in a row and 121px at 320px.
- a. Mark only under 120px, and wherever the text does not fit on one line: `[▶] Title / Video · 8 min 46 s`. Text with
  no mark goes with its plate. Cost: the product must also put the length in the meta line.
- b. A shorter form, "8:46" (27px): `[▶8:46]`. Cost: fills a 64px picture edge to edge, and "1:12:08" does not fit.
- c. The plate wraps: `[▶ 1 Std. 12 / Min. 8 Sek.]`. Cost: covers over half of a 68px-high picture; no help at 64px.
- Recommended: a, never a cut text: "1 Std. 12…" is a wrong length.
### 4. One picture alone in a wide space
Why hard: "full width" makes it very high: 9:16 is 576px high in a Card at 390px; in an 800px Card a square is 800px.
- a. Keep the shape and limit the height to about 430px (assumed), at the start: `│[▯]        │`. So at most 240px wide
  for 9:16, 430 for a square, 570 for 4:3, 760 for 16:9. Cost: empty space beside it.
- b. Crop a tall one into 16:9: `│[▭▭▭▭▭▭▭▭]│`. Cost: two thirds of the picture is lost, and a wide one still grows.
- c. No limit; the layout sets a width: `│[▯▯▯▯▯▯▯▯]│`. Cost: when it forgets, title and actions fall off the screen.
- Recommended: a. Nothing here forces another shape, so nothing is cropped.
### 5. Different shapes in one grid or List
Why hard: a true shape per item makes ragged rows; one shape for all crops some.
- a. One shape per group, set by the product; the others are cropped from the centre: `[▭][▭]`. Cost: 9:16 loses
  two thirds in a 16:9 box; in a square, 9:16 and 16:9 each lose 44%. Heads can go, which Polaris warns against.
- b. Each its own shape: `[▭][▯]`. Cost: titles do not line up, and a 64px tall picture makes a 114px List row.
- c. One shape, the whole picture inside with bars: `[▭][░▯░]`. React Spectrum shows assets uncropped in a square, and
  Polaris offers it. Cost: bars, and in a row 9:16 is 20px wide in a 64 × 36px box, 36px in a 64px square.
- Recommended: a: 16:9 for wide media, square when tall and wide mix, 9:16 only in a grid of tall media. A List is 16:9
  or square, never 9:16. Cropping is right here, not in cell 4: the title names the item and it opens whole.
### 6. The picture is loading, failed or missing, but the media is fine
Why hard: a grey box looks broken, yet the item works.
- a. The target, mark and text work from the start; Skeleton while loading, then an icon for both failed and missing:
  `[▧ ▶ 26 s]`; under 120px the play mark alone. Cost: people cannot tell failed from missing.
- b. Not a target until the picture is there: `[░░░]`. Cost: a slow picture blocks a working clip.
- Recommended: a. The difference helps nobody who only wants to open it, so there is no Retry for a picture.
### 7. Media that cannot be opened: being made, removed
Why hard: it must explain itself, but a target that does nothing is a trap.
- a. Not a target. An icon in the box, with words in it from 120px and in the row below that: `[◷ Still being made]`. It
  becomes a target when ready. Cost: Tab skips it; screen readers find it by reading on.
- b. A target that is marked unavailable: `[◷]` with a Tab stop. Cost: dead stops, and Link's rule is "never disabled".
- c. Leave the item out until it is ready, and once it is removed: `[ ]`. Cost: "where is my clip?".
- Recommended: a. A thumbnail removed while focused keeps the focus on its box, so the keyboard does not start over.
### 8. One target or two, with a title
Why hard: people click both picture and title, but two links to one place are two Tab stops with the same name.
- a. Picture and title are one target; meta and any other action stay outside: `{[▶] Title} meta`. In a List the row is
  that target. Cost: the piece must hold the title, and a title inside a button is not a heading.
- b. Only the picture is a target; the title names it: `{[▶]} Title`. Cost: clicking the title does nothing.
- c. The whole Card is one link: `{Card: [▶] Title meta}`, as `apps/showcase/src/examples/example-preview-card.tsx` does.
  Cost: no Button in it, the meta joins the name, and of Card's two rules on this one forbids it always.
- Recommended: a. It follows that stricter rule, and a Card around it can still have Buttons in its footer.
### 9. What a screen reader hears
Why hard: the picture, title, mark and text all say something, and systems disagree on alt text.
- a. The target is named by its purpose and the picture is silent: "Play video: Setting up the reader, 8 minutes 46
  seconds". Cost: the product gives a spoken form of a shortened length.
  - In a List the row's own text is the name: "Setting up the reader, Video · 8 min 46 s"; the meta line says the kind.
  - An image: "Open picture: Reader on a table". With no title, or "Photo 3", the product
    describes the picture instead, as React Spectrum asks for a picture that stands alone.
  - The name holds the title word for word (WCAG 2.5.3); whether it must hold the visible "8 min 46 s" is not settled.
- b. The picture has alt text and the visible title follows: "Reader on a table, Setting up the reader". Cost: says
  things twice, and never says that it plays.
- Recommended: a. HTML and Atlassian ask for the purpose on a linked image; Polaris names its button so, without a title.
  No "Image of" prefix: Polaris asks for one, Atlassian forbids it.
### 10. A List of clips
Why hard: List rows open only as links, and List was drawn for icons and Avatars.
- a. Rows stay links, and List gets three fixes with this piece: the mark keeps its size and colour, loading rows match
  the picture, a row that loses its link or ⋯ menu keeps focus: `[▶] Title ›`. Cost: a shipped piece changes, and every
  clip in a List needs an address, one that opens in a Dialog too.
- b. As a, and a row can also be a button: `([▶] Title ›)`. Cost: every List gets a second kind of row to explain and test.
- c. Leave List alone: `[▪] Title ›`. Cost: List makes the mark 16px and muted, under 3:1 on its plate; loading rows
  start with a 28px circle; focus is lost.
- Recommended: a. With an address, Back closes the clip and the link can be shared.
### 11. Media that failed to be made
Why hard: it cannot be opened, like removed media, but it is an error that someone may be able to fix.
- a. Its own state, not a target: a warning icon, "Could not be made", the reason in the meta line, and the product's
  Retry beside it: `[⚠ Could not be made] [Retry]`; in a List, Retry is in the row's ⋯ menu. Cost: one more state.
- b. The removed look with the product's words: `[⊘ Could not be made]`. Cost: a fixable error looks gone for good.
- c. It stays "still being made", and a message elsewhere tells: `[◷]`. Cost: people wait for nothing.
- Recommended: a, as FileUpload shows a failed file with its reason. Without a way to retry, only the Retry goes.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-28: every recommendation and assumption below, as written.

1. A new piece, or a rule? Recommended: 1a, one small piece for the box, plate and optional title.
2. Where do mark and text sit? Recommended: 2a, one solid plate at the bottom start (reply "page" to see 2a and 2b
   on pictures first).
3. Text that does not fit? Recommended: 3a, mark only under 120px or when too long; the meta line says the length.
4. One picture in a wide space? Recommended: 4a, keep the shape, at most about 430px high (assumed).
5. Different shapes in one group? Recommended: 5a, one shape, cropped: 16:9, or square when tall and wide mix.
6. Picture loading, failed or missing? Recommended: 6a, it still opens; Skeleton after 300ms, then one icon.
7. Being made or removed? Recommended: 7a, not a target; icon and words.
8. One target or two? Recommended: 8a, picture and title together; the Card stays a frame.
9. What is read aloud? Recommended: 9a, the purpose, title and length; the picture is silent.
10. A List of clips? Recommended: 10a, rows stay links, and List gets the three fixes now.
11. Failed to be made? Recommended: 11a, its own state with the reason, and Retry beside it.

Smaller choices, "a" recommended:

12. Hover and pressed: a. a 2px `primary` edge and plate; b. only a darker 1px edge, hard to see where there is no plate.
13. A long title: a. two lines, then cut, as in List; b. never cut, so tiles in one row end at different heights.
14. Inside a Card: a. within its padding; b. edge to edge, which Card has no place for today.
15. Status words: a. English defaults that `labels` replaces; b. always the product's, so a forgotten one is a bare icon.
16. Becoming ready or failing: a. silent, and the product may use a Toast; b. announced, so ten clips speak ten times.
17. Removed: a. never the old picture; b. the old picture dimmed, which still shows what was taken away.

Assumptions:

18. The product gives the length as finished text; the piece does not format seconds. Assumed.
19. Every clip in a List can have an address; the product knows why making failed and if it can be retried. Assumed.
20. Out of scope: playing, preview on hover, watched progress, a "now playing" mark, selecting in a grid. Assumed.
21. The three places, their titles, lengths and counts (up to about 20, then "Show more") are examples. Assumed.
