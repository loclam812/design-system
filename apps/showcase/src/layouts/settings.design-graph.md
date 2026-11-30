# Design graph: SettingsLayout

## 1. Job

Practice owners and staff change preferences that apply at once, and find the group of settings they are looking
for. Places:

- `apps/showcase/src/layouts/settings-page.tsx`: the settings recipe; FormSections stacked in
  `grid max-w-3xl gap-8`, no tabs.
- `apps/showcase/src/examples/settings/settings-example.tsx`: three groups (Notifications, Scheduling, Team) in
  Tabs; each tab writes its own `h2` and description by hand, its rows are not in a FormSection, and the Team tab
  adds its own `pt-4` wrapper.
- A user profile page in a product built on the library (assumed, not in the repo yet).

The recipe and the example already disagree: one long page against tabs, `FormSection` against a hand-made
heading, 32px against `FormLayout`'s 24px. This is the inconsistency the library exists to remove.

## 2. Existing pieces

- `FormSection` + `SettingRow` + `FieldControl`: fit fully for one group and its rows.
- `FormLayout`: fits partly. Its column (`max-w-3xl gap-6`) is right; its `<form>`, `noValidate` and ActionBar are
  wrong here, because settings save on change and the rules forbid a Save button.
- `Page` + `PageHeader`: fit for the header.
- `Tabs`: fit for switching groups; the question is when to use them (hard cell 2).

`FormLayout` fits partly, so the first hard cell is "new piece or reuse FormLayout".

## 3. Dimensions

| dimension | values | example |
| --- | --- | --- |
| Content | short row title, long German description that wraps | "Terminerinnerungen" |
| Count | 1 group, 3 (example), 7 groups; 1-8 rows per group | Notifications, Scheduling, Team, Billing… |
| Container width | wide, below 760px (FormSection stacks title over rows), below 480px, 320px | the page on a phone |
| Interaction | rest, focus-visible, a control disabled by plan or role | "Upgrade to change" |
| Data | loading, loaded, saving one row, saved, save failed | a Switch that cannot save offline |
| Mode and theme | light, dark, `clinic` brand | Switch on colours |
| Input method | pointer, keyboard, screen reader | toast announced politely |

## 4. States and transitions

| from | event | to |
| --- | --- | --- |
| loading | settings arrive | loaded |
| loading | request fails | error (StatePage with Retry) |
| loaded | change a control | saving (control shows the new value) |
| saving | server confirms | loaded, toast "Saved" |
| saving | server rejects | loaded, control back to the old value, toast.error with the reason |
| loaded | choose another group (tabs) | loaded, other group; the URL keeps the group |
| error | Retry | loading |

## 5. Distinct states

### loaded, few groups, one page

```
Settings                              PageHeader
Changes are saved as you make them.
┌ FormSection Notifications ───────┐
│ title + desc   │ SettingRow [◯━] │
│                │ SettingRow [━◯] │
└──────────────────────────────────┘
┌ FormSection Scheduling ──────────┐
│ title + desc   │ SettingRow [10|15|30]
└──────────────────────────────────┘
 column up to 768px, 24px apart
```

### loaded, many groups, tabs

```
Settings
 Notifications  Scheduling  Team  Billing   Tabs
┌ FormSection Notifications ───────┐
│ title + desc   │ SettingRow [◯━] │
└──────────────────────────────────┘
 one group per tab, same column
```

### save failed

```
│ Appointment reminders     [━◯] │  switch back to off
└──────────────────────────────────┘
          toast.error "Could not save.
          You are offline."
```

### disabled by role

```
│ Slot length   [10|15|30] disabled │
│ Only the practice owner can change│  SettingRow description
```

### loading

```
Skeleton header
Skeleton FormSection ×2 (title block, 3 row lines)
```

Other combinations:
- saving: same as loaded because the control shows its new value at once; no spinner per row.
- below 760px: same as one page because FormSection already stacks its title over its rows.
- 320px with a long German description: same as one page; the description wraps, the control stays on its row.
- dark mode, `clinic`: same as loaded because all colours are tokens.
- error loading: same as the detail graph's error state (StatePage inside the page area).

## 6. Hard cells

### 1. New SettingsLayout or reuse FormLayout

Why hard: `FormLayout` has the right column, but its form and action bar are wrong for save-on-change.

- a. Reuse `FormLayout` with a flag that drops the form and the bar. Cost: one component with two behaviours, and a
  `<form>` in the wrong place is easy to get.
- b. `SettingsLayout`: header slot, children are FormSections, same column as `FormLayout` (up to 768px, 24px
  apart), no `<form>`, no bar. Cost: one more frame.
- c. Recipe only, no frame. Cost: the recipe and the example already drifted apart; that keeps happening.

Recommendation: b. The two intents behave differently, so they get two frames that look the same.

### 2. One long page or tabs

Why hard: the recipe has no tabs, the example has three tabs, and neither says when.

- a. Always one page. Cost: seven groups make a long scroll.
- b. One page up to four groups; Tabs from five, one group (or a few) per tab. Cost: a threshold to remember.
- c. A vertical group list on the left at wide widths, Tabs below 760px. Cost: a new nav piece, and two patterns for
  one job.

Recommendation: b. It matches both screens with one rule, and the frame can carry the threshold in its JSDoc.

### 3. The heading of a group inside a tab

Why hard: the example writes `h2` + description by hand inside each tab, which `FormSection` already does.

- a. The tab body is FormSections; the tab label names the group, each FormSection names its part.
- b. Keep a tab heading above the FormSections. Cost: the tab label and the heading say the same thing twice.

Recommendation: a. It deletes the hand-made heading and the `pt-4` wrapper.

## 7. Decisions for the owner

Confirmed by the owner on 2026-11-30: every recommendation and assumption below, as written.

1. A `SettingsLayout` frame: header slot, FormSections as children, no form and no action bar. Recommended: 1b.
2. One page up to four groups; Tabs from five groups. Recommended: 2b.
3. Inside a tab, the body is FormSections with no extra heading. Recommended: 3a.
4. Groups sit 24px apart, as in `FormLayout`; the recipe's 32px goes. Assumed.
5. A failed save puts the control back and shows `toast.error` with the reason; no inline error per row. Assumed.
6. The selected tab is kept in the URL so a link opens the right group. Assumed.
7. The settings example moves to this frame. With three groups it becomes one page; its Team table stays as a
   FormSection with the Invite button in the section. Assumed.
   Revised by the owner on 2026-11-30 after a browser check: inside a FormSection the table is capped at 560px and its
   last column is cut off at 1440px, and its Remove action breaks the rule that keeps destructive actions off the
   settings page. Team moves to its own list page (`apps/showcase/src/examples/team`, ListLayout); the settings
   example keeps Notifications and Scheduling.
