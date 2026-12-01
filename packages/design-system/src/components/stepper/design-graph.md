# Design graph: steps in a multi-step flow

## 1. Job

People who create something in more than one screen (an account, a new patient) see where they are, how much is
left, and move back and forward without losing what they typed. Places:

- `apps/showcase/src/examples/sign-in/register-form.tsx` and `verify-form.tsx`: two steps on the auth frame. Each
  hand-writes the indicator: `<div className="flex items-center gap-2 text-small text-fg-muted"><Progress … className="w-12" />Step 1 of 2 · Your details</div>`.
- A "New patient" flow in the clinic app: Personal details, Insurance, Review (assumed, not in the repo yet).
- The booking form (`examples/booking-form`) stays one page; it is the counter-example the rules must explain.

## 2. Existing pieces

- `Progress`: fits partly. It draws the bar but not the step count, the step name or the step list.
- `FormLayout` + `ActionBar`: fit for one step's fields and its Back / Next buttons; nothing says how steps map to
  it.
- `AuthHeader`: fits for the title of an auth step.
- `Tabs`: wrong. Tabs switch between independent views in any order; steps are ordered and gated by validation.

`Progress` fits partly, so the first hard cell is "new piece or reuse Progress".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Count | 2 steps, 3-5, more than 5 | register (2), new patient (3) |
| Content | short step name, long German name | "Versicherungsangaben" |
| Container width | wide, below 760px, below 480px, 320px | the auth form column is about 400px |
| Step state | upcoming, current, done, done then edited | going back to Personal details |
| Interaction | rest, focus-visible on a done step, disabled Next while submitting | |
| Data | validating on Next, server error on the last step, success | "This email is already registered" |
| Input method | pointer, keyboard, screen reader | "Step 2 of 3, Insurance" is announced |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| step n | Next, fields valid | step n+1, focus on its heading |
| step n | Next, fields invalid | step n, errors inline, focus on the first invalid field |
| step n (n > 1) | Back | step n-1, values kept |
| step n | choose a done step k < n (full list only) | step k, values kept |
| last step | Submit, server accepts | done screen or the created record |
| last step | Submit, server rejects | last step, Alert with the reason; values kept |
| any step | Cancel or leave with changes | "Save changes?" AlertDialog (ActionBar rule), then leave or stay |

## 5. Distinct states

### compact, step 1 of 2

```
▰▱  Step 1 of 2 · Your details      Progress + text
Create your account                 AuthHeader
[fields…]
[Continue]
```

### full list, step 2 of 3, wide

```
(✓) Personal ── (2) Insurance ── (3) Review
 done link       current         upcoming
New patient                         PageHeader
FormSection Insurance …
───────────────────────────────────
             [Back] [Cancel] [Next] ActionBar
```

### full list below 480px

```
▰▰▱  Step 2 of 3 · Insurance        collapses to
                                    the compact form
```

### server error on the last step

```
(✓) Personal ── (✓) Insurance ── (3) Review
┌ ⚠ Could not create the patient ──┐ Alert
│ The insurance number is in use.  │
└──────────────────────────────────┘
             [Back] [Create patient]
```

Other combinations:
- validation error on Next: same as the step itself because errors are inline in its fields (form validation rule);
  the indicator does not change.
- done then edited: same as done, because a step stays done until its fields fail validation again on Next.
- 3-5 steps at 320px: same as full list below 480px.
- dark mode, `clinic`: same as rest because the indicator uses tokens only.

## 6. Hard cells

### 1. New piece or reuse Progress

Why hard: both auth steps already write the same five classes around a Progress; a second flow will copy them.

- a. A `StepIndicator`: compact form only, "Step n of N · name" with the bar. Cost: no step list for longer flows.
- b. A `Stepper` with the full list (done, current, upcoming) that collapses to the compact form below 480px. Cost: a
  bigger piece; the list must handle long names.
- c. Leave the markup in the products. Cost: the drift this library exists to stop.

Recommendation: b, with the compact form also selectable for short flows (2 steps, the auth column). One piece,
two densities.

### 2. Who owns the current step

Why hard: a wizard component can manage steps, but every other piece here leaves state to the product.

- a. Presentation only: the product passes the steps and the current index; Back / Next stay its own Buttons in the
  ActionBar. Cost: each product wires the index (a `useState`).
- b. A `StepFlow` that holds the index, renders Back / Next and validates. Cost: it must know each step's validation;
  it breaks "presentation only".

Recommendation: a. Same line as the Table decision; the rules say where Back and Next go.

### 3. Can people jump to a done step

Why hard: jumping back is handy, but jumping forward would skip validation.

- a. Back button only. Cost: in a five-step flow, three presses to fix step 1.
- b. Done steps are links in the full list; upcoming steps are not focusable. Cost: the product must handle a jump.

Recommendation: b. Only backwards, only in the full list; the compact form relies on Back.

### 4. When a flow is multi-step at all

Why hard: an agent will split any long form into steps unless a rule says when not to.

- a. Multi-step only when a later step depends on an earlier answer or a server check (email code), or the form has
  more than about 12 fields. Otherwise one page with FormSections (`FormLayout`).
- b. Leave it to the product. Cost: random splits.

Recommendation: a. It explains why booking stays one page and register has two steps.

## 7. Decisions for the owner

Confirmed by the owner on 2026-11-30: every recommendation and assumption below, as written.

1. A `Stepper` with a full step list that collapses to "Step n of N · name" below 480px, plus a compact option.
   Recommended: 1b.
2. Presentation only: the product owns the current step; Back and Next live in the ActionBar. Recommended: 2a.
3. Done steps are links in the full list; upcoming steps are not. Recommended: 3b.
4. Multi-step only when a later step depends on an earlier answer or a server check, or past about 12 fields.
   Recommended: 4a.
5. The register and verify forms switch to the compact Stepper. Assumed.
6. A "New patient" example with three steps (Personal details, Insurance, Review) shows the full list. Assumed.
7. Next moves focus to the new step's heading, and the step change is announced ("Step 2 of 3, Insurance").
   Assumed.
8. A server error on the last step shows an Alert above the fields and keeps every value. Assumed.
