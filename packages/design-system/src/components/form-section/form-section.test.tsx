import { render, screen } from '@testing-library/react'
import { ActionBar, FormSection } from './form-section.js'

describe('FormSection', () => {
  it('names the group with its title and shows the description', () => {
    render(
      <FormSection title="Contact" description="How we reach the patient.">
        <input aria-label="Phone" />
      </FormSection>,
    )
    const group = screen.getByRole('group', { name: 'Contact' })
    expect(group).toContainElement(screen.getByLabelText('Phone'))
    expect(screen.getByText('How we reach the patient.')).toBeInTheDocument()
  })
})

describe('ActionBar', () => {
  it('shows the status text on the left and the actions on the right', () => {
    render(
      <ActionBar status="Unsaved changes">
        <button>Cancel</button>
        <button>Save</button>
      </ActionBar>,
    )
    const bar = screen.getByRole('group', { name: 'Form actions' })
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes')
    expect(bar).toContainElement(screen.getByRole('button', { name: 'Save' }))
    expect(bar).toHaveClass('sticky', 'bottom-0')
  })

  it('renders without a status', () => {
    render(<ActionBar><button>Save</button></ActionBar>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })
})
