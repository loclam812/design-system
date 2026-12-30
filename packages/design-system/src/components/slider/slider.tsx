import { Direction, Slider as SliderPrimitive } from 'radix-ui'
import { type ComponentProps, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { cn } from '../../lib/cn.js'
import { controlFocusClasses } from '../input/input.js'

export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /** One accessible name per thumb, in order. A single thumb can use `aria-label` or `aria-labelledby` instead. */
  thumbLabels?: string[]
  /** Moments (`value`) and stretches (`value` to `end`) drawn over the rail, the `current` one taller, a stretch that starts inside an earlier one above it. Passing it, even empty, makes the slider 24px high. */
  marks?: { value: number; end?: number; current?: boolean }[]
  /** How far an arrow key moves; Shift and Page keys move ten times as far. `step` then rounds the pointer only. */
  keyStep?: number
  /** Escape during a drag puts the value back, with no `onValueCommit`. */
  cancelOnEscape?: boolean
}

/**
 * Rules:
 * - Slider only when an approximate value is fine, and the current value is always shown.
 * - A value that is not a plain number (a time) gets its words in `aria-valuetext`, so it is not read as "526"; a single thumb only.
 * - `marks` only point at places on the rail and are not buttons: list their names beside the slider, so keyboard and touch can reach them. Stretches that overlap are drawn on two levels; a third over the same time shares the upper one, so the list carries what the bar cannot. The slider then is one target, 24px high. Horizontal only.
 * - `keyStep` when a key should move further than the pointer's `step`, as on a time bar; `cancelOnEscape` when a drag acts on release (`onValueCommit`) and must be possible to give up.
 * - In forced colors (Windows contrast themes) marks are drawn in the text colour, and only height tells the current one.
 * - In forced colors (Windows contrast themes) the rail is outlined, the range is solid and a pressed thumb is filled; a disabled slider is grey at full strength.
 * - Accessibility: each thumb is a `slider` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`, named by `thumbLabels`, `aria-label`, `aria-labelledby` or the Field label, and is its own Tab stop; the arrow keys change the value by `step`, or by `keyStep`, and Home and End jump to the ends; `id`, `aria-describedby`, `aria-invalid` and `aria-required` sit on the thumb.
 *
 * `id`, `aria-describedby`, `aria-invalid` and `aria-required` go to the focusable thumb (the first thumb for `id`),
 * so the slider works inside a Field.
 */
