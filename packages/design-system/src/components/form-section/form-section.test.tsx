import { render, screen } from '@testing-library/react'
import { ActionBar, FormSection } from './form-section.js'

describe('FormSection', () => {
  it('titles a section at the heading level its page needs', () => {
    render(<><FormSection title="Notifications">x</FormSection><FormSection title="Scheduling" headingLevel={4}>y</FormSection></>)
    expect(screen.getByRole('heading', { level: 2, name: 'Notifications' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 4, name: 'Scheduling' })).toBeInTheDocument()
  })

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
  it('puts a leading action before the save state, in reading order too', () => {
    render(<ActionBar status="Unsaved changes" leading={<button type="button">Cancel</button>}><button type="submit">Next</button></ActionBar>)
    const bar = screen.getByRole('group', { name: 'Form actions' })
    expect(bar.textContent).toBe('CancelUnsaved changesNext')
  })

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

describe('ActionBar labels', () => {
  it('names the group from German labels', () => {
    render(<ActionBar labels={{ formActions: 'Formularaktionen' }}><button>Speichern</button></ActionBar>)
    expect(screen.getByRole('group', { name: 'Formularaktionen' })).toBeInTheDocument()
  })
})
