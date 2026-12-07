import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Slider } from './slider.js'

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe('Slider', () => {
  it('exposes its value and changes by keyboard', async () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="Duration" defaultValue={[30]} min={10} max={90} step={5} onValueChange={onValueChange} />)
    const thumb = screen.getByRole('slider', { name: 'Duration' })
    expect(thumb).toHaveAttribute('aria-valuenow', '30')
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenCalledWith([35])
  })

  it('puts id, description and invalid state on the focusable thumb', () => {
    render(<Slider id="dur" aria-label="Duration" aria-describedby="help" aria-invalid defaultValue={[30]} />)
    const thumb = screen.getByRole('slider', { name: 'Duration' })
    expect(thumb).toHaveAttribute('id', 'dur')
    expect(thumb).toHaveAttribute('aria-describedby', 'help')
    expect(thumb).toHaveAttribute('aria-invalid', 'true')
  })

  it('labels each thumb of a range separately', () => {
    render(<Slider thumbLabels={['From', 'To']} defaultValue={[20, 60]} />)
    expect(screen.getByRole('slider', { name: 'From' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'To' })).toBeInTheDocument()
  })

  it('shows a grab hand on the thumb', () => {
    render(<Slider aria-label="Duration" defaultValue={[30]} />)
    expect(screen.getByRole('slider', { name: 'Duration' })).toHaveClass('cursor-grab', 'active:cursor-grabbing')
  })
})

describe('Slider keys and value range', () => {
  it('exposes the range and jumps to the ends with Home and End', async () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="Duration" defaultValue={[30]} min={10} max={90} step={5} onValueChange={onValueChange} />)
    const thumb = screen.getByRole('slider', { name: 'Duration' })
    expect(thumb).toHaveAttribute('aria-valuemin', '10')
    expect(thumb).toHaveAttribute('aria-valuemax', '90')
    thumb.focus()
    await userEvent.keyboard('{End}')
    expect(onValueChange).toHaveBeenLastCalledWith([90])
    await userEvent.keyboard('{Home}')
    expect(onValueChange).toHaveBeenLastCalledWith([10])
  })
})
