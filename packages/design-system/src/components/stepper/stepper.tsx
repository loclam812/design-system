import { Check } from 'lucide-react'
import { type ComponentProps, useEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels } from '../../lib/language.js'
import { Progress } from '../progress/progress.js'

export interface StepperProps extends Omit<ComponentProps<'nav'>, 'children'> {
  /** The step names, in order. */
  steps: string[]
  /** The index of the current step, from 0. */
  current: number
  /** Called with the index of a done step the person chose. Without it, done steps are plain text. */
  onStepSelect?: (index: number) => void
  /** The words it reads and shows, for another language. */
  labels?: Partial<StepperLabels>
  /** `list` shows every step, names only the current one below 760px and collapses to `compact` below 480px; `compact` is "Step n of N · name" with a bar. */
  variant?: 'list' | 'compact'
}

export interface StepperLabels {
  /** Names the navigation landmark. */
  nav: string
  /** "Step 2 of 3", shown in the compact form and announced on a change. */
  step: (current: number, total: number) => string
  /** Read after a done step's name. */
  done: string
}

const defaultLabels: StepperLabels = { nav: 'Steps', step: (current, total) => `Step ${current} of ${total}`, done: 'done' }

type StepState = 'done' | 'current' | 'upcoming'

const stateOf = (index: number, current: number): StepState => (index < current ? 'done' : index === current ? 'current' : 'upcoming')

const markerClasses: Record<StepState, string> = {
  done: 'bg-primary text-primary-fg',
  current: 'border-2 border-primary text-primary',
  upcoming: 'border border-border text-fg-muted',
}

/**
 * Where a person is in a flow of several screens. Presentation only: the product keeps the current step; a `current` outside the steps is clamped to the first or last.
 * The list collapses by the nearest `@container`.
 *
 * Rules:
 * - Use steps only when a later step depends on an earlier answer or a server check (an emailed code), or the form passes about 12 fields; otherwise one page of FormSections on FormLayout.
 * - `variant="list"` for 3 or more steps; `variant="compact"` for 2 steps and narrow columns such as the auth form.
 * - Put it above the step's heading. Back and Next are the step's own Buttons in its ActionBar (or under the form on the auth frame); Next validates the step, shows errors inline and focuses the first invalid field.
 * - After Next or Back, move focus to the new step's heading. A Stepper that stays mounted announces the step change; one that mounts with its step does not, so the focused heading carries the change.
 * - Only done steps can be chosen, through `onStepSelect`; values the person typed are kept when they go back.
 * - A server error on the last step shows an Alert above its fields and keeps every value.
 * - In another language, pass `labels` with its `nav`, `step` and `done` words (for example "Schritt 2 von 3"); never rebuild the text around it.
 * - In forced colors (Windows contrast themes) a done connector looks like an open one, so only the markers show which steps are done.
 * - In forced colors (Windows contrast themes) a done step is marked by its check in a ring.
 * - Accessibility: A `nav` named by `labels.nav` holding an ordered list; the current step has `aria-current="step"`, done steps are buttons named "<step>, done" only with `onStepSelect`, and upcoming steps are plain text. Markers and connectors are hidden; the compact bar is a progress named "Step n of N"; a polite live region announces a step change after the first render.
 */
export function Stepper({ steps, current, onStepSelect, variant = 'list', labels, className, ...props }: StepperProps) {
  labels = useLabels('Stepper', labels)
  const total = steps.length
  const index = Math.min(Math.max(current, 0), total - 1)
  const name = steps[index]
  const words = mergeLabels(defaultLabels, labels)
  const stepText = words.step(index + 1, total)
  const [announcement, setAnnouncement] = useState('')
  const announced = useRef(index)

  useEffect(() => {
    if (announced.current === index) return
    announced.current = index
    setAnnouncement(`${stepText}, ${name}`)
  }, [index, stepText, name])

  if (total === 0) return null
  current = index
  return (
    <nav data-slot="stepper" aria-label={words.nav} className={cn('min-w-0', className)} {...props}>
      {variant === 'list' && (
        <ol className="flex items-center gap-2 @max-[480px]:hidden">
          {steps.map((step, index) => {
            const state = stateOf(index, current)
            const marker = (
              <span
                aria-hidden="true"
                data-slot="stepper-marker"
                data-done={state === 'done' || undefined}
                className={cn('flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-medium tabular-nums', markerClasses[state])}
              >
                {state === 'done' ? <Check className="size-3.5" /> : index + 1}
              </span>
            )
            const label = (
              <span data-slot="stepper-label" className={cn('min-w-0 wrap-break-word hyphens-auto text-small', state === 'current' ? 'font-medium text-fg' : 'text-fg-muted @max-[760px]:sr-only')}>
                {step}
                {state === 'done' && <span className="sr-only">, {words.done}</span>}
              </span>
            )
            return (
              <li
                key={index}
                data-state={state}
                aria-current={state === 'current' ? 'step' : undefined}
                className="flex min-w-0 flex-1 items-center gap-2 last:flex-none"
              >
                {state === 'done' && onStepSelect ? (
                  <button
                    type="button"
                    onClick={() => onStepSelect(index)}
                    className={cn('flex min-w-0 cursor-pointer items-center gap-2 rounded-sm text-start [&:hover>[data-slot=stepper-label]]:text-fg [&:hover>[data-slot=stepper-label]]:underline', focusRing)}
                  >
                    {marker}
                    {label}
                  </button>
                ) : (
                  <span className="flex min-w-0 items-center gap-2">
                    {marker}
                    {label}
                  </span>
                )}
                {index < total - 1 && (
                  <span data-slot="stepper-connector" aria-hidden="true" className={cn('h-px min-w-4 flex-1', state === 'done' ? 'bg-primary' : 'bg-border')} />
                )}
              </li>
            )
          })}
        </ol>
      )}
      <div
        data-slot="stepper-compact"
        className={cn('items-center gap-2 text-small text-fg-muted', variant === 'list' ? 'hidden @max-[480px]:flex' : 'flex')}
      >
        <Progress value={current + 1} max={total} aria-label={stepText} className="w-12 shrink-0" />
        <span className="min-w-0">{stepText} · {name}</span>
      </div>
      <span className="sr-only" aria-live="polite">{announcement}</span>
    </nav>
  )
}
