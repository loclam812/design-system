import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, useRef, useState } from 'react'
import { CommandError, CommandGroup, CommandItem, CommandLoading, CommandPalette, CommandPaletteTrigger } from './command-palette.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

function Palette({ onRun = (_target: string) => {}, loading = false, failed = false, onRetry = () => {}, initialOpen = false }) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <>
      <CommandPaletteTrigger onClick={() => setOpen(true)} />
      <CommandPalette open={open} onOpenChange={setOpen} loading={loading}>
        <CommandGroup heading="Pages">
          <CommandItem value="customers" onSelect={() => onRun('customers')}>Customers</CommandItem>
          <CommandItem value="orders" onSelect={() => onRun('orders')}>Orders</CommandItem>
        </CommandGroup>
        <CommandGroup heading="Records" remote>
          {loading && <CommandLoading />}
          {failed && <CommandError onRetry={onRetry}>Could not search records.</CommandError>}
          {!loading && !failed && <CommandItem value="record-ana" onSelect={() => onRun('ana')}>Ana Weber</CommandItem>}
        </CommandGroup>
      </CommandPalette>
    </>
  )
}

describe('CommandPalette', () => {
  it('closes with Ctrl+K from inside the search field off a Mac', async () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    render(<Palette initialOpen />)
    const search = await screen.findByRole('combobox', { name: 'Search pages, records and actions' })
    fireEvent.keyDown(search, { key: 'k', ctrlKey: true })
    expect(screen.queryByRole('dialog')).toBeNull()
    platform.mockRestore()
  })

  it('names its list like its search, with no English word of its own', async () => {
    render(<CommandPalette open onOpenChange={() => {}} placeholder="Seiten suchen"><CommandItem value="a">Kunden</CommandItem></CommandPalette>)
    expect(await screen.findByRole('listbox')).toHaveAccessibleName('Seiten suchen')
  })

  it('keeps Ctrl+N and Ctrl+P moving the highlight, off a Mac', async () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    render(<Palette initialOpen />)
    const search = await screen.findByRole('combobox', { name: 'Search pages, records and actions' })
    await waitFor(() => expect(screen.getByRole('option', { name: 'Customers' })).toHaveAttribute('aria-selected', 'true'))
    fireEvent.keyDown(search, { key: 'n', ctrlKey: true })
    await waitFor(() => expect(screen.getByRole('option', { name: 'Orders' })).toHaveAttribute('aria-selected', 'true'))
    fireEvent.keyDown(search, { key: 'p', ctrlKey: true })
    await waitFor(() => expect(screen.getByRole('option', { name: 'Customers' })).toHaveAttribute('aria-selected', 'true'))
    platform.mockRestore()
  })

  it('opens with Ctrl+K, with focus in the search field, and closes with Escape', async () => {
    const user = userEvent.setup()
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    render(<Palette />)
    fireEvent.keyDown(document, { key: 'k', metaKey: true })
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
    const search = await screen.findByRole('combobox', { name: 'Search pages, records and actions' })
    expect(search).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    platform.mockRestore()
  })

  it('leaves the shortcut alone when something else already handled it', () => {
    render(<Palette />)
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    event.preventDefault()
    document.dispatchEvent(event)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('ignores the shortcut when it is turned off, for a second palette on the page', () => {
    const onOpenChange = vi.fn()
    render(<CommandPalette open={false} onOpenChange={onOpenChange} shortcut={false}><CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup></CommandPalette>)
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
    fireEvent.keyDown(document, { key: 'k', metaKey: true })
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('filters local items as people type, but never the remote group the product fetched', async () => {
    const user = userEvent.setup()
    render(<Palette initialOpen />)
    await user.type(screen.getByRole('combobox'), 'ord')
    expect(screen.getByRole('option', { name: 'Orders' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Customers' })).toBeNull()
    expect(screen.getByRole('option', { name: 'Ana Weber' })).toBeInTheDocument()
  })

  it('points assistive tech at the highlighted item on open and after typing', async () => {
    render(<Palette initialOpen />)
    const search = await screen.findByRole('combobox', { name: 'Search pages, records and actions' })
    await waitFor(() => expect(search).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Customers' }).id))
    await userEvent.type(search, 'orders')
    await waitFor(() => expect(search).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Orders' }).id))
  })

  it('matches what people read, the title and keywords, never the id in value', async () => {
    const user = userEvent.setup()
    render(
      <CommandPalette open onOpenChange={() => {}}>
        <CommandGroup heading="Pages">
          <CommandItem value="page-orders">Orders</CommandItem>
          <CommandItem value="page-lab" keywords={['tests']}>Lab results</CommandItem>
        </CommandGroup>
      </CommandPalette>,
    )
    await user.type(screen.getByRole('combobox'), 'page')
    expect(screen.queryByRole('option')).toBeNull()
    await user.clear(screen.getByRole('combobox'))
    await user.type(screen.getByRole('combobox'), 'tests')
    expect(screen.getByRole('option', { name: 'Lab results' })).toBeInTheDocument()
  })

  it('hides a remote group that has nothing to show: no items, no loading row, no error row', () => {
    render(
      <CommandPalette open onOpenChange={() => {}}>
        <CommandGroup heading="Customers" remote />
      </CommandPalette>,
    )
    expect(document.querySelector('[data-command=group]')).toHaveClass('[&:not(:has([data-command=item],[role=status]))]:hidden')
  })

  it('shows remote items as given, whatever the search, and takes one that a part of the product adds later', async () => {
    const user = userEvent.setup()
    function Records() {
      const [found, setFound] = useState(['Zoe Order', 'Order Ltd'])
      return (
        <>
          {found.map((name) => <CommandItem key={name} value={name}>{name}</CommandItem>)}
          <CommandError onRetry={() => setFound([...found, 'Late'])}>More</CommandError>
        </>
      )
    }
    render(<CommandPalette open onOpenChange={() => {}}><CommandGroup heading="Records" remote><Records /></CommandGroup></CommandPalette>)
    const names = () => screen.queryAllByRole('option').map((option) => option.textContent)
    await user.type(screen.getByRole('combobox'), 'order')
    expect(names()).toEqual(['Zoe Order', 'Order Ltd'])
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(names()).toEqual(['Zoe Order', 'Order Ltd', 'Late'])
    expect(screen.getByRole('combobox')).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByRole('option', { name: 'Late' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Late' }).id)
  })

  it('closes first, then runs the chosen item', async () => {
    const user = userEvent.setup()
    const order: string[] = []
    function Spy() {
      const [open, setOpen] = useState(true)
      return (
        <CommandPalette open={open} onOpenChange={(next) => { order.push(`open:${next}`); setOpen(next) }}>
          <CommandGroup heading="Actions">
            <CommandItem value="create" onSelect={() => order.push('run')}>Create order</CommandItem>
          </CommandGroup>
        </CommandPalette>
      )
    }
    render(<Spy />)
    await user.keyboard('{Enter}')
    expect(order).toEqual(['open:false', 'run'])
  })

  it('says what found nothing, unless results are still loading', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<CommandPalette open onOpenChange={() => {}}><CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup></CommandPalette>)
    await user.type(screen.getByRole('combobox'), 'zz')
    expect(screen.getByText('No results for "zz"')).toBeInTheDocument()
    rerender(<CommandPalette open onOpenChange={() => {}} loading><CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup></CommandPalette>)
    expect(screen.queryByText('No results for "zz"')).toBeNull()
  })

  it('does not say "No results" beside remote items the product fetched', async () => {
    const user = userEvent.setup()
    render(<Palette initialOpen />)
    await user.type(screen.getByRole('combobox'), 'ana')
    expect(screen.getByText('Ana Weber')).toBeInTheDocument()
    expect(screen.queryByText('No results for "ana"')).toBeNull()
  })

  it('tells the product the query is empty when the palette closes', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(true)
      return (
        <CommandPalette open={open} onOpenChange={setOpen} onQueryChange={onQueryChange}>
          <CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup>
        </CommandPalette>
      )
    }
    render(<Controlled />)
    await user.type(screen.getByRole('combobox'), 'jon')
    onQueryChange.mockClear()
    await user.keyboard('{Escape}')
    expect(onQueryChange).toHaveBeenLastCalledWith('')
  })

  it('clears the query too when the shortcut closes it', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    function Controlled() {
      const [open, setOpen] = useState(true)
      return (
        <CommandPalette open={open} onOpenChange={setOpen} onQueryChange={onQueryChange}>
          <CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup>
        </CommandPalette>
      )
    }
    render(<Controlled />)
    await user.type(screen.getByRole('combobox'), 'jon')
    onQueryChange.mockClear()
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true })
    expect(onQueryChange).toHaveBeenLastCalledWith('')
    platform.mockRestore()
  })

  it('shows a polite loading row and an error row with Retry in a remote group', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { unmount } = render(<Palette initialOpen loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Searching…')
    unmount()
    render(<Palette initialOpen failed onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it.each(['{Enter}', ' '])('retries a failed remote group with "%s" on Retry and returns focus to the search', async (key) => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<Palette initialOpen failed onRetry={onRetry} />)
    screen.getByRole('button', { name: 'Retry' }).focus()
    await user.keyboard(key)
    expect(onRetry).toHaveBeenCalledOnce()
    expect(screen.getByRole('combobox')).toHaveFocus()
  })

  it('closes on Enter on Cancel, without running the highlighted command', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()
    render(<Palette initialOpen onRun={onRun} />)
    await waitFor(() => expect(screen.getByRole('option', { name: 'Customers' })).toHaveAttribute('aria-selected', 'true'))
    screen.getByRole('button', { name: 'Cancel' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onRun).not.toHaveBeenCalled()
  })

  it('runs nothing while Enter is held down from the control that moved focus to the search', async () => {
    const onRun = vi.fn()
    render(<Palette initialOpen onRun={onRun} />)
    await waitFor(() => expect(screen.getByRole('option', { name: 'Customers' })).toHaveAttribute('aria-selected', 'true'))
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter', repeat: true })
    expect(onRun).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    expect(onRun).toHaveBeenCalledExactlyOnceWith('customers')
  })

  it('renders an item with its meta line and shortcut hint', () => {
    render(
      <CommandPalette open onOpenChange={() => {}}>
        <CommandGroup heading="Actions">
          <CommandItem value="create" meta="Opens a new order" shortcut="⌘N">Create order</CommandItem>
        </CommandGroup>
      </CommandPalette>,
    )
    const item = screen.getByRole('option', { name: /Create order/ })
    expect(item).toHaveTextContent('Create orderOpens a new order⌘N')
  })

  describe('the order of what matches', () => {
    const names = () => screen.queryAllByRole('option').map((option) => option.textContent)
    const open = () =>
      render(
        <CommandPalette open onOpenChange={() => {}}>
          <CommandGroup heading="Pages">
            <CommandItem value="p1">Analytics</CommandItem>
            <CommandItem value="p2">Invoice border settings</CommandItem>
          </CommandGroup>
          <CommandGroup heading="Records">
            <CommandItem value="r1">Reorder stock rules</CommandItem>
            <CommandItem value="r2">Order</CommandItem>
          </CommandGroup>
        </CommandPalette>,
      )

    it('puts the best match first in each group and keeps the groups where they are', async () => {
      open()
      await userEvent.type(screen.getByRole('combobox'), 'order')
      await waitFor(() => expect(names()).toEqual(['Invoice border settings', 'Order', 'Reorder stock rules']))
      expect(screen.getByRole('option', { name: 'Invoice border settings' })).toHaveAttribute('aria-selected', 'true')
    })

    it('moves the highlight in the order shown', async () => {
      open()
      await userEvent.type(screen.getByRole('combobox'), 'order')
      await waitFor(() => expect(names()).toHaveLength(3))
      await userEvent.keyboard('{ArrowDown}')
      await waitFor(() => expect(screen.getByRole('option', { name: 'Order' })).toHaveAttribute('aria-selected', 'true'))
      await userEvent.keyboard('{End}')
      await waitFor(() => expect(screen.getByRole('option', { name: 'Reorder stock rules' })).toHaveAttribute('aria-selected', 'true'))
    })

    it('hides the heading of a group with no match, and every heading when nothing matches', async () => {
      open()
      const search = screen.getByRole('combobox')
      await userEvent.type(search, 'reorder')
      await waitFor(() => expect(screen.getByText('Pages')).not.toBeVisible())
      expect(screen.getByText('Records')).toBeVisible()
      await userEvent.type(search, 'zzz')
      await waitFor(() => expect(screen.getByText('Records')).not.toBeVisible())
      expect(screen.getByText('Pages')).not.toBeVisible()
    })

    it('goes back to the given order when the search is emptied', async () => {
      open()
      const search = screen.getByRole('combobox')
      await userEvent.type(search, 'order')
      await waitFor(() => expect(names()).toEqual(['Invoice border settings', 'Order', 'Reorder stock rules']))
      await userEvent.clear(search)
      await waitFor(() => expect(names()).toEqual(['Analytics', 'Invoice border settings', 'Reorder stock rules', 'Order']))
    })
  })
})

describe('CommandPaletteTrigger', () => {
  it('looks like a search field and names the platform shortcut', () => {
    const platform = vi.spyOn(navigator, 'platform', 'get')
    platform.mockReturnValue('MacIntel')
    const { unmount } = render(<CommandPaletteTrigger />)
    expect(screen.getByRole('button', { name: 'Search…' })).toHaveTextContent('⌘K')
    unmount()
    platform.mockReturnValue('Win32')
    render(<CommandPaletteTrigger />)
    expect(screen.getByRole('button', { name: 'Search…' })).toHaveTextContent('Ctrl K')
    platform.mockRestore()
  })

  it('takes its name from its visible text and hides the shortcut hint, announced as a key shortcut instead', () => {
    render(<CommandPaletteTrigger placeholder="Search orders" />)
    const trigger = screen.getByRole('button', { name: 'Search orders…' })
    expect(trigger).not.toHaveAttribute('aria-label')
    expect(trigger).toHaveAttribute('aria-keyshortcuts')
    expect(trigger.querySelector('kbd')).toHaveAttribute('aria-hidden', 'true')
  })

  it('names the control key from controlKey', () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    render(<CommandPaletteTrigger controlKey="Strg" />)
    expect(screen.getByRole('button', { name: 'Search…' })).toHaveTextContent('Strg K')
    platform.mockRestore()
  })
})

describe('CommandPalette labels', () => {
  it('shows the empty hint and the cancel button from German labels', async () => {
    const user = userEvent.setup()
    render(
      <CommandPalette open onOpenChange={() => {}} labels={{ tryAnother: 'Versuchen Sie ein anderes Wort.', cancel: 'Abbrechen' }}>
        <CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup>
      </CommandPalette>,
    )
    await user.type(screen.getByRole('combobox'), 'zz')
    expect(screen.getByText('Versuchen Sie ein anderes Wort.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abbrechen' })).toBeInTheDocument()
  })

  it('names the retry button of an error row from German labels', () => {
    render(<CommandError onRetry={() => {}} labels={{ retry: 'Erneut versuchen' }}>Fehler</CommandError>)
    expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeInTheDocument()
  })

  it('writes the empty headline from a German label', async () => {
    const user = userEvent.setup()
    render(
      <CommandPalette open onOpenChange={() => {}} labels={{ noResults: (query) => `Keine Ergebnisse für "${query}"` }}>
        <CommandGroup heading="Pages"><CommandItem value="orders">Orders</CommandItem></CommandGroup>
      </CommandPalette>,
    )
    await user.type(screen.getByRole('combobox'), 'zz')
    expect(screen.getByText('Keine Ergebnisse für "zz"')).toBeInTheDocument()
  })
})

describe('CommandPalette accessibility', () => {
  it('is a dialog named by its label and tells the trigger its shortcut', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    const trigger = screen.getByRole('button', { name: 'Search…' })
    expect(trigger).toHaveAttribute('aria-keyshortcuts')
    await user.click(trigger)
    expect(await screen.findByRole('dialog', { name: 'Command palette' })).toBeInTheDocument()
  })
})

