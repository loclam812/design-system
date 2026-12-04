import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Stepper } from './stepper.js'

const steps = ['Personal details', 'Insurance', 'Review']

describe('Stepper', () => {
  it('lists every step and marks the current one', () => {
    render(<Stepper steps={steps} current={1} />)
    const list = screen.getByRole('list')
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[0]).toHaveAttribute('data-state', 'done')
    expect(items[2]).toHaveAttribute('data-state', 'upcoming')
    expect(screen.getByRole('navigation', { name: 'Steps' })).toBeInTheDocument()
  })

  it('lets people go back to a done step, never forward to an upcoming one', async () => {
    const onStepSelect = vi.fn()
    render(<Stepper steps={steps} current={1} onStepSelect={onStepSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'Personal details, done' }))
    expect(onStepSelect).toHaveBeenCalledWith(0)
    expect(screen.queryByRole('button', { name: /Review/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Insurance/ })).toBeNull()
  })

  it('shows done steps as plain text when the product gives no onStepSelect', () => {
    render(<Stepper steps={steps} current={2} />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('collapses the list to "Step n of N · name" below 480px', () => {
    const { container } = render(<Stepper steps={steps} current={1} />)
    expect(screen.getByRole('list')).toHaveClass('@max-[480px]:hidden')
    const compact = container.querySelector('[data-slot=stepper-compact]')
    expect(compact).toHaveClass('hidden', '@max-[480px]:flex')
    expect(compact).toHaveTextContent('Step 2 of 3 · Insurance')
  })

  it('shows only the compact form when asked, with a bar for the progress', () => {
    const { container } = render(<Stepper steps={['Your details', 'Confirm email']} current={0} variant="compact" />)
    expect(screen.queryByRole('list')).toBeNull()
    const compact = container.querySelector('[data-slot=stepper-compact]')
    expect(compact).not.toHaveClass('hidden')
    expect(compact).toHaveTextContent('Step 1 of 2 · Your details')
    expect(screen.getByRole('progressbar', { hidden: true })).toHaveAttribute('aria-valuenow', '1')
  })

  it('announces the step politely when it changes, and stays quiet on the first render', () => {
    const { rerender } = render(<Stepper steps={steps} current={0} />)
    const live = document.querySelector('[aria-live=polite]')
    expect(live).toBeEmptyDOMElement()
    rerender(<Stepper steps={steps} current={1} />)
    expect(live).toHaveTextContent('Step 2 of 3, Insurance')
  })

  it('reads its own words from labels, for another language', () => {
    const labels = { nav: 'Schritte', step: (current: number, total: number) => `Schritt ${current} von ${total}`, done: 'erledigt' }
    const { container } = render(<Stepper steps={['Angaben', 'Versicherung']} current={1} labels={labels} onStepSelect={() => {}} />)
    expect(screen.getByRole('navigation', { name: 'Schritte' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot=stepper-compact]')).toHaveTextContent('Schritt 2 von 2 · Versicherung')
    expect(screen.getByRole('button', { name: 'Angaben, erledigt' })).toBeInTheDocument()
  })

  it('falls back to the English words when a label is explicitly undefined', () => {
    render(<Stepper steps={['Details', 'Insurance']} current={1} labels={{ nav: undefined, step: undefined, done: undefined }} onStepSelect={() => {}} />)
    expect(screen.getByRole('button', { name: 'Details, done' })).toBeInTheDocument()
  })

  it('names only the current step below 760px and lets long names wrap', () => {
    render(<Stepper steps={steps} current={1} />)
    const labels = document.querySelectorAll('[data-slot=stepper-label]')
    expect(labels[0]).toHaveClass('@max-[760px]:sr-only')
    expect(labels[1]).not.toHaveClass('@max-[760px]:sr-only')
    expect(labels[2]).toHaveClass('@max-[760px]:sr-only')
    labels.forEach((label) => expect(label).toHaveClass('wrap-break-word'))
  })

  it('keeps an out-of-range current step inside the steps, and renders nothing without steps', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container, rerender } = render(<Stepper steps={steps} current={3} />)
    expect(container.querySelector('[data-slot=stepper-compact]')).toHaveTextContent('Step 3 of 3 · Review')
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Review')
    rerender(<Stepper steps={steps} current={-1} />)
    expect(container.querySelector('[data-slot=stepper-compact]')).toHaveTextContent('Step 1 of 3 · Personal details')
    rerender(<Stepper steps={[]} current={0} />)
    expect(container).toBeEmptyDOMElement()
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('keeps the compact step text readable, because the list is hidden in that layout', () => {
    render(<Stepper steps={steps} current={1} variant="compact" />)
    const compact = document.querySelector('[data-slot=stepper-compact]')
    expect(compact).not.toHaveAttribute('aria-hidden')
    expect(compact).toHaveTextContent('Insurance')
  })

  it('names the compact progress bar from the step label', () => {
    render(<Stepper steps={['One', 'Two', 'Three']} current={1} variant="compact" labels={{ step: (current, total) => `Schritt ${current} von ${total}` }} />)
    expect(screen.getByRole('progressbar', { hidden: true })).toHaveAccessibleName('Schritt 2 von 3')
  })
})
