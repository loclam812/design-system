import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RadioGroup, RadioGroupItem } from './radio-group.js'

describe('RadioGroup', () => {
  it('skips disabled items when moving with the arrow keys', async () => {
    render(
      <RadioGroup aria-label="Visit type" defaultValue="clinic">
        <RadioGroupItem value="clinic" aria-label="Clinic" />
        <RadioGroupItem value="home" aria-label="Home visit" disabled />
        <RadioGroupItem value="video" aria-label="Video" />
      </RadioGroup>,
    )
    screen.getByRole('radio', { name: 'Clinic' }).focus()
    // Radix selects on focus only while the arrow key is still held; roving focus runs after keyup otherwise.
    await userEvent.keyboard('{ArrowDown>}')
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Video' })).toBeChecked())
    expect(screen.getByRole('radio', { name: 'Home visit' })).not.toBeChecked()
  })

  it('reports the selected value on click', async () => {
    const onValueChange = vi.fn()
    render(
      <RadioGroup aria-label="Visit type" onValueChange={onValueChange}>
        <RadioGroupItem value="clinic" aria-label="Clinic" />
      </RadioGroup>,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Clinic' }))
    expect(onValueChange).toHaveBeenCalledWith('clinic')
  })

  it('styles items as invalid when the group is invalid', () => {
    render(
      <RadioGroup aria-label="Visit type" aria-invalid>
        <RadioGroupItem value="clinic" aria-label="Clinic" />
      </RadioGroup>,
    )
    expect(screen.getByRole('radio')).toHaveClass('in-aria-invalid:border-danger')
  })
})

describe('RadioGroupItem label', () => {
  it('wraps the radio, label text and description in one label, linked with aria-describedby', async () => {
    render(
      <RadioGroup aria-label="Visit type">
        <RadioGroupItem value="clinic" label="At the clinic" description="Bring your insurance card." />
        <RadioGroupItem value="video" label="Video call" />
      </RadioGroup>,
    )
    const radio = screen.getByRole('radio', { name: 'At the clinic' })
    expect(radio.closest('label')).toHaveTextContent('At the clinic')
    expect(radio).toHaveAccessibleDescription('Bring your insurance card.')
    await userEvent.click(screen.getByText('Video call'))
    expect(screen.getByRole('radio', { name: 'Video call' })).toBeChecked()
  })

  it('renders no wrapper without a label', () => {
    const { container } = render(<RadioGroup aria-label="Visit"><RadioGroupItem value="a" aria-label="A" /></RadioGroup>)
    expect(container.querySelector('label')).toBeNull()
  })
})
