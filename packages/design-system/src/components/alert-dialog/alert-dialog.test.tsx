import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFacts, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from './alert-dialog.js'

function Example({ showClose, onAction = () => {} }: { showClose?: boolean; onAction?: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger>Open</AlertDialogTrigger>
      <AlertDialogContent showClose={showClose}>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel appointment?</AlertDialogTitle>
          <AlertDialogDescription><AlertDialogFacts>Anna Weber</AlertDialogFacts>This can't be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep appointment</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onAction}>Cancel appointment</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

describe('AlertDialog', () => {
  it('focuses Cancel by default and has role alertdialog', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('alertdialog', { name: 'Cancel appointment?' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Keep appointment' })).toHaveFocus()
  })

  it('has no X by default', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('shows an X on request, and X and Esc close without calling the action', async () => {
    const onAction = vi.fn()
    render(<Example showClose onAction={onAction} />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(onAction).not.toHaveBeenCalled()
  })

  it('runs the action and closes', async () => {
    const onAction = vi.fn()
    render(<Example onAction={onAction} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel appointment' }))
    expect(onAction).toHaveBeenCalledOnce()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('renders the danger action as a danger Button and the facts bold', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Cancel appointment' })).toHaveClass('bg-danger')
    expect(screen.getByText('Anna Weber')).toHaveClass('font-semibold')
    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription(/Anna Weber/)
  })

  it('does not close on a scrim click', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    await userEvent.click(document.querySelector('[data-slot="alert-dialog-overlay"]') as HTMLElement)
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('focuses footer Cancel even when the X is shown', async () => {
    render(<Example showClose />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Keep appointment' })).toHaveFocus()
  })
})

describe('AlertDialog where both buttons act', () => {
  function SaveExample({ showClose }: { showClose?: boolean }) {
    return (
      <AlertDialog>
        <AlertDialogTrigger>Open</AlertDialogTrigger>
        <AlertDialogContent showClose={showClose}>
          <AlertDialogTitle>Save changes?</AlertDialogTitle>
          <AlertDialogDescription>3 fields edited.</AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogAction variant="outline">Discard</AlertDialogAction>
            <AlertDialogAction autoFocus>Save changes</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  it.each([true, false])('focuses Save, never Discard or the X (showClose=%s)', async (showClose) => {
    render(<SaveExample showClose={showClose} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveFocus()
  })

  it('names its close button from labels', () => {
    render(
      <AlertDialog open>
        <AlertDialogContent showClose labels={{ close: 'Schließen' }}>
          <AlertDialogHeader><AlertDialogTitle>Änderungen speichern?</AlertDialogTitle><AlertDialogDescription>Sonst gehen sie verloren.</AlertDialogDescription></AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>,
    )
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })
})

describe('AlertDialog accessibility', () => {
  it('keeps Tab inside the dialog and returns focus to the trigger on Esc', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    await user.tab()
    await user.tab()
    expect(screen.getByRole('alertdialog')).toContainElement(document.activeElement as HTMLElement)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })
})
