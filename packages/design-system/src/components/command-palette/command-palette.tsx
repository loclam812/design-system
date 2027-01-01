import { Command, defaultFilter, useCommandState } from 'cmdk'
import { Search } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { type ComponentProps, createContext, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { dialogMotion } from '../../lib/motion.js'
import { usePortalContainer } from '../../lib/portal-container.js'
import { useReturnFocus } from '../../lib/return-focus.js'
import { syncActiveOption } from '../../lib/sync-active-option.js'
import { Button } from '../button/button.js'
import { dialogScrimClasses } from '../dialog/dialog.js'
import { touchTextClasses } from '../input/control-classes.js'
import { selectTriggerClasses, listRowClasses } from '../select/select.js'
import { Spinner } from '../spinner/spinner.js'

const PaletteContext = createContext<{ close: () => void; countRemote: (change: number) => void }>({ close: () => {}, countRemote: () => {} })
const RemoteContext = createContext(false)

const matchReadable = (_value: string, search: string, keywords: string[] = []) =>
  Math.max(0, ...keywords.map((keyword) => defaultFilter(keyword, search)))

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export interface CommandPaletteLabels {
  tryAnother?: string
  cancel?: string
  noResults?: (query: string) => string
}

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Called as people type, so the product can fetch its remote groups. */
  onQueryChange?: (query: string) => void
  /** True while a remote group is fetching; hides the "No results" line until it ends. */
  loading?: boolean
  placeholder?: string
  /** The dialog's accessible name. */
  label?: string
  /** Listen for ⌘K / Ctrl+K. On by default; turn it off on every palette but the app's one. */
  shortcut?: boolean
  labels?: CommandPaletteLabels
  /** CommandGroups: Recent, Pages, Records, Actions. */
  children: ReactNode
}

function Empty({ tryAnother, noResults }: { tryAnother?: string; noResults?: (query: string) => string }) {
  const search = useCommandState((state) => state.search)
  return (
    <Command.Empty className="grid gap-1 px-4 py-8 text-center">
      <span className="text-body font-medium">{noResults?.(search) ?? `No results for "${search}"`}</span>
      <span className="text-small text-fg-muted">{tryAnother ?? 'Try another word or a shorter one.'}</span>
    </Command.Empty>
  )
}

/** For a button inside the palette: cmdk takes Enter for the highlighted item and cancels the button's click. */
function keepEnter(event: ReactKeyboardEvent<HTMLElement>) {
  if (event.key === 'Enter') event.stopPropagation()
}

/**
 * Jump to a page, open a record or run an action by typing, from anywhere: ⌘K on macOS, Ctrl+K elsewhere.
 * The product supplies the groups and items; the palette filters local items, opens and closes, and runs the choice.
 *
 * Rules:
 * - Use it for going somewhere or running something. To pick a value for a form, use Combobox.
 * - Open it from the AppBar `search` slot with CommandPaletteTrigger; the shortcut also opens it unless the focused element already handled ⌘K (a rich text editor). Mount one palette per app; any other copy (a preview) sets `shortcut={false}`.
 * - Groups in this order: Recent, Pages, Records, Actions. With an empty query, show up to 5 Recent items and a few suggested Actions; give a group at most 8 items and let the list scroll.
 * - Records from a server go in a `remote` group, which the palette does not filter: fetch on `onQueryChange`, set `loading` while it runs, and show CommandLoading, then the items or a CommandError with Retry.
 * - Choosing an item closes the palette, then runs it. An action that needs a confirm or more input opens the product's AlertDialog or Dialog after the palette closes; there are no nested pages.
 * - A dialog opened from here has no Trigger of its own, and the command that opened it is gone: send focus back with `onCloseAutoFocus` (after `preventDefault()`) on its content.
 * - Below 640px the palette fills the width at the top of the screen, with Cancel.
 * - A `shortcut` on an item is a hint only; the product binds the key itself.
 * - Words come in `labels` (tryAnother, cancel, noResults).
 * - In forced colors (Windows contrast themes) the highlighted command has a Highlight outline inside.
 * - In forced colors (Windows contrast themes) a disabled command is grey.
 * - In forced colors (Windows contrast themes) the text of the trigger is grey, like a placeholder.
 * - In forced colors (Windows contrast themes) icons take the text colour around them, a product's own icon colour included.
 * - Accessibility: A modal dialog named by `label` (a visually hidden title); focus lands in the search field on open; Esc closes it and focus returns to where it was, unless a dialog the chosen item opened has taken it, or the item moved it from an effect or a timeout; `autoFocus` and a `focus()` call directly in `onSelect` are pulled back, because focus is still trapped then. The trigger is named by its visible text and names its shortcut with `aria-keyshortcuts`, the ⌘K hint hidden from assistive tech; arrow keys and typing move the highlight, which the search names through `aria-activedescendant`, and Enter runs the item. Loading and error rows of a remote group are `status` text; Retry works with Enter or Space and puts focus back in the search field.
 */
