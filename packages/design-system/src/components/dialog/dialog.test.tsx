import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, useState } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../dropdown-menu/dropdown-menu.js'
import { Dialog, DialogContent, DialogDescription, DialogBody, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './dialog.js'

function Example({ showClose, onAction = () => {} }: { showClose?: boolean; onAction?: () => void }) {
  return (
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent showClose={showClose}>
        <DialogHeader>
          <DialogTitle>Edit visit</DialogTitle>
          <DialogDescription>Change the time.</DialogDescription>
        </DialogHeader>
        <DialogFooter><button onClick={onAction}>Save</button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

describe('Dialog', () => {
  it('moves focus into the dialog and returns it to the trigger on close', async () => {
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await userEvent.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Edit visit' })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('has an X by default; it closes without calling the action', async () => {
    const onAction = vi.fn()
    render(<Example onAction={onAction} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onAction).not.toHaveBeenCalled()
  })

  it('can hide the X', async () => {
    render(<Example showClose={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('applies the size and stacks the footer below 480px', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog')).toHaveClass('max-w-[420px]')
    expect(screen.getByRole('button', { name: 'Save' }).parentElement).toHaveClass('flex-col-reverse')
  })

  it('has a wide size for a picture beside a list', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent size="xl">
          <DialogTitle>Recording</DialogTitle>
          <DialogDescription>d</DialogDescription>
        </DialogContent>
      </Dialog>,
    )
    expect(screen.getByRole('dialog')).toHaveClass('max-w-[960px]')
  })

  it('closes on a scrim click without calling the action', async () => {
    const onAction = vi.fn()
    render(<Example onAction={onAction} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onAction).not.toHaveBeenCalled()
  })

  it('caps the panel height and scrolls the body', async () => {
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Long</DialogTitle>
          <DialogDescription>d</DialogDescription>
          <DialogBody>Content</DialogBody>
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog')).toHaveClass('max-h-[calc(100dvh-32px)]')
    expect(screen.getByText('Content')).toHaveClass('overflow-y-auto')
  })

  it('leaves room in the scrolling body for a field focus glow', async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Edit</DialogTitle>
          <DialogDescription>d</DialogDescription>
          <DialogBody>Content</DialogBody>
        </DialogContent>
      </Dialog>,
    )
    expect(screen.getByText('Content')).toHaveClass('-m-2', 'p-2')
  })
})

describe('Dialog labels', () => {
  it('names the close button from German labels', async () => {
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent labels={{ close: 'Schließen' }}>
          <DialogTitle>Besuch</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })
})

describe('Dialog modality', () => {
  it('is described by its description and keeps Tab inside', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit visit', description: 'Change the time.' })
    for (let press = 0; press < 5; press += 1) {
      await userEvent.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
  })
})

describe('Dialog focus return without a DialogTrigger', () => {
  function Stateful({ onCloseAutoFocus, removeOpener }: { onCloseAutoFocus?: (event: Event) => void; removeOpener?: boolean }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        {!(removeOpener && open) && <button onClick={() => setOpen(true)}>Row action</button>}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
            <DialogTitle>Edit visit</DialogTitle>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  async function openAndClose() {
    await userEvent.click(screen.getByRole('button', { name: 'Row action' }))
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    // Radix returns focus from a timeout.
    await new Promise((resolve) => setTimeout(resolve))
  }

  it('returns focus to the element that had it', async () => {
    render(<Stateful />)
    await openAndClose()
    expect(screen.getByRole('button', { name: 'Row action' })).toHaveFocus()
  })

  it('leaves focus alone when the product prevents the default', async () => {
    const onCloseAutoFocus = vi.fn((event: Event) => event.preventDefault())
    render(<Stateful onCloseAutoFocus={onCloseAutoFocus} />)
    await openAndClose()
    expect(onCloseAutoFocus).toHaveBeenCalledOnce()
    expect(document.body).toHaveFocus()
  })

  it("keeps Radix's default when the opener is gone", async () => {
    render(<Stateful removeOpener />)
    await openAndClose()
    expect(document.body).toHaveFocus()
  })
})

describe('Dialog focus return, other ways in', () => {
  function Stateful({ autoFocus }: { autoFocus?: boolean }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button onClick={() => setOpen(true)}>Row action</button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Edit visit</DialogTitle>
            <input aria-label="Name" autoFocus={autoFocus} />
          </DialogContent>
        </Dialog>
      </>
    )
  }

  const settle = () => new Promise((resolve) => setTimeout(resolve))

  it('returns focus when a field inside takes it with autoFocus', async () => {
    render(<Stateful autoFocus />)
    await userEvent.click(screen.getByRole('button', { name: 'Row action' }))
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(screen.getByRole('button', { name: 'Row action' })).toHaveFocus()
  })

  it('keeps focus inside under StrictMode and still returns it', async () => {
    render(<StrictMode><Stateful /></StrictMode>)
    await userEvent.click(screen.getByRole('button', { name: 'Row action' }))
    await settle()
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(screen.getByRole('button', { name: 'Row action' })).toHaveFocus()
  })

  it("keeps Radix's default when nothing had focus", async () => {
    function Opened() {
      const [open, setOpen] = useState(true)
      return (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent aria-describedby={undefined}><DialogTitle>Edit visit</DialogTitle></DialogContent>
        </Dialog>
      )
    }
    render(<Opened />)
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(document.body).toHaveFocus()
  })

  it('returns to the trigger when a click leaves focus on a container around it, as Safari does', async () => {
    render(<div role="group" aria-label="Panel" tabIndex={-1}><Example /></div>)
    screen.getByRole('group', { name: 'Panel' }).focus()
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    await settle()
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
  })

  it('returns to the opener inside the outer dialog', async () => {
    function Nested() {
      const [open, setOpen] = useState(false)
      return (
        <Dialog>
          <DialogTrigger>Open</DialogTrigger>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Outer</DialogTitle>
            <button onClick={() => setOpen(true)}>Inner action</button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogContent aria-describedby={undefined}><DialogTitle>Inner</DialogTitle></DialogContent>
            </Dialog>
          </DialogContent>
        </Dialog>
      )
    }
    render(<Nested />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(screen.getByRole('button', { name: 'Inner action' }))
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(screen.getByRole('button', { name: 'Inner action' })).toHaveFocus()
  })

  it('cannot return to a menu button by itself when a menu item opened it', async () => {
    function FromMenu() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent><DropdownMenuItem onSelect={() => setOpen(true)}>Edit</DropdownMenuItem></DropdownMenuContent>
          </DropdownMenu>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent aria-describedby={undefined}><DialogTitle>Edit visit</DialogTitle></DialogContent>
          </Dialog>
        </>
      )
    }
    render(<FromMenu />)
    await userEvent.click(screen.getByRole('button', { name: 'Actions' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }))
    await settle()
    await userEvent.keyboard('{Escape}')
    await settle()
    expect(document.body).toHaveFocus()
  })

  it('still returns to the opener when reopened before the exit animation ends', async () => {
    function Reopenable() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Row action</button>
          <button onClick={() => setOpen(true)}>Shortcut</button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent aria-describedby={undefined}><DialogTitle>Edit visit</DialogTitle></DialogContent>
          </Dialog>
        </>
      )
    }
    const animation = holdExitAnimation()
    render(<Reopenable />)
    await userEvent.click(screen.getByRole('button', { name: 'Row action' }))
    await userEvent.keyboard('{Escape}')
    fireEvent.click(screen.getByText('Shortcut'))
    animation.release()
    await userEvent.keyboard('{Escape}')
    await new Promise((resolve) => setTimeout(resolve))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Row action' })).toHaveFocus()
    animation.restore()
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

describe('Dialog size="full"', () => {
  function Full({ size = 'full', onPointerDownOutside }: { size?: 'md' | 'full'; onPointerDownOutside?: () => void }) {
    return (
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent size={size} onPointerDownOutside={onPointerDownOutside}>
          <form className="contents">
            <DialogHeader>
              <DialogTitle>Import products</DialogTitle>
              <DialogDescription>Check the rows.</DialogDescription>
            </DialogHeader>
            <DialogBody>Rows</DialogBody>
            <DialogFooter><button type="button">Import</button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    )
  }
  const open = async () => userEvent.click(screen.getByRole('button', { name: 'Open' }))
  const pressScrim = () => userEvent.click(document.querySelector('[data-slot="dialog-overlay"]') as HTMLElement)

  it('fills the window less 16px, and the whole window below 760px', async () => {
    render(<Full />)
    await open()
    const dialog = screen.getByRole('dialog', { name: 'Import products' })
    expect(dialog).toHaveClass('inset-4', 'translate-x-0', 'translate-y-0', 'h-[calc(100dvh-32px)]')
    expect(dialog).not.toHaveClass('left-1/2', 'top-1/2', 'max-w-[420px]')
    expect(dialog).toHaveClass(
      'max-[760px]:inset-0', 'max-[760px]:h-dvh', 'max-[760px]:max-h-none', 'max-[760px]:w-full', 'max-[760px]:rounded-none', 'max-[760px]:border-0',
    )
  })

  it('keeps clear of the safe areas at every width, since a phone on its side is wider than 760px', async () => {
    render(<Full />)
    await open()
    expect(screen.getByRole('dialog')).toHaveClass(
      'pt-[max(1.25rem,env(safe-area-inset-top))]', 'pb-[max(1.25rem,env(safe-area-inset-bottom))]',
      'px-[max(1.25rem,env(safe-area-inset-left),env(safe-area-inset-right))]',
    )
    expect(screen.getByRole('button', { name: 'Close' })).toHaveClass(
      'top-[max(0.75rem,env(safe-area-inset-top))]', 'end-[max(0.75rem,env(safe-area-inset-left),env(safe-area-inset-right))]',
    )
  })

  it('stays open on a press outside, keeps the focus where it was and still calls the product handler', async () => {
    const onPointerDownOutside = vi.fn()
    render(<Full onPointerDownOutside={onPointerDownOutside} />)
    await open()
    const field = screen.getByRole('button', { name: 'Import' })
    field.focus()
    await pressScrim()
    expect(field).toHaveFocus()
    expect(screen.getByRole('dialog', { name: 'Import products' })).toBeInTheDocument()
    expect(onPointerDownOutside).toHaveBeenCalledOnce()
  })

  it('still closes on a press outside at md', async () => {
    render(<Full size="md" />)
    await open()
    await pressScrim()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each(['{Escape}', 'X'])('closes on %s and returns focus to the trigger', async (way) => {
    render(<Full />)
    await open()
    if (way === 'X') await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    else await userEvent.keyboard(way)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
  })

  it('keeps the footer at the bottom with a form around the body and footer', async () => {
    render(<Full />)
    await open()
    const dialog = screen.getByRole('dialog')
    const body = screen.getByText('Rows')
    expect(dialog).toHaveClass('flex', 'flex-col', 'h-[calc(100dvh-32px)]')
    expect(body.parentElement).toHaveClass('contents')
    expect(body.parentElement?.parentElement).toBe(dialog)
    expect(body).toHaveClass('flex-1')
  })

  it('scrolls the header and footer with the body in a low window', async () => {
    render(<Full size="md" />)
    await open()
    expect(screen.getByRole('dialog')).toHaveClass('overflow-y-auto')
    const body = screen.getByText('Rows')
    expect(body).toHaveClass('[@media(max-height:479px)]:flex-[1_0_auto]', 'overflow-y-auto')
    // wide content must scroll the body sideways, not the panel with its header and X
    expect(body).not.toHaveClass('[@media(max-height:479px)]:overflow-visible')
  })
})
