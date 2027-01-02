import { CircleHelp } from 'lucide-react'
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'

export interface ContextualHelpLabels {
  /** Names the button from the label it explains: "About Price (EUR)". */
  trigger?: (label: string) => string
}

export interface ContextualHelpProps {
  /** The label or title it explains, as people read it; it names the button. */
  label: string
  /** The panel's heading, which names it for screen readers. */
  title: ReactNode
  /** One to three sentences, and at most one Link. */
  children: ReactNode
  labels?: ContextualHelpLabels
  className?: string
}

const tabbable = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const tabbablesIn = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>(tabbable)].filter((element) => element.tabIndex >= 0)

/**
 * A ? button after a field label or a setting title that opens a short explanation people read on demand.
 *
 * Rules:
 * - Use it for an explanation people need now and then: what a value means, how it is counted, where to change it. One line everyone needs is the Field's help text; a label for an icon-only control is a Tooltip.
 * - Put it in FieldLabel's or SettingRow's `contextualHelp`, so it sits after the label, outside the `<label>`: the field keeps its own name and a label click still focuses the field.
 * - It opens on click, Enter or Space, never on hover. Focus moves into the panel; Escape returns it to the button; Tab out of the panel closes it.
 * - The panel holds a `title`, one to three sentences and at most one Link; no controls, images or lists. It is at most 280px wide and stays 16px inside the viewport.
 * - It stays enabled when its field is disabled, so it can say why. Opening one closes any other.
 * - Words come in `labels` (trigger).
 * - Accessibility: an icon button named "About <label>" (`labels.trigger`) opens a popover dialog named by its `title`; Enter, Space or a click opens it, focus moves into the panel, Escape returns focus to the button, and Tab or Shift+Tab out of the panel closes it and continues from the button; the ? icon is hidden; it stays enabled when its field is disabled.
 */
export function ContextualHelp({ label, title, children, labels, className }: ContextualHelpProps) {
  labels = useLabels('ContextualHelp', labels)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab') return
    const items = tabbablesIn(event.currentTarget)
    const active = document.activeElement
    const leaving = event.shiftKey ? active === event.currentTarget || active === items[0] : items.length === 0 || active === items.at(-1)
    if (!leaving) return
    event.preventDefault()
    setOpen(false)
    const button = triggerRef.current
    if (event.shiftKey || !button) return button?.focus()
    // The panel is portalled, so the browser's next stop would be the end of the page; continue after the button instead.
    const page = tabbablesIn(document).filter((element) => !event.currentTarget.contains(element))
    const next = page[page.indexOf(button) + 1]
    next?.focus()
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button ref={triggerRef} variant="ghost" size="sm" iconOnly data-slot="contextual-help" aria-label={labels?.trigger?.(label) ?? `About ${label}`} className={cn('size-6 text-fg-muted', className)}>
          <CircleHelp aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-labelledby={titleId}
        collisionPadding={16}
        onKeyDown={keyDown}
        className="grid w-max max-w-70 gap-1 p-3"
      >
        <p id={titleId} className="text-body font-semibold">{title}</p>
        <div className="text-small text-fg">{children}</div>
      </PopoverContent>
    </Popover>
  )
}
