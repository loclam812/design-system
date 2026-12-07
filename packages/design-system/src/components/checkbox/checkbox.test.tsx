import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field, FieldControl, FieldMessage } from '../field/field.js'
import { Checkbox } from './checkbox.js'

describe('Checkbox', () => {
  it('pops on check and draws the check mark, with motion off for reduced motion', () => {
    render(<Checkbox aria-label="Reminders" defaultChecked />)
    expect(screen.getByRole('checkbox')).toHaveClass('motion-safe:data-[state=checked]:animate-pop')
    const mark = document.querySelector('[data-slot="checkbox-indicator"] svg.motion-safe\\:animate-draw')
    expect(mark).not.toBeNull()
  })

  it('toggles and reports the new state', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Reminders" onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox', { name: 'Reminders' })
    expect(box).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(box)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(box).toHaveAttribute('aria-checked', 'true')
  })

  it('exposes the indeterminate state as aria-checked="mixed"', () => {
    render(<Checkbox aria-label="Select all" checked="indeterminate" />)
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'mixed')
  })

  it('does not toggle while disabled', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Reminders" disabled onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('passes aria-invalid through for the danger border', () => {
    render(<Checkbox aria-label="Consent" aria-invalid />)
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('renders the check icon when checked and the dash when indeterminate', () => {
    const { rerender } = render(<Checkbox aria-label="x" checked />)
    expect(screen.getByRole('checkbox').querySelector('svg.lucide-check')).toBeInTheDocument()
    expect(screen.getByRole('checkbox').querySelector('svg.lucide-minus')).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-state', 'checked')
    rerender(<Checkbox aria-label="x" checked="indeterminate" />)
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-state', 'indeterminate')
    rerender(<Checkbox aria-label="x" checked={false} />)
    expect(screen.getByRole('checkbox').querySelector('svg')).toBeNull()
  })
})

describe('Checkbox label', () => {
  it('wraps the box, label text and description in one label, linked with aria-describedby', async () => {
    const onCheckedChange = vi.fn()
    render(<Checkbox label="Email reminders" description="The day before." onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox', { name: 'Email reminders' })
    expect(box.closest('label')).toHaveTextContent('Email reminders')
    expect(box).toHaveAccessibleDescription('The day before.')
    await userEvent.click(screen.getByText('Email reminders'))
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('works with a label and no description', () => {
    render(<Checkbox label="Agree" />)
    const box = screen.getByRole('checkbox', { name: 'Agree' })
    expect(box).not.toHaveAttribute('aria-describedby')
  })

  it('keeps a caller aria-describedby next to the description', () => {
    render(<Checkbox label="Agree" description="Required." aria-describedby="extra" />)
    expect(screen.getByRole('checkbox').getAttribute('aria-describedby')).toMatch(/extra/)
    expect(screen.getByRole('checkbox').getAttribute('aria-describedby')?.split(' ')).toHaveLength(2)
  })

  it('renders no wrapper without a label', () => {
    const { container } = render(<Checkbox aria-label="Plain" />)
    expect(container.querySelector('label')).toBeNull()
    expect(container.firstElementChild).toBe(screen.getByRole('checkbox'))
  })

  it('dims the label text and description of a disabled labelled checkbox, and the cursor is a ban', () => {
    render(<Checkbox label="Locked" description="Why." disabled />)
    expect(screen.getByRole('checkbox').closest('label')).toHaveClass('cursor-pointer', 'has-disabled:cursor-not-allowed')
    expect(screen.getByText('Why.')).toHaveClass('group-has-disabled/labelled:opacity-50')
    expect(screen.getByText('Locked')).toHaveClass('group-has-disabled/labelled:opacity-50')
  })

  it('does not toggle when the label of a disabled checkbox is clicked', async () => {
    render(<Checkbox label="Locked" disabled />)
    await userEvent.click(screen.getByText('Locked'))
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'false')
  })

  it('puts className on the row, not the box, when labelled', () => {
    render(<Checkbox label="Agree" className="col-span-full" />)
    expect(screen.getByRole('checkbox').closest('[data-slot="labelled-control"]')).toHaveClass('col-span-full')
    expect(screen.getByRole('checkbox')).not.toHaveClass('col-span-full')
  })

  it('works inside Field: id, invalid state and both describedby ids', () => {
    render(
      <Field error="Required">
        <FieldControl><Checkbox label="Accept terms" description="Read them first." /></FieldControl>
        <FieldMessage />
      </Field>,
    )
    const box = screen.getByRole('checkbox', { name: 'Accept terms' })
    expect(box).toHaveAttribute('id')
    expect(box).toHaveAttribute('aria-invalid', 'true')
    expect(box).toHaveAccessibleDescription(/Required/)
    expect(box).toHaveAccessibleDescription(/Read them first\./)
  })
})

describe('Checkbox keyboard', () => {
  it('is reached with Tab and toggled with Space', async () => {
    const user = userEvent.setup()
    render(<Checkbox label="Reminders" />)
    await user.tab()
    expect(screen.getByRole('checkbox', { name: 'Reminders' })).toHaveFocus()
    await user.keyboard(' ')
    expect(screen.getByRole('checkbox', { name: 'Reminders' })).toBeChecked()
  })
})