export function CommandPalette({ open, onOpenChange, onQueryChange, loading = false, shortcut = true, placeholder = 'Search pages, records and actions', label = 'Command palette', labels, children }: CommandPaletteProps) {
  const [search, setSearch] = useState('')
  const [remoteItems, setRemoteItems] = useState(0)
  const container = usePortalContainer()
  const returnFocus = useReturnFocus()
  const countRemote = useCallback((change: number) => setRemoteItems((count) => count + change), [])

  useEffect(() => {
    if (!shortcut) return
    function toggle(event: KeyboardEvent) {
      if (event.defaultPrevented || event.key.toLowerCase() !== 'k' || !(isMac() ? event.metaKey : event.ctrlKey)) return
      event.preventDefault()
      changeOpen(!open)
    }
    document.addEventListener('keydown', toggle)
    return () => document.removeEventListener('keydown', toggle)
  })

  function changeOpen(next: boolean) {
    if (!next && search) changeSearch('')
    onOpenChange(next)
  }

  function onPaletteKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    // Held down since Retry or the opener moved focus here: cmdk would run the highlighted item.
    if (event.key === 'Enter' && event.repeat) event.preventDefault()
    if (!shortcut || isMac() || !event.ctrlKey || event.key.toLowerCase() !== 'k') return
    event.preventDefault()
    changeOpen(false)
  }

  function changeSearch(next: string) {
    setSearch(next)
    onQueryChange?.(next)
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={changeOpen}>
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay data-slot="command-palette-overlay" className={dialogScrimClasses} />
        <DialogPrimitive.Content
          data-slot="command-palette"
          aria-describedby={undefined}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
          className={cn(
            'fixed left-1/2 top-[12vh] z-50 flex max-h-[76vh] w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 flex-col overflow-hidden rounded-lg border border-border bg-surface text-fg shadow-lg',
            dialogMotion,
            'max-[639px]:inset-x-0 max-[639px]:top-0 max-[639px]:h-dvh max-[639px]:max-h-none max-[639px]:w-full max-[639px]:max-w-none max-[639px]:translate-x-0 max-[639px]:rounded-none max-[639px]:border-0',
          )}
        >
          {returnFocus.opener}
          <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
          <PaletteContext value={{ close: () => changeOpen(false), countRemote }}>
            <Command ref={syncActiveOption} label={placeholder} filter={matchReadable} onKeyDown={onPaletteKeyDown} className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-border px-4">
                <Search className="size-4 shrink-0 text-fg-muted" aria-hidden />
                <Command.Input
                  value={search}
                  onValueChange={changeSearch}
                  placeholder={`${placeholder}…`}
                  className={cn('h-12 min-w-0 flex-1 bg-transparent text-body outline-hidden placeholder:text-fg-muted', touchTextClasses)}
                />
                <DialogPrimitive.Close asChild>
                  <Button variant="ghost" size="sm" onKeyDown={keepEnter} className="min-[640px]:hidden">{labels?.cancel ?? 'Cancel'}</Button>
                </DialogPrimitive.Close>
              </div>
              <Command.List label={placeholder} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
                {!loading && remoteItems === 0 && <Empty tryAnother={labels?.tryAnother} noResults={labels?.noResults} />}
                {children}
              </Command.List>
            </Command>
          </PaletteContext>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export interface CommandGroupProps extends Omit<ComponentProps<typeof Command.Group>, 'heading'> {
  heading: string
  /** Items the product fetched from a server: shown as given, never filtered by the palette. */
  remote?: boolean
}

export function CommandGroup({ heading, remote = false, className, ...props }: CommandGroupProps) {
  return (
    <RemoteContext value={remote}>
      <Command.Group
        heading={heading}
        forceMount={remote || undefined}
        className={cn(
          remote && '[&:not(:has([cmdk-item],[role=status]))]:hidden',
          '[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-fg-muted',
          className,
        )}
        {...props}
      />
    </RemoteContext>
  )
}

export interface CommandItemProps extends Omit<ComponentProps<typeof Command.Item>, 'onSelect'> {
  /** A unique id. The palette matches the title (string children) and `keywords`, never this id. */
  value: string
  icon?: ReactNode
  /** One muted line after the title, such as the record's kind. */
  meta?: ReactNode
  /** A hint such as "⌘N"; the product binds the key itself. */
  shortcut?: string
  /** Runs as the palette closes, while focus is still trapped: to focus anything but a dialog, do it in an effect or a timeout, not with `autoFocus` or directly here. */
  onSelect?: () => void
}

export function CommandItem({ value, icon, meta, shortcut, onSelect, keywords, className, children, ...props }: CommandItemProps) {
  const { close, countRemote } = useContext(PaletteContext)
  const remote = useContext(RemoteContext)
  useEffect(() => {
    if (!remote) return
    countRemote(1)
    return () => countRemote(-1)
  }, [remote, countRemote])
  return (
    <Command.Item
      data-slot="command-palette-item"
      value={value}
      keywords={[...(keywords ?? []), ...(typeof children === 'string' ? [children] : [])]}
      forceMount={remote || undefined}
      onSelect={() => {
        close()
        onSelect?.()
      }}
      className={cn(listRowClasses, 'h-auto min-h-control gap-2.5 px-2.5 py-1.5 data-[selected=true]:bg-surface-2 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-fg-muted', className)}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">
        {children}
        {meta && <span className="ms-2 text-small text-fg-muted">{meta}</span>}
      </span>
      {shortcut && <kbd className="font-mono text-caption text-fg-muted">{shortcut}</kbd>}
    </Command.Item>
  )
}

export function CommandLoading({ children = 'Searching…' }: { children?: ReactNode }) {
  return (
    <div role="status" className="flex items-center gap-2.5 px-2.5 py-2 text-small text-fg-muted">
      <Spinner />
      {children}
    </div>
  )
}

export interface CommandErrorLabels {
  retry?: string
}

/**
 * Rules:
 * - Words come in `labels` (retry).
 */
export function CommandError({ children, onRetry, labels }: { children: ReactNode; onRetry: () => void; labels?: CommandErrorLabels }) {
  return (
    <div role="status" className="flex items-center gap-2.5 px-2.5 py-2 text-small text-fg-muted">
      <span className="min-w-0 flex-1">{children}</span>
      <Button
        variant="outline"
        size="sm"
        onKeyDown={keepEnter}
        onClick={(event) => {
          // Retry unmounts; the search takes focus so typing goes on.
          event.currentTarget.closest('[cmdk-root]')?.querySelector<HTMLElement>('[cmdk-input]')?.focus()
          onRetry()
        }}
      >
        {labels?.retry ?? 'Retry'}
      </Button>
    </div>
  )
}

export interface CommandPaletteTriggerProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** The text it shows, like a search field's placeholder. */
  placeholder?: string
  /** The name of the Ctrl key in the shortcut it shows off a Mac. */
  controlKey?: string
}

/** The search field in the AppBar: a button that opens the palette and shows the platform's shortcut. */
export function CommandPaletteTrigger({ placeholder = 'Search', controlKey = 'Ctrl', className, onClick, ...props }: CommandPaletteTriggerProps) {
  const [keys, setKeys] = useState(`${controlKey} K`)
  useEffect(() => setKeys(isMac() ? '⌘K' : `${controlKey} K`), [controlKey])
  return (
    <button type="button" data-slot="command-palette-trigger" aria-keyshortcuts={keys === '⌘K' ? 'Meta+K' : 'Control+K'} className={cn(selectTriggerClasses, focusRing, 'w-full max-w-80 text-fg-muted', className)} onClick={(event) => {
      // Safari does not focus a clicked button, and the palette returns focus to whatever had it.
      event.currentTarget.focus()
      onClick?.(event)
    }} {...props}>
      <span className="flex min-w-0 items-center gap-2">
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{placeholder}…</span>
      </span>
      <kbd aria-hidden="true" className="shrink-0 rounded-sm border border-border px-1.5 font-mono text-caption">{keys}</kbd>
    </button>
  )
}
