import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from './sheet.js'

function Example(props: { side?: 'left' | 'right'; size?: 'md' | 'lg' }) {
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
