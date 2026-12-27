import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { type ComponentProps, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'

const trackClasses = 'inline-flex gap-0.5 rounded-md border border-border bg-surface-2 p-[3px]'
const itemClasses = [
  'rounded-sm px-2.5 py-1 text-small font-medium text-fg-muted transition-colors',
  'data-[state=on]:bg-surface data-[state=on]:text-fg data-[state=on]:shadow-sm',
  'enabled:hover:text-fg enabled:active:data-[state=off]:bg-surface-3',
  focusRing,
  'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
]

type Thumb = { start: number; y: number; width: number; height: number }

/** Measures the active item so one thumb can slide between items; until it has a size the item paints itself. */
function useThumb(current: string | undefined) {
  const root = useRef<HTMLDivElement | null>(null)
  const [thumb, setThumb] = useState<Thumb>()
  const [animate, setAnimate] = useState(false)
  useLayoutEffect(() => {
    const track = root.current
    if (!track) return
    const measure = () => {
      const active = track.querySelector<HTMLElement>('[data-slot=segmented-control-item][data-state=on]')
      if (!active || !active.offsetWidth) {
        setAnimate(false)
        return setThumb(undefined)
      }
      // From the start edge: it stays the same when the page changes direction, which resizes nothing and so measures nothing.
      const rtl = getComputedStyle(track).direction === 'rtl'
      const start = rtl ? track.clientWidth - active.offsetLeft - active.offsetWidth : active.offsetLeft
      setThumb({ start, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight })
    }
    measure()
    const frame = requestAnimationFrame(() => setAnimate(true))
    if (typeof ResizeObserver === 'undefined') return () => cancelAnimationFrame(frame)
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [current])
  return { root, thumb, animate }
}

type SingleProps = Omit<ComponentProps<typeof ToggleGroupPrimitive.Root>, 'type' | 'value' | 'defaultValue' | 'onValueChange'>

export type SegmentedControlProps = SingleProps & {
  onValueChange?: (value: string) => void
} & ({ value: string; defaultValue?: never } | { value?: never; defaultValue: string })

/**
 * Rules:
 * - SegmentedControl switches between 2 to 5 views of the same content (Day / Week / Month). It acts at once, with no Save.
 * - More than 5 options, or a choice inside a form: use RadioGroup or Select.
 * - It always has one active item: pass `value` or `defaultValue` (required by the type); clicking the active item does nothing.
 * - In forced colors (Windows contrast themes) the active item is filled; when disabled it has a grey edge.
 * - In forced colors (Windows contrast themes) a disabled item is grey at full strength.
 * - Accessibility: a `radiogroup` of `radio` items, one always checked, named by the `aria-label` or `aria-labelledby` you pass; the group is one Tab stop, the arrow keys move focus between items, and Space or Enter selects the focused one at once; a disabled item is skipped; the sliding thumb is hidden from assistive tech.
 */
export function SegmentedControl({ className, value, defaultValue, onValueChange, children, ref, ...props }: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue)
  const current = value ?? inner
  const { root, thumb, animate } = useThumb(current)
  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      root.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) (ref as { current: HTMLDivElement | null }).current = node
    },
    [root, ref],
  )
  return (
    <ToggleGroupPrimitive.Root
      ref={setRef}
      data-slot="segmented-control"
      data-thumb-ready={thumb ? '' : undefined}
      type="single"
      className={cn(trackClasses, 'group/segmented relative isolate', className)}
      value={current}
      onValueChange={(next) => {
        if (!next) return
        setInner(next)
        onValueChange?.(next)
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="segmented-control-thumb"
        className={cn(
          'pointer-events-none absolute -z-10 rounded-sm bg-surface shadow-sm',
          animate && 'transition-[inset-inline-start,top,width,height] duration-(--duration-200) ease-(--ease-standard)',
          'motion-reduce:transition-none',
          !thumb && 'invisible',
        )}
        style={thumb && { width: thumb.width, height: thumb.height, insetInlineStart: thumb.start, top: thumb.y }}
      />
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

export function SegmentedControlItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="segmented-control-item"
      className={cn(
        itemClasses,
        'group-data-[thumb-ready]/segmented:data-[state=on]:bg-transparent group-data-[thumb-ready]/segmented:data-[state=on]:shadow-none',
        className,
      )}
      {...props}
    />
  )
}

type MultipleProps = Omit<ComponentProps<typeof ToggleGroupPrimitive.Root>, 'type' | 'value' | 'defaultValue' | 'onValueChange'>

export interface ToggleGroupProps extends MultipleProps {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

/**
 * Rules:
 * - ToggleGroup turns several options on or off (opening days). Each button is independent.
 * - In forced colors (Windows contrast themes) a pressed button is filled; when disabled it has a grey edge.
 * - In forced colors (Windows contrast themes) a disabled button is grey at full strength.
 * - Accessibility: a `toolbar` (Radix renders `type="multiple"` as one) named by the `aria-label` you pass, of buttons each with `aria-pressed`; the group is one Tab stop, the arrow keys move focus between buttons, and Space or Enter toggles the focused one on its own.
 */
export function ToggleGroup({ className, ...props }: ToggleGroupProps) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" type="multiple" className={cn(trackClasses, className)} {...props} />
}

export function ToggleGroupItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return <ToggleGroupPrimitive.Item data-slot="toggle-group-item" className={cn(itemClasses, className)} {...props} />
}
