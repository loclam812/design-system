import { Tabs as TabsPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing, focusRingInset } from '../../lib/focus.js'

/**
 * Rules:
 * - Switch between views of the same object. Never for the steps of a flow.
 * - ← → move between tabs; Tab moves into the panel.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the tab, so nothing clips or covers it.
 * - In forced colors (Windows contrast themes) only the active tab is underlined (in the disabled colour when it is disabled), over a line under the whole list.
 * - In forced colors (Windows contrast themes) a disabled tab is grey at full strength.
 * - Accessibility: Radix `tablist`, `tab` and `tabpanel`; the list is one Tab stop, ← → move between tabs (disabled ones are skipped) and Tab moves into the panel; the active tab has `aria-selected`.
 */
export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn('w-full', className)} {...props} />
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn('flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)]', className)}
      {...props}
    />
  )
}

export function TabsTrigger({ className, onMouseDown, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      onMouseDown={(event) => {
        onMouseDown?.(event)
        // Radix focuses the tab from script on mousedown, and Chrome then shows the keyboard frame whenever the
        // previous element had it. Focusing first with focusVisible: false keeps a click frameless.
        if (!event.defaultPrevented && event.button === 0 && !event.ctrlKey) event.currentTarget.focus({ focusVisible: false })
      }}
      className={cn(
        'whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-body font-medium text-fg-muted transition-colors',
        'not-disabled:hover:text-fg enabled:active:bg-surface-2 data-[state=active]:border-primary data-[state=active]:text-fg',
        focusRingInset,
        'focus-visible:rounded-t-sm',
        'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('pt-4', focusRing, className)}
      {...props}
    />
  )
}
