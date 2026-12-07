import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
