# Design graph: sizes of Dialog and Sheet

Covers the largest `Dialog` and the widest `Sheet`. No review finding; the need comes from products whose tasks do
not fit 960px or 640px.

## 1. Job

Some tasks need more room than the largest dialog or sheet gives and still belong on top of the page they came
from: a table to pick rows from, a document shown beside its form, an import in several steps. Places:

- `apps/showcase/src/layouts/list-page.tsx`: "Import products" opens a full dialog with a table to check before
  saving (assumed).
- `apps/showcase/src/examples/patient-record/patient-record-example.tsx`: a document opens beside its details in
  a wide sheet, with the record still visible behind it (assumed).
- `apps/showcase/src/examples/team/team-example.tsx`: the invite sheet, unchanged, as the 400px reference.

## 2. Existing pieces

- `Dialog`: fits partly. Widths of 360, 420, 560 and 960px, never taller than the window less 32px; the body
  scrolls and the header and footer stay. Its rule keeps 960px for content that needs the width, such as a
  picture or video beside a list; a form stays at 560px or less. It grows with its content, so in a task of
  several steps the footer moves as the steps differ in length. Below 480px the footer buttons stack.
- `Sheet`: fits partly. 400px, or 640px for long forms, full width below 480px, one level only, from the side the
  product names (right when it names none). Its rule asks the product to open the "Save changes?" AlertDialog
  before closing with unsaved changes.
- `Lightbox`: the whole window, for pictures and video only.
- The Flow layout (`apps/showcase/src/layouts/flow-page.tsx`): a page of its own for a task in steps. Carbon says
  to use a page where a dialog would have to be full screen (read 2026-12-29). It fits when the task may leave
  the page behind; it does not when the person must come back to the same scroll position and selection.
- `SplitLayout`: a list and a detail side by side on a page, not a layer.

Dialog and Sheet fit partly, so the first hard cell is "a full dialog, or a rule to use a page".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | a table, a preview beside a form, steps | check 200 imported rows |
| Content length | shorter than the window, longer | step 1 has two fields, step 2 a table |
| Window width | 1440 and up, 1024, 760, 480, 320px | a laptop; a tablet upright; a phone |
| Window height | tall, 600px, under 480px | a small laptop; a phone on its side; 400% zoom |
| Layers on top | a menu, a select, a tooltip, an AlertDialog, a small Dialog | "Save changes?" |
| Closing | X, Escape, a press on the scrim, a footer button; with unsaved work, while saving | Escape during an import |
| Mode and theme | light, dark, forced colors, right-to-left, reduced motion | a Windows contrast theme |
| Input method | pointer, keyboard only, screen reader, touch | a slip of the pointer at the window's edge |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| page | press the control that opens the task | open, focus inside, the page behind inert |
| open, nothing changed | X, Escape, Cancel | page, focus back on the control |
| open, any | a press on the scrim of a full dialog | open (nothing happens) |
| open, unsaved work | X, Escape, Cancel | the "Save changes?" AlertDialog on top, opened by the product |
| "Save changes?" | Save | saving |
| "Save changes?" | Discard | page, focus back on the control |
| "Save changes?" | its X or Escape | open, focus where it was |
| open | Save, the request runs | saving: Save loading, the rest disabled |
| saving | X, Escape, a press on the scrim | saving (nothing closes while the request runs) |
| saving | it succeeds | page |
| saving | it fails | the layer that sent the request stays open with the error ("Save changes?" when Save was pressed there), nothing lost |
| open | the window gets narrower than 760px | open, the whole window |
| open | the window gets lower than 480px | open, the whole panel scrolls |

## 5. Distinct states

### A full dialog in a wide window

```text
┌ scrim ─────────────────────────────┐
│ ┌────────────────────────────────┐ │
│ │ Import products             ✕  │ │
│ ├────────────────────────────────┤ │
│ │ Table …                        │ │
│ │ (the body scrolls)             │ │
│ ├────────────────────────────────┤ │
│ │              Cancel   [Import] │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
  16px of scrim on every side; the
  footer is at the bottom even when
  the body is short
```

### A full dialog or a wide sheet below 760px

```text
┌────────────────────────┐
│ Import products      ✕ │
├────────────────────────┤
│ Table …                │
│ (the body scrolls)     │
├────────────────────────┤
│      Cancel   [Import] │
└────────────────────────┘
  the whole window, no radius, no
  scrim; clear of the safe-area
  insets, which no dialog needed
  until now
```

### A wide sheet

```text
┌ page ──────┬───────────────────────┐
│ list       │ Invoice 2291       ✕  │
│ (behind    ├───────────────────────┤
│  the scrim)│ preview    │ details  │
│            │            │          │
│            ├───────────────────────┤
│            │          Close [Save] │
└────────────┴───────────────────────┘
  960px, never wider than the window
  less 48px
```

### A window lower than 480px

```text
┌────────────────────────┐ ▲
│ Import products      ✕ │ │
│ Table …                │ │ one scroll
│ …                      │ │ for all
│      Cancel   [Import] │ │
└────────────────────────┘ ▼
  the header and footer scroll with
  the body
```

Every other combination:

- The 360 to 960px dialogs and the 400 and 640px sheets in a window of 480px or higher: same as today.
- A wide sheet between 760 and 1008px: same as the wide sheet, 48px narrower than the window.
- Below 480px wide: same as below 760px, with the footer buttons stacked, the primary on top, as in every dialog.
- A 600px-high window: same as the wide states; the body scrolls, the header and footer stay.
- 400% zoom and a phone on its side: same as a window lower than 480px, because that is what they are in CSS
  pixels.
