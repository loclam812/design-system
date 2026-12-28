import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Toaster, toast } from './toast.js'

describe('Toaster', () => {
  it('renders a toast message', async () => {
    render(<Toaster />)
    act(() => { toast('Appointment saved') })
    expect(await screen.findByText('Appointment saved')).toBeInTheDocument()
  })

  it('shows at most 3 toasts at once', async () => {
    render(<Toaster />)
    act(() => { ['one', 'two', 'three', 'four', 'five'].forEach((m) => toast(m)) })
    await screen.findByText('five')
    const visible = document.querySelectorAll('[data-sonner-toast][data-visible="true"]')
    expect(visible.length).toBe(3)
  })

  it('merges consumer classNames with the base toast classes', async () => {
    render(<Toaster toastOptions={{ classNames: { toast: 'custom-toast' } }} />)
    act(() => { toast('Merged') })
    await screen.findByText('Merged')
    const el = document.querySelector('[data-sonner-toast]')
    expect(el).toHaveClass('custom-toast', 'bg-surface')
  })

  it('shows a warning icon', async () => {
    render(<Toaster />)
    act(() => { toast.warning('Careful') })
    await screen.findByText('Careful')
    expect(document.querySelector('[data-sonner-toast] svg.text-warning-soft-fg')).toBeInTheDocument()
  })

  it('announces toasts politely in a named notifications region', async () => {
    render(<Toaster />)
    act(() => { toast('Region check') })
    await screen.findByText('Region check')
    const region = screen.getByRole('region', { name: /notifications/i })
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toContainElement(screen.getByText('Region check'))
  })

  it('names the close button of a toast with an action and hides the status icons', async () => {
    render(<Toaster />)
    act(() => { toast.success('Deleted', { action: { label: 'Undo', onClick: () => {} } }) })
    await screen.findByText('Deleted')
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /close toast/i })).toBeInTheDocument()
    expect(document.querySelector('[data-sonner-toast] svg.text-success')).toHaveAttribute('aria-hidden', 'true')
  })

  it('styles the action, cancel and close buttons with the button look and focus ring', async () => {
    render(<Toaster toastOptions={{ classNames: { actionButton: 'custom-action' } }} />)
    act(() => { toast('Archived', { action: { label: 'Undo', onClick: () => {} }, cancel: { label: 'Later', onClick: () => {} } }) })
    const item = within((await screen.findByText('Archived')).closest('li')!)
    for (const name of ['Undo', 'Later']) {
      expect(item.getByRole('button', { name })).toHaveClass('border-border-strong', 'h-control-sm', 'focus-visible:ring-2')
    }
    expect(item.getByRole('button', { name: 'Undo' })).toHaveClass('custom-action')
    expect(item.getByRole('button', { name: /close toast/i })).toHaveClass('order-last', 'ms-auto', 'w-control-sm', 'focus-visible:ring-2')
  })

  it('moves focus into the toast list with Alt+T', async () => {
    render(<Toaster />)
    act(() => { toast('Hotkey check') })
    await screen.findByText('Hotkey check')
    fireEvent.keyDown(document, { code: 'KeyT', altKey: true })
    expect(screen.getByRole('region', { name: /notifications/i }).contains(document.activeElement)).toBe(true)
  })
})

describe('Toaster above a BottomNav', () => {
  it('rises by the height of the bar, unless the product sets its own offset', async () => {
    const { rerender } = render(<Toaster />)
    act(() => { toast('Above the bar') })
    await screen.findByText('Above the bar')
    const style = () => document.querySelector<HTMLElement>('[data-sonner-toaster]')!.style
    expect(style().getPropertyValue('--offset-bottom')).toBe('calc(24px + var(--bottom-nav-height, 0px))')
    expect(style().getPropertyValue('--mobile-offset-bottom')).toBe('calc(16px + var(--bottom-nav-height, 0px))')
    rerender(<Toaster offset={32} />)
    expect(style().getPropertyValue('--offset-bottom')).toBe('32px')
  })
})