export function Slider({
  className,
  defaultValue,
  value,
  id,
  thumbLabels,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  'aria-valuetext': ariaValuetext,
  marks,
  keyStep,
  cancelOnEscape,
  onValueChange,
  onValueCommit,
  onKeyDown,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onLostPointerCapture,
  ...props
}: SliderProps) {
  const { min = 0, max = 100, inverted, disabled, orientation } = props
  const direction = Direction.useDirection(props.dir as 'ltr' | 'rtl' | undefined)
  // Radix keeps its value to itself, and Escape and `keyStep` change it from outside, so it is held here.
  const [own, setOwn] = useState(defaultValue ?? [min])
  const values = value ?? own
  const moving = useRef(false)
  const change = (next: number[]) => {
    const apply = () => {
      setOwn(next)
      onValueChange?.(next)
    }
    // A pointer move is drawn at once: Radix commits the value of its last render, and React draws a move later, so a release right after a move committed an older place.
    // Nothing else is: a form reset reaches this from inside a React commit, that of the move's own drawing too, where flushSync is an error.
    if (!moving.current) return apply()
    moving.current = false
    flushSync(apply)
  }
  const drag = useRef<{ cancelled: boolean; end: () => void }>(null)
  useEffect(() => () => drag.current?.end(), [])

  function startDrag(event: PointerEvent<HTMLSpanElement>) {
    onPointerDown?.(event)
    if (!cancelOnEscape || disabled || event.defaultPrevented) return
    drag.current?.end()
    const before = values
    const escape = (key: globalThis.KeyboardEvent) => {
      if (key.key !== 'Escape') return
      // On the window, before a Dialog or a popup around the slider hears it, a held key's repeats too.
      key.preventDefault()
      key.stopPropagation()
      if (current.cancelled) return
      current.cancelled = true
      change(before)
    }
    const current = { cancelled: false, end: () => window.removeEventListener('keydown', escape, true) }
    window.addEventListener('keydown', escape, true)
    drag.current = current
  }

  function stepByKey(event: KeyboardEvent<HTMLSpanElement>) {
    onKeyDown?.(event)
    if (keyStep === undefined || disabled || event.defaultPrevented) return
    const across = ['ArrowLeft', 'ArrowRight'][Number((direction === 'ltr') !== Boolean(inverted))]!
    const up = ['ArrowUp', 'ArrowDown'][Number(Boolean(inverted))]!
    const forward = orientation === 'vertical' ? ['PageUp', 'ArrowRight', up] : ['PageUp', 'ArrowUp', across]
    const isStep = event.key.startsWith('Arrow') || event.key.startsWith('Page')
    const index = [...event.currentTarget.querySelectorAll('[role=slider]')].indexOf(event.target as Element)
    if (!isStep || index < 0) return
    event.preventDefault()
    const by = keyStep * (event.shiftKey || event.key.startsWith('Page') ? 10 : 1) * (forward.includes(event.key) ? 1 : -1)
    // shortcut: a thumb of a range stops at its neighbour instead of passing it as with `step`.
    const moved = Math.min(values[index + 1] ?? max, Math.max(values[index - 1] ?? min, Number((values[index]! + by).toFixed(10))))
    if (moved === values[index]) return
    const next = values.with(index, moved)
    change(next)
    onValueCommit?.(next)
  }

  const percent = (at: number) => {
    const share = Math.min(100, Math.max(0, ((at - min) / (max - min || 1)) * 100))
    return inverted ? 100 - share : share
  }
  const thumbs = values.length
  // A stretch that starts before an earlier one has ended goes on the upper level.
  // shortcut: two levels, so a third stretch over the same time shares the upper one; add levels if products need them.
  const raised = new Set<object>()
  let lowerEnd = -Infinity
  for (const mark of (marks ?? []).filter((mark) => mark.end !== undefined).sort((a, b) => a.value - b.value || b.end! - a.end!)) {
    if (mark.value < lowerEnd) raised.add(mark)
    else lowerEnd = mark.end!
  }
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={values}
      onValueChange={change}
      onValueCommit={onValueCommit}
      onKeyDown={stepByKey}
      onPointerDown={startDrag}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        // Radix skips a prevented move, and on release finds nothing changed.
        if (drag.current?.cancelled) return event.preventDefault()
        // Radix's handler runs after this one, in the same event; a move that changes nothing leaves the mark for the microtask.
        moving.current = true
        queueMicrotask(() => {
          moving.current = false
        })
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        drag.current?.end()
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event)
        drag.current?.end()
        drag.current = null
      }}
      className={cn(
        'relative flex h-5 w-full cursor-pointer touch-none select-none items-center data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        marks && 'h-6',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="relative h-1.5 grow overflow-hidden rounded-full bg-surface-3">
        <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      {marks && (
        // The lane above the rail; before the thumbs, so they are drawn over it.
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-px h-2.25">
          {[...marks]
            .sort((a, b) => Number(a.end === undefined) - Number(b.end === undefined) || Number(a.current ?? false) - Number(b.current ?? false))
            .map((mark, i) => {
              const stretch = mark.end !== undefined
              const from = percent(mark.value)
              const to = percent(mark.end ?? mark.value)
              return (
                <span
                  key={i}
                  data-slot="slider-mark"
                  data-current={mark.current ? '' : undefined}
                  className={cn(
                    'absolute border-surface',
                    raised.has(mark) ? 'top-0' : 'bottom-0',
                    stretch ? 'min-w-0.5 border-s' : '-ms-0.5 w-1 border-x',
                    stretch ? (mark.current ? 'h-1.25' : 'h-0.75') : mark.current ? 'h-2' : 'h-1.25',
                    mark.current ? 'bg-primary' : 'bg-fg-muted',
                  )}
                  style={{ insetInlineStart: `${Math.min(from, to)}%`, width: stretch ? `${Math.abs(to - from)}%` : undefined }}
                />
              )
            })}
        </span>
      )}
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          data-slot="slider-thumb"
          id={i === 0 ? id : undefined}
          aria-label={thumbLabels?.[i] ?? (thumbs === 1 ? ariaLabel : undefined)}
          aria-labelledby={thumbs === 1 ? ariaLabelledby : undefined}
          aria-describedby={ariaDescribedby}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          aria-valuetext={thumbs === 1 ? ariaValuetext : undefined}
          className={cn('block size-4.5 cursor-grab rounded-full border-2 border-primary bg-surface shadow-sm transition-colors not-data-[disabled]:hover:bg-primary-soft not-data-[disabled]:active:bg-primary active:cursor-grabbing data-[disabled]:cursor-not-allowed', controlFocusClasses)}
        />
      ))}
    </SliderPrimitive.Root>
  )
}
