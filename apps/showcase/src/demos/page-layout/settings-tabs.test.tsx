import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SettingsTabs from './settings-tabs'

describe('settings-tabs demo', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'))

  it('keeps a changed value after switching tabs and back', async () => {
    const user = userEvent.setup()
    render(<SettingsTabs />)
    await user.click(screen.getByRole('switch', { name: 'Appointment reminders' }))
    await user.click(screen.getByRole('tab', { name: 'Billing' }))
    await user.click(screen.getByRole('tab', { name: 'Notifications' }))
    expect(screen.getByRole('switch', { name: 'Appointment reminders' })).toBeChecked()
  })

  it('keeps the selected tab in the URL and opens it from there', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<SettingsTabs />)
    await user.click(screen.getByRole('tab', { name: 'Billing' }))
    expect(window.location.hash).toBe('#billing')
    unmount()
    render(<SettingsTabs />)
    expect(screen.getByRole('tab', { name: 'Billing' })).toHaveAttribute('aria-selected', 'true')
  })

  it('names each section by its part, not by the tab label', () => {
    render(<SettingsTabs />)
    expect(screen.queryByRole('group', { name: 'Notifications' })).not.toBeInTheDocument()
  })
})
