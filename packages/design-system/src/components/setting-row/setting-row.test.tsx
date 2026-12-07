import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FieldControl } from '../field/field.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../select/select.js'
import { Switch } from '../switch/switch.js'
import { SettingRow } from './setting-row.js'

describe('SettingRow', () => {
  it('names the control by its title and describes it by its description', () => {
    render(
      <SettingRow title="Appointment reminders" description="Email patients a reminder the day before.">
        <FieldControl><Switch /></FieldControl>
      </SettingRow>,
    )
    const control = screen.getByRole('switch', { name: 'Appointment reminders' })
    expect(control).toHaveAccessibleDescription('Email patients a reminder the day before.')
  })

  it('labels a select trigger wrapped in FieldControl', () => {
    render(
      <SettingRow title="Reminder channel">
        <Select defaultValue="email">
          <FieldControl>
            <SelectTrigger><SelectValue /></SelectTrigger>
          </FieldControl>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
          </SelectContent>
        </Select>
      </SettingRow>,
    )
    expect(screen.getByRole('combobox', { name: 'Reminder channel' })).toBeInTheDocument()
  })

  it('toggles the switch when the title is clicked', async () => {
    const user = userEvent.setup()
    render(
      <SettingRow title="Daily summary">
        <FieldControl><Switch /></FieldControl>
      </SettingRow>,
    )
    await user.click(screen.getByText('Daily summary'))
    expect(screen.getByRole('switch', { name: 'Daily summary' })).toBeChecked()
  })

  it('disables the control and renders no description slot without one', () => {
    const { container } = render(
      <SettingRow title="Online booking" disabled>
        <FieldControl><Switch /></FieldControl>
      </SettingRow>,
    )
    expect(screen.getByRole('switch', { name: 'Online booking' })).toBeDisabled()
    expect(container.querySelector('[data-slot=field-message]')).toBeNull()
  })
})

describe('SettingRow while saving', () => {
  it('marks the control busy, keeps its focus and ignores input until the save ends', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    const { rerender } = render(
      <SettingRow title="Daily summary" loading>
        <FieldControl><Switch onCheckedChange={onCheckedChange} /></FieldControl>
      </SettingRow>,
    )
    const control = screen.getByRole('switch', { name: 'Daily summary' })
    expect(control).toHaveAttribute('aria-busy', 'true')
    control.focus()
    await user.keyboard(' ')
    await user.click(control)
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(control).toHaveFocus()
    rerender(
      <SettingRow title="Daily summary">
        <FieldControl><Switch onCheckedChange={onCheckedChange} /></FieldControl>
      </SettingRow>,
    )
    expect(control).not.toHaveAttribute('aria-busy')
    await user.click(control)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })
})