describe('CommandPalette focus return', () => {
  it('returns focus to the trigger on close, even where a click does not focus a button', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    const trigger = screen.getByRole('button', { name: 'Search…' })
    fireEvent.click(trigger)
    await screen.findByRole('dialog', { name: 'Command palette' })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it('returns focus to where it was when the shortcut opened it', async () => {
    const user = userEvent.setup()
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    render(<><input aria-label="Note" /><Palette /></>)
    const note = screen.getByRole('textbox', { name: 'Note' })
    note.focus()
    fireEvent.keyDown(note, { key: 'k', ctrlKey: true })
    await screen.findByRole('dialog', { name: 'Command palette' })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(note).toHaveFocus())
    platform.mockRestore()
  })

  it('leaves focus where the chosen item moved it', async () => {
    const user = userEvent.setup()
    render(<><input aria-label="Note" /><Palette onRun={() => setTimeout(() => screen.getByLabelText('Note').focus())} /></>)
    await user.click(screen.getByRole('button', { name: 'Search…' }))
    await user.click(await screen.findByRole('option', { name: 'Orders' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus()
  })
})

describe('CommandPalette focus return', () => {
  it('still returns to the opener when reopened before the exit animation ends', async () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('Win32')
    const animation = holdExitAnimation()
    const user = userEvent.setup()
    render(<><input aria-label="Note" /><Palette /></>)
    const note = screen.getByRole('textbox', { name: 'Note' })
    note.focus()
    fireEvent.keyDown(note, { key: 'k', ctrlKey: true })
    await screen.findByRole('dialog', { name: 'Command palette' })
    await user.keyboard('{Escape}')
    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    animation.release()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(note).toHaveFocus())
    animation.restore()
    platform.mockRestore()
  })
})

describe('CommandPalette focus into an inline field', () => {
  it('keeps focus in a field the product focuses from an effect', async () => {
    const user = userEvent.setup()
    function Inline() {
      const [open, setOpen] = useState(true)
      const [adding, setAdding] = useState(false)
      const note = useRef<HTMLInputElement>(null)
      useEffect(() => {
        if (adding) note.current?.focus()
      }, [adding])
      return (
        <>
          {adding && <input ref={note} aria-label="Note" />}
          <CommandPalette open={open} onOpenChange={setOpen}>
            <CommandGroup heading="Actions">
              <CommandItem value="add" onSelect={() => setAdding(true)}>Add note</CommandItem>
            </CommandGroup>
          </CommandPalette>
        </>
      )
    }
    render(<Inline />)
    await user.click(screen.getByRole('option', { name: 'Add note' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus()
  })
})

/** Keeps a closed overlay mounted, as its exit animation does in a browser. */
function holdExitAnimation() {
  const real = window.getComputedStyle.bind(window)
  let held = true
  const spy = vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const style = real(element, pseudo)
    const state = element.getAttribute('data-state')
    if (state) Object.defineProperty(style, 'animationName', { configurable: true, get: () => (held ? element.getAttribute('data-state') : 'none') })
    return style
  })
  return { release: () => { held = false }, restore: () => spy.mockRestore() }
}
