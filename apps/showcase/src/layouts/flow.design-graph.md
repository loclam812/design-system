# Design graph: multi-step flow page

## 1. Job

Staff who create one record that cannot fit one screen (a new patient with insurance checks) move through a few
ordered steps, see where they are, go back without losing input, and land on the record they made. Places:

- `apps/showcase/src/examples/new-patient`: three steps (Personal details, Insurance, Review) on FormLayout with a
  Stepper as its first child; on success it shows a toast and resets to step 1.
- A new `flow` recipe in `apps/showcase/src/layouts`, the eighth intent, next to the form recipe.
- Not the auth flow: register and verify stay on the auth intent with the compact Stepper (Stepper decision 5).

## 2. Existing pieces

- `FormLayout`: fits partly. It holds the header, the sections that scroll and the ActionBar; it has no place for
  the Stepper, so its position is prose.
- `Stepper`: fits. Its graph already decides when a flow is multi-step (decision 4a), list vs compact, done steps
  being selectable, focus on the new heading and the server error Alert.
- `ActionBar`: fits for Back, Cancel and Next; nothing says which buttons show on which step.
- `AlertDialog` ("Save changes?"), `StatePage`, `Alert`, `toast`: fit for leaving, the end and errors.

FormLayout fits partly, so the first hard cell is "a new frame or reuse FormLayout".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 2 steps (auth only), 3-5 steps, more than 5 | new patient: 3 |
| Content | short step names, long German names | "Versicherungsangaben" |
| Container width | wide, below 760px (current name only), below 480px (compact), 320px | phone |
| Step position | first, middle, last | Cancel vs Back, Next vs Create |
| Data | typing, invalid on Next, saving, server error, created | TK 1048822 is in use |
| Leaving | Cancel, browser Back, closing the tab, with and without typed input | half-filled step 2 |
| Input method | pointer, keyboard, screen reader | step change announced, focus on heading |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| step n | Next, valid | step n+1, focus on its heading |
| step n | Next, invalid | step n, inline errors, focus on the first invalid field |
| step n > 1 | Back, or a done step in the Stepper | that step, values kept |
| last step | Create, server accepts | the created record (detail page) with a success toast |
| last step | Create, server rejects | last step, Alert above the fields, values kept |
| last step | Create, while saving | Back, Cancel and done steps disabled; the button shows loading |
| any step, nothing typed | Cancel or browser Back | leaves the flow |
| any step, something typed | Cancel or browser Back | "Discard new patient?" AlertDialog: Discard leaves, Keep editing stays |

## 5. Distinct states

### middle step, wide

```
New patient                       PageHeader
(✓) Personal ── (2) Insurance ── (3) Review
                                  Stepper list
Insurance                         FormSection
[Insurance number        ]
───────────────────────────────────
[Cancel]            [Back] [Next] ActionBar
```

### first step

```
New patient
(1) Personal ── (2) Insurance ── (3) Review
Personal details
[Full name] [Date of birth]
───────────────────────────────────
[Cancel]                   [Next]   no Back
```

### last step, server error

```
(✓) Personal ── (✓) Insurance ── (3) Review
┌ ⚠ Could not create the patient ─┐ Alert live
│ This number belongs to Ana W.   │
└─────────────────────────────────┘
Review  DescriptionList
[Cancel]          [Back] [Create patient]
```

### leaving with input

```
┌ Discard new patient? ───────────┐ AlertDialog
│ What you typed in 2 steps is    │
│ lost.                           │
│        [Keep editing] [Discard] │
└─────────────────────────────────┘
```

Other combinations:
- below 760px and 480px: same as middle step; the Stepper names only the current step, then collapses to compact.
- saving: same as last step with the primary button loading and Back, Cancel and done steps disabled.
- invalid on Next: same as the step itself; errors are inline (form validation rule).
- dark mode and tenants: same as wide; tokens only.

## 6. Hard cells

### 1. A new frame or reuse FormLayout

Why hard: the Stepper position and the button set are what agents improvise; a frame fixes them, but adds API.

- a. Recipe only: FormLayout with the Stepper as its first child. Cost: the position stays prose.
- b. A `stepper` slot on FormLayout, rendered between the header and the sections. Cost: one optional prop; the
  form intent stays one frame.
- c. A new `FlowLayout`. Cost: a second frame that is FormLayout plus one slot.

Recommendation: b. A slot makes the order the only order (the DetailLayout reason), without a near-duplicate frame.

### 2. Where Cancel lives after step 1

Why hard: the example shows Cancel only on step 1 and Back afterwards, so from step 2 there is no way out but the
browser.

- a. Cancel on every step, on the left of the ActionBar; Back and Next or Create on the right.
- b. Cancel on step 1 only. Cost: no exit later in the flow.

Recommendation: a, with the "Discard …?" AlertDialog once anything is typed (the ActionBar rule on leaving).

### 3. What happens after Create

Why hard: a toast and a reset (the example today) loses the record the person just made.

- a. Go to the created record (its detail page) with a success toast.
- b. A done StatePage ("Clara Neumann was added") with "Open record" and "Add another". Cost: one more screen to
  click through.
- c. Reset to step 1 with a toast. Cost: the person must search for what they created.

Recommendation: a in products. The showcase example has no router, so it shows b to stand in for the detail page.

### 4. The step in the URL

Why hard: browser Back is a strong habit, but values live in memory.

- a. `?step=2` in the URL. Cost: a refresh or shared link lands on step 2 with empty earlier steps.
- b. The step stays in state; browser Back leaves the flow through the same discard dialog. Cost: Back does not
  step back.

Recommendation: b, while values live in memory. A flow that saves drafts on the server may move to a.

### 5. Flow vs form in "Pick a layout"

Why hard: an agent will split any long form into steps unless the table says when not to.

- a. Flow: "create one record in ordered steps, when a later step depends on an earlier answer, a server check
  sits in between, or the form passes about 12 fields". Form keeps "save it in one step".
- b. One "Form page" row that mentions steps. Cost: the condition hides inside a recipe.

Recommendation: a, the Stepper decision 4a moved into the picker.

## 7. Decisions for the owner

Confirmed by the owner on 2026-12-01: every recommendation and assumption below, as written.

1. A `stepper` slot on FormLayout, between the header and the sections; no new frame. Recommended: 1b.
2. Cancel on every step (left), Back from step 2, Next or Create (right); a discard AlertDialog once anything is
   typed. Recommended: 2a.
3. After Create, go to the created record with a toast; the showcase example shows a done StatePage instead.
   Recommended: 3a.
4. The step stays in state, not the URL; browser Back leaves through the discard dialog. Recommended: 4b.
5. A separate "Multi-step flow" row in "Pick a layout" with the 4a condition. Recommended: 5a.
6. The recipe reuses the new-patient flow: 3 steps, Personal details, Insurance, Review. Assumed.
7. The new-patient example changes to match: Cancel on every step, the discard dialog, a done StatePage with "Open
   record" and "Add another". Assumed.
8. Register and verify stay on the auth intent. Assumed.
