import { act, render, screen } from '@testing-library/react'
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
})
