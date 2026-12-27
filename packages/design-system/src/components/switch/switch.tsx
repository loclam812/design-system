import { Switch as SwitchPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { blockWhile } from '../../lib/block-while.js'
import { focusRing } from '../../lib/focus.js'
import { Spinner } from '../spinner/spinner.js'

/**
 * Rules:
 * - Takes effect immediately, with no Save button.
 * - If the change waits for Save, use a Checkbox instead.
 * - While the change saves, set `loading`: the switch keeps focus but takes no input until it ends.
 * - Mirrors in right-to-left when wrapped in DirectionProvider: the thumb travels toward the end of the line.
 * - In forced colors (Windows contrast themes) an on switch fills its track; a disabled one is grey.
 * - In forced colors (Windows contrast themes) a disabled switch is at full strength.
 * - In forced colors (Windows contrast themes) an invalid track has a 2px border; a valid one has 1px.
 * - Accessibility: `role="switch"` with `aria-checked`, named by its label or `aria-label`; one Tab stop, and Space toggles it; `loading` sets `aria-busy` and `aria-disabled`, keeps focus, and ignores Space and clicks; the spinner is hidden from assistive tech; `disabled` takes it out of the Tab order.
 */
export function Switch({ className, loading, children, ...props }: ComponentProps<typeof SwitchPrimitive.Root> & { loading?: boolean }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border-strong bg-surface-3 transition-colors',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'enabled:not-aria-busy:hover:data-[state=unchecked]:border-fg-muted enabled:not-aria-busy:hover:data-[state=checked]:bg-primary-hover enabled:not-aria-busy:active:data-[state=unchecked]:bg-border enabled:not-aria-busy:active:data-[state=checked]:bg-primary-press',
        "before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']",
        focusRing,
        'data-state:aria-invalid:border-danger enabled:not-aria-busy:hover:data-state:aria-invalid:border-danger aria-invalid:focus-visible:ring-danger-ring aria-invalid:focus-visible:shadow-none',
        'cursor-pointer aria-busy:cursor-progress disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
      {...blockWhile(loading)}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none grid size-3.5 translate-x-0.5 rtl:-translate-x-0.5 place-items-center rounded-full bg-fg-muted text-surface transition-transform data-[state=checked]:translate-x-[18px] rtl:data-[state=checked]:-translate-x-[18px] data-[state=checked]:bg-primary-fg data-[state=checked]:text-primary"
      >
        {loading && <Spinner className="size-2.5 border" />}
      </SwitchPrimitive.Thumb>
      {children}
    </SwitchPrimitive.Root>
  )
}
