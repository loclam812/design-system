import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '../input/input.js'
import { InputGroup, InputGroupAddon, InputGroupClear, InputGroupPasswordToggle } from './input-group.js'

describe('InputGroupClear', () => {
  it('is hidden while the input is empty', () => {
    render(<InputGroup><Input aria-label="Search" value="" readOnly /><InputGroupClear value="" onClear={() => {}} /></InputGroup>)
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
  })

  it('shows when there is a value and calls onClear', async () => {
    const onClear = vi.fn()
    render(<InputGroup><Input aria-label="Search" value="Weber" readOnly /><InputGroupClear value="Weber" onClear={onClear} /></InputGroup>)
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onClear).toHaveBeenCalledOnce()
    expect(screen.getByLabelText('Search')).toHaveFocus()
  })
})

describe('InputGroupAddon', () => {
  it('renders the unit text', () => {
    render(<InputGroup><Input aria-label="Weight" /><InputGroupAddon>kg</InputGroupAddon></InputGroup>)
    expect(screen.getByText('kg')).toBeInTheDocument()
  })
})

describe('InputGroupPasswordToggle', () => {
  function setup() {
    render(<InputGroup><Input aria-label="Password" type="password" /><InputGroupPasswordToggle /></InputGroup>)
    return { input: screen.getByLabelText('Password'), toggle: screen.getByRole('button', { name: 'Show password' }) }
  }

  it('starts hidden with a constant name and toggles the input type', async () => {
    const { input, toggle } = setup()
    expect(input).toHaveAttribute('type', 'password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAttribute('type', 'button')
    await userEvent.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(toggle)
    expect(input).toHaveAttribute('type', 'password')
  })

  it('keeps focus in the input when clicked with the mouse', async () => {
    const { input, toggle } = setup()
    await userEvent.click(input)
    await userEvent.click(toggle)
    expect(input).toHaveFocus()
  })

  it('works from the keyboard and accepts a custom label', async () => {
    render(<InputGroup><Input aria-label="Passwort" type="password" /><InputGroupPasswordToggle label="Passwort anzeigen" /></InputGroup>)
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByLabelText('Passwort')).toHaveAttribute('type', 'text')
    expect(screen.getByRole('button', { name: 'Passwort anzeigen' })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('InputGroupPasswordToggle with a controlled input', () => {
  function Controlled({ disabled }: { disabled?: boolean }) {
    const [value, setValue] = useState('')
    return (
      <form>
        <InputGroup>
          <Input aria-label="Password" type="password" value={value} disabled={disabled} onChange={(e) => setValue(e.target.value)} />
          <InputGroupPasswordToggle />
        </InputGroup>
      </form>
    )
  }

  it('stays revealed while the user types', async () => {
    render(<Controlled />)
    const toggle = screen.getByRole('button', { name: 'Show password' })
    await userEvent.click(toggle)
    await userEvent.type(screen.getByLabelText('Password'), 'abc')
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
  })

  it('is disabled with its input', () => {
    render(<Controlled disabled />)
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled()
  })

  it('hides the password again when the form submits', async () => {
    render(<Controlled />)
    const toggle = screen.getByRole('button', { name: 'Show password' })
    await userEvent.click(toggle)
    fireEvent.submit(toggle.closest('form')!)
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('InputGroup accessibility', () => {
  it('hides the unit addon from assistive tech', () => {
    render(<InputGroup><Input aria-label="Weight (kg)" /><InputGroupAddon>kg</InputGroupAddon></InputGroup>)
    expect(screen.getByText('kg')).toHaveAttribute('aria-hidden', 'true')
  })
})
