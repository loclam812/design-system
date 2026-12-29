import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from './sheet.js'

function Example(props: { side?: 'left' | 'right'; size?: 'md' | 'lg' | 'xl' }) {
  return (
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent {...props}>
        <SheetHeader>
          <SheetTitle>Anna Weber</SheetTitle>
          <SheetDescription>34 · Insurance A123456789</SheetDescription>
        </SheetHeader>
        <SheetBody>Details</SheetBody>
        <SheetFooter><button>Edit record</button></SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

describe('Sheet', () => {
  it('is a dialog with an accessible name and an X', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog', { name: 'Anna Weber' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('closes on X and returns focus to the trigger', async () => {
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes on Escape', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens from the right at 400px by default and supports left and lg', async () => {
    const { unmount } = render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog')).toHaveClass('right-0', 'w-full', 'min-[480px]:w-[400px]')
    unmount()
    render(<Example side="left" size="lg" />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog')).toHaveClass('left-0', 'min-[480px]:w-[640px]')
  })

  it('closes on a scrim click', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(document.querySelector('[data-slot="sheet-overlay"]') as HTMLElement)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('names its close button from labels', () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetHeader labels={{ close: 'Schließen' }}><SheetTitle>Anna Weber</SheetTitle><SheetDescription>Akte</SheetDescription></SheetHeader>
        </SheetContent>
      </Sheet>,
    )
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })
})

describe('Sheet focus', () => {
  it('keeps Tab inside the open sheet', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    for (let press = 0; press < 5; press++) {
      await user.tab()
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    }
  })
})

describe('Sheet focus return without a SheetTrigger', () => {
  function Stateful({ onCloseAutoFocus, removeOpener }: { onCloseAutoFocus?: (event: Event) => void; removeOpener?: boolean }) {
    const [open, setOpen] = useState(false)
    return (
      <>
        {!(removeOpener && open) && <button onClick={() => setOpen(true)}>Row action</button>}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent aria-describedby={undefined} onCloseAutoFocus={onCloseAutoFocus}>
            <SheetTitle>Edit visit</SheetTitle>
          </SheetContent>
        </Sheet>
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

  it('still returns to the opener when reopened before the exit animation ends', async () => {
    function Reopenable() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Row action</button>
          <button onClick={() => setOpen(true)}>Shortcut</button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent aria-describedby={undefined}><SheetTitle>Edit visit</SheetTitle></SheetContent>
          </Sheet>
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

  it('returns focus with `asChild` content', async () => {
    function AsChild() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Row action</button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent asChild aria-describedby={undefined}><section><SheetTitle>Edit visit</SheetTitle></section></SheetContent>
          </Sheet>
        </>
      )
    }
    render(<AsChild />)
    await userEvent.click(screen.getByRole('button', { name: 'Row action' }))
    expect(screen.getByRole('dialog', { name: 'Edit visit' }).tagName).toBe('SECTION')
    await userEvent.keyboard('{Escape}')
    await new Promise((resolve) => setTimeout(resolve))
    expect(screen.getByRole('button', { name: 'Row action' })).toHaveFocus()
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

describe('Sheet size="xl" and low windows', () => {
  it('is 960px from 760px, 48px short of the window at most, and clear of the safe areas at every width', async () => {
    render(<Example size="xl" />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    const dialog = screen.getByRole('dialog', { name: 'Anna Weber' })
    expect(dialog).toHaveClass(
      'w-full', 'min-[760px]:w-[min(960px,calc(100%-48px))]',
      'pt-[env(safe-area-inset-top)]', 'pb-[env(safe-area-inset-bottom)]',
      'px-[max(env(safe-area-inset-left),env(safe-area-inset-right))]',
    )
  })

  it('makes the panel the one scroll container in a low window', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog')).toHaveClass('[@media(max-height:479px)]:overflow-y-auto')
    const body = screen.getByText('Details')
    expect(body).toHaveClass('[@media(max-height:479px)]:flex-[1_0_auto]', 'overflow-auto')
    // wide content must scroll the body sideways, not the panel with its header and X
    expect(body).not.toHaveClass('[@media(max-height:479px)]:overflow-visible')
  })
})
