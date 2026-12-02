import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Alert, AlertDescription, AlertTitle } from '../components/alert/alert.js'
import { Combobox } from '../components/combobox/combobox.js'
import { FieldControl } from '../components/field/field.js'
import { MultiSelect } from '../components/multi-select/multi-select.js'
import { OtpInput } from '../components/otp-input/otp-input.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/select/select.js'
import { SettingRow } from '../components/setting-row/setting-row.js'
import { Spinner } from '../components/spinner/spinner.js'
import { Switch } from '../components/switch/switch.js'

const sonner = vi.hoisted(() => {
  const base = vi.fn() as ReturnType<typeof vi.fn> & Record<string, ReturnType<typeof vi.fn>>
  for (const name of ['success', 'error', 'info', 'warning', 'message', 'dismiss']) base[name] = vi.fn()
  return base
})
vi.mock('sonner', () => ({ toast: sonner, Toaster: () => null }))
const { toast } = await import('../components/toast/toast.js')

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture ??= () => false
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe('Spinner', () => {
  it('stays invisible for 300ms, so a fast load never flashes it', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      render(<Spinner data-testid="spin" />)
      expect(screen.getByTestId('spin')).toHaveClass('invisible')
      act(() => vi.advanceTimersByTime(300))
      expect(screen.getByTestId('spin')).not.toHaveClass('invisible')
    } finally {
      vi.useRealTimers()
    }
  })

  it('shows at once with delay 0', () => {
    render(<Spinner data-testid="spin" delay={0} />)
    expect(screen.getByTestId('spin')).not.toHaveClass('invisible')
  })
})

describe('Alert', () => {
  it('closes with the exit motion, then reports the dismiss once', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()
    render(<Alert onDismiss={onDismiss}><AlertTitle>Payment failed</AlertTitle><AlertDescription>Check the card.</AlertDescription></Alert>)
    await user.click(screen.getByRole('button', { name: 'Dismiss' }))
    const alert = document.querySelector('[data-slot=alert]')!
    expect(alert).toHaveClass('animate-fade-out')
    expect(onDismiss).not.toHaveBeenCalled()
    fireEvent.animationEnd(alert)
    fireEvent.animationEnd(alert)
    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('still reports the dismiss when no animation runs', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const onDismiss = vi.fn()
      render(<Alert onDismiss={onDismiss} dismissLabel="Hide">Saved</Alert>)
      fireEvent.click(screen.getByRole('button', { name: 'Hide' }))
      act(() => vi.advanceTimersByTime(300))
      expect(onDismiss).toHaveBeenCalledOnce()
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('toast', () => {
  it('keeps a toast with an action until the person acts or closes it', () => {
    const action = { label: 'Undo', onClick: () => {} }
    toast.success('Archived', { action })
    expect(sonner.success).toHaveBeenCalledWith('Archived', expect.objectContaining({ action, duration: Infinity, closeButton: true }))
    toast('Moved', { action, duration: 8000 })
    expect(sonner).toHaveBeenCalledWith('Moved', expect.objectContaining({ duration: 8000 }))
    toast.success('Saved')
    expect(sonner.success).toHaveBeenLastCalledWith('Saved', undefined)
  })
})

describe('loading controls', () => {
  it('blocks a Switch while it saves, and keeps it focused', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Reminders" loading onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch', { name: 'Reminders' })
    expect(control).toHaveAttribute('aria-busy', 'true')
    expect(control).not.toBeDisabled()
    await user.click(control)
    control.focus()
    await user.keyboard(' ')
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(control).toHaveFocus()
  })

  it('keeps the Select, Combobox and MultiSelect closed while they load', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Select><SelectTrigger aria-label="Status" loading><SelectValue placeholder="Status" /></SelectTrigger><SelectContent><SelectItem value="a">A</SelectItem></SelectContent></Select>
        <Combobox aria-label="Owner" options={[{ value: 'ana', label: 'Ana' }]} loading />
        <MultiSelect aria-label="Tags" options={[{ value: 'new', label: 'new' }]} loading />
      </>,
    )
    for (const name of ['Status', /Owner/, /Tags/]) {
      const trigger = screen.getByRole('combobox', { name })
      expect(trigger).toHaveAttribute('aria-busy', 'true')
      await user.click(trigger)
      trigger.focus()
      await user.keyboard('{Enter}')
      expect(screen.queryByRole('listbox')).toBeNull()
    }
  })

  it('takes no typing in an OtpInput while it checks the code', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<OtpInput aria-label="Code" length={4} loading onValueChange={onValueChange} />)
    expect(screen.getByRole('group', { name: 'Code' })).toHaveAttribute('aria-busy', 'true')
    await user.type(screen.getByRole('textbox', { name: 'Digit 1 of 4' }), '1')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('blocks the control of a SettingRow while it saves', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <SettingRow title="Reminders" description="Email customers before renewal." loading>
        <FieldControl><Switch onCheckedChange={onCheckedChange} /></FieldControl>
      </SettingRow>,
    )
    const control = screen.getByRole('switch', { name: 'Reminders' })
    expect(control).toHaveAttribute('aria-busy', 'true')
    await user.click(control)
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(document.querySelector('[data-slot=setting-row] [data-slot=spinner]')).toBeInTheDocument()
  })
})
