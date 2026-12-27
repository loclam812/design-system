import { ChevronDown } from 'lucide-react'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'

/**
 * Rules:
 * - For long, secondary content the user opens when needed.
 * - Information people must not miss (a safety warning, a contract term) starts open and is never hidden behind a closed section: use `type="multiple"` and list it in `defaultValue`.
 * - Several sections can be open at once: use `type="multiple"`.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the title, so nothing clips or covers it.
 * - In forced colors (Windows contrast themes) a disabled title is grey at full strength.
 * - In forced colors (Windows contrast themes) the chevron takes the text colour of its title.
 * - Accessibility: each title is a button inside a heading, with `aria-expanded` and `aria-controls`, and its open panel is a region named by the title; Tab reaches each title, Enter and Space open or close it, and the arrow keys, Home and End move focus between titles, skipping disabled ones; focus stays on the title; the chevron is hidden from assistive tech.
 */
export function Accordion({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn('w-full overflow-hidden rounded-md border border-border bg-surface', className)}
      {...props}
    />
  )
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn('border-t border-border first:border-t-0', className)} {...props} />
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'group flex flex-1 items-center gap-2 px-3.5 py-3 text-start text-body font-medium transition-colors enabled:hover:bg-surface-2',
          focusRingInset,
          'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown aria-hidden className="ms-auto size-3 shrink-0 text-fg-muted transition-transform duration-(--duration-150) motion-reduce:transition-none group-data-[state=open]:rotate-180" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden text-body text-fg-muted motion-safe:data-[state=closed]:animate-accordion-up motion-safe:data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn('px-3.5 pb-3.5', className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}
