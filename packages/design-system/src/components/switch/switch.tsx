import { Switch as SwitchPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'

/**
 * Rules:
 * - Takes effect immediately, with no Save button.
 * - If the change waits for Save, use a Checkbox instead.
 */
export function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border-strong bg-surface-3 transition-colors',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'enabled:hover:data-[state=unchecked]:border-fg-muted enabled:hover:data-[state=checked]:bg-primary-hover enabled:active:data-[state=unchecked]:bg-border enabled:active:data-[state=checked]:bg-primary-press',
        "before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']",
        focusRing,
        'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-3.5 translate-x-0.5 rounded-full bg-fg-muted transition-transform data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-primary-fg"
      />
    </SwitchPrimitive.Root>
  )
}