- A phone with the keyboard open: same as a tall window, because phone browsers do not make the window lower for
  the keyboard; the body still scrolls. Not handled in this release, and to be looked at on a real phone.
- Dark, forced colors: same rules as `Dialog` and `Sheet` today.
- Right-to-left: same side as today; the product names the side.
- Reduced motion: same as today, no slide.
- A menu, a select or a tooltip opened inside: same as in any dialog.

## 6. Hard cells

### 6.1 A full dialog, or a rule to use a page

Hard because the references split. Carbon has no full-screen modal; Atlassian has a full-screen variant made for
embedded apps; React Spectrum has two full-screen variants for complex workflows (read 2026-12-29).

- a. A full size: the window less 16px on every side, and the whole window below 760px. The page stays where it
  was underneath. Cost: one more size, and people may reach for it when a page would do.
- b. The whole window at every width, with no scrim. The most room. Cost: it reads as a new page that has no
  address and no Back.
- c. No full dialog; the rule says "make it a page". No code. Cost: the scroll position and the selection of the
  page behind are lost, which is why products build a full dialog anyway.

Recommendation: a, with the rule "for a table or a document beside a form, in a task that returns to the same
place on the page; a long form is a page".

### 6.2 The height of a full dialog

- a. Always the full height, so the footer is at the bottom of the window in every step. Cost: a short step leaves
  empty room in the body, and a form element wrapped around the body and footer must keep the column, or the
  footer is not at the bottom.
- b. As tall as its content, up to the window, like the other sizes. Cost: the footer jumps between steps.

Recommendation: a for the full size only. The other sizes keep growing with their content.

### 6.3 A size between 560 and 960px

Hard because any new step needs a name, and the largest name is taken.

- a. No new step. The existing rule holds: a form stays at 560px or less, and content that needs the width takes
  960px.
- b. A new step of 720px, named after the largest. Cost: sizes that no longer sort by name.
- c. Move the 560px size to 640px. Cost: every such dialog in a product gets wider without anyone asking.

Recommendation: a.

### 6.4 A wider sheet

Hard because the sheet's rule is that the list stays visible beside it.

- a. A third width: 960px, never wider than the window less 48px, and the whole window below 760px. Fluent has
  small, medium, large and full; Atlassian has narrow, medium, wide, extended and full and advises care with the
  last two (read 2026-12-29).
- b. A free width in pixels or percent. Cost: every sheet becomes a different width; neither reference above
  documents one.
- c. No wider sheet; wide content goes in the full dialog. Cost: the page behind is covered, where a sheet would
  leave part of it in view.

Recommendation: a. The third width is for two things side by side (a preview and its details), not for a long
form.

### 6.5 A press on the scrim of a full dialog

Hard because the scrim is a 16px frame, so a press on it is nearly always a slip.

- a. A press on the scrim does nothing in the full size; X, Escape and the footer close. Cost: the full size
  differs from the others.
- b. It closes, as in every dialog; the product guards unsaved work with the "Save changes?" AlertDialog. Cost: a
  slip at the window's edge opens a question.
- c. Nothing closes but the footer buttons. Cost: Escape not working breaks the dialog pattern for keyboards.

Recommendation: a.

### 6.6 A window too low for a fixed header and footer

Hard because at 400% zoom a window is about 320 by 256 CSS pixels: a fixed header and a stacked footer leave the
body a line or two. Fluent stops fixing the header and footer of its
drawer in small viewports and at 400% zoom (read 2026-12-29).

- a. In a window lower than 480px the header and footer scroll with the body, in every dialog and sheet. Cost: it
  changes the existing sizes too, and Save can be scrolled out of view.
- b. The same, only in the full dialog and the wide sheet. Cost: the other sizes keep the problem.
- c. The header and footer always stay. Cost: the body cannot be read at 400% zoom.

Recommendation: a, with a line in the changelog (assumed height: 480px).

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-29: every recommendation and assumption below, as written.

1. `Dialog` gains a full size: the window less 16px, the whole window below 760px. Recommended: 6.1a.
2. A full dialog always fills the height, with the footer at the bottom. Recommended: 6.2a.
3. No size between 560 and 960px. Recommended: 6.3a.
4. `Sheet` gains a third width: 960px, never wider than the window less 48px, the whole window below 760px.
   Recommended: 6.4a.
5. A press on the scrim does not close a full dialog. Recommended: 6.5a.
6. In a window lower than 480px the header and footer scroll with the body, in every dialog and sheet.
   Recommended: 6.6a.
7. Closing a full dialog or a wide sheet with unsaved work asks first with the "Save changes?" AlertDialog, which
   the product opens, as the Sheet rule says today. Assumed.
   Added on 2026-12-29 while building the demo, confirmed by the owner on 2026-12-30: work that cannot be saved
   as it is (a flow not yet sent, such as an import at its first step) asks "Discard changes?" with Keep editing and
   Discard.
8. One more layer may open on a full dialog (an AlertDialog or a small Dialog); a Sheet never opens on one, and a
   sheet still never opens another sheet. Assumed.
9. Focus moves into the layer on open and returns on close, as today; no reference documents a different rule for
   a full-screen dialog. Assumed.
10. Demos: "Import products" on the list page and a document beside its details in the patient-record example.
    Assumed.

Deferred, by name: layout helpers for the inside of a full dialog (a side column, a step header); a free width.
