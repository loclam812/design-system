import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../dialog/dialog.js'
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

const root = (container: HTMLElement = document.body) => container.querySelector<HTMLElement>('[data-slot=slider]')!
const marksIn = () => [...root().querySelectorAll<HTMLElement>('[data-slot=slider-mark]')]

describe('Slider marks', () => {
  it('draws moments and stretches over the rail, hidden from a screen reader, the current one taller, moments above stretches', () => {
    render(<Slider aria-label="Position" defaultValue={[0]} max={200} marks={[{ value: 20, current: true }, { value: 50 }, { value: 100, end: 150 }]} />)
    const [stretch, moment, current] = marksIn()
    expect(moment!.style.insetInlineStart).toBe('25%')
    expect([stretch!.style.insetInlineStart, stretch!.style.width]).toEqual(['50%', '25%'])
    expect(current!.style.insetInlineStart).toBe('10%')
    expect(current).toHaveAttribute('data-current')
    expect(moment).toHaveClass('h-1.25')
    expect(current).toHaveClass('h-2', 'bg-primary')
    expect(current!.parentElement).toHaveAttribute('aria-hidden', 'true')
  })

  it('draws the playing stretch taller, a stretch that starts inside an earlier one above it, and a moment with an edge of its own', () => {
    render(<Slider aria-label="Position" defaultValue={[0]} max={200} marks={[{ value: 100, end: 180, current: true }, { value: 20, end: 120 }, { value: 180, end: 190 }, { value: 150 }]} />)
    const [first, touching, playing, moment] = marksIn()
    expect(first).toHaveClass('h-0.75', 'bottom-0')
    expect(touching).toHaveClass('h-0.75', 'bottom-0')
    expect(playing).toHaveClass('h-1.25', 'top-0', 'bg-primary')
    expect(moment).toHaveClass('w-1', 'border-x', 'border-surface', 'bottom-0')
  })

  it('draws a stretch between its two places on an inverted slider', () => {
    render(<Slider aria-label="Position" defaultValue={[0]} inverted marks={[{ value: 20, end: 50 }]} />)
    expect([marksIn()[0]!.style.insetInlineStart, marksIn()[0]!.style.width]).toEqual(['50%', '30%'])
  })

  it('is 24px high with marks, an empty list too, and 20px without', () => {
    const { rerender } = render(<Slider aria-label="Position" defaultValue={[0]} />)
    expect(root()).toHaveClass('h-5')
    expect(marksIn()).toHaveLength(0)
    rerender(<Slider aria-label="Position" defaultValue={[0]} marks={[]} />)
    expect(root()).toHaveClass('h-6')
  })
})

describe('Slider spoken value', () => {
  it('gives the thumb the words for its value', () => {
    render(<Slider aria-label="Position" value={[526]} max={600} aria-valuetext="8 minutes 46 seconds" />)
    expect(screen.getByRole('slider', { name: 'Position' })).toHaveAttribute('aria-valuetext', '8 minutes 46 seconds')
    expect(root()).not.toHaveAttribute('aria-valuetext')
  })
})

describe('Slider arrow step', () => {
  it('moves by keyStep with the arrows and ten times that with Shift or Page keys, and stops at the ends', async () => {
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    render(<Slider aria-label="Position" defaultValue={[2]} max={100} keyStep={5} onValueChange={onValueChange} onValueCommit={onValueCommit} />)
    const thumb = screen.getByRole('slider', { name: 'Position' })
    thumb.focus()
    for (const [key, value] of [['{ArrowRight}', 7], ['{ArrowUp}', 12], ['{ArrowLeft}', 7], ['{ArrowDown}', 2], ['{Shift>}{ArrowRight}{/Shift}', 52], ['{PageDown}', 2], ['{ArrowLeft}', 0], ['{End}', 100]] as const) {
      await userEvent.keyboard(key)
      expect(thumb).toHaveAttribute('aria-valuenow', String(value))
      expect(onValueChange).toHaveBeenLastCalledWith([value])
      expect(onValueCommit).toHaveBeenLastCalledWith([value])
    }
  })

  it('follows the reading direction', async () => {
    render(<Slider aria-label="Position" dir="rtl" defaultValue={[50]} keyStep={5} />)
    const thumb = screen.getByRole('slider', { name: 'Position' })
    thumb.focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(thumb).toHaveAttribute('aria-valuenow', '55')
  })

  it('leaves the pointer on its own step', () => {
    const onValueChange = vi.fn()
    render(<Slider aria-label="Position" defaultValue={[0]} max={100} keyStep={5} onValueChange={onValueChange} />)
    drag(32)
    expect(onValueChange).toHaveBeenLastCalledWith([32])
  })
})

beforeAll(() => {
  window.PointerEvent = class extends MouseEvent {
    pointerId: number
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init)
      this.pointerId = init.pointerId ?? 0
    }
  } as unknown as typeof PointerEvent
  const captured = new WeakMap<Element, Set<number>>()
  const held = (element: Element) => captured.get(element) ?? captured.set(element, new Set()).get(element)!
  HTMLElement.prototype.setPointerCapture = function (id) { held(this).add(id) }
  HTMLElement.prototype.hasPointerCapture = function (id) { return held(this).has(id) }
  HTMLElement.prototype.releasePointerCapture = function (id) { held(this).delete(id) }
})

/** jsdom has no pointer events or capture (stubbed above); the rail is 100px wide, so a pixel is one unit. */
function drag(from: number, ...to: number[]) {
  root().getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect
  fireEvent.pointerDown(root(), { pointerId: 1, clientX: from })
  for (const clientX of to) fireEvent.pointerMove(root(), { pointerId: 1, clientX })
}
const release = () => fireEvent.pointerUp(root(), { pointerId: 1 })
/** Outside act, as in a browser: React draws a pointer move later, not before a release that follows at once. */
function quietly(events: () => void) {
  const react = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  react.IS_REACT_ACT_ENVIRONMENT = false
  try {
    events()
  } finally {
    react.IS_REACT_ACT_ENVIRONMENT = true
  }
}

describe('Slider drag', () => {
  function setup(props: { cancelOnEscape?: boolean }) {
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    render(<Slider aria-label="Position" defaultValue={[10]} onValueChange={onValueChange} onValueCommit={onValueCommit} {...props} />)
    return { onValueChange, onValueCommit, thumb: screen.getByRole('slider', { name: 'Position' }) }
  }

  it('commits where the pointer is released', () => {
    const { onValueCommit, thumb } = setup({ cancelOnEscape: true })
    drag(40, 70)
    release()
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith([70])
    expect(thumb).toHaveAttribute('aria-valuenow', '70')
  })

  it.each([
    ['holds its own value', () => setup({}).onValueCommit],
    ['can be cancelled', () => setup({ cancelOnEscape: true }).onValueCommit],
    ['gets its value from the product', () => {
      const onValueCommit = vi.fn()
      function Held() {
        const [value, setValue] = useState([10])
        return <Slider aria-label="Position" value={value} onValueChange={setValue} onValueCommit={onValueCommit} />
      }
      render(<Held />)
      return onValueCommit
    }],
  ])('commits where the pointer is released at once after a move, when it %s', (_, start) => {
    const onValueCommit = start()
    drag(40, 70)
    quietly(() => {
      for (const clientX of [80, 90]) root().dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX }))
      root().dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }))
    })
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith([90])
  })

  it('commits where the first pointer is released after a second one came and went', () => {
    const { onValueCommit } = setup({})
    drag(40, 70)
    fireEvent.pointerDown(root(), { pointerId: 2, clientX: 50 })
    fireEvent.pointerUp(root(), { pointerId: 2 })
    quietly(() => {
      for (const clientX of [80, 90]) root().dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX }))
      root().dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }))
    })
    expect(onValueCommit).toHaveBeenLastCalledWith([90])
  })

  it('goes back to its first value without an error when the form is reset from an effect', async () => {
    const user = userEvent.setup()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Form() {
      const [sent, setSent] = useState(0)
      const form = useRef<HTMLFormElement>(null)
      useEffect(() => {
        if (sent) form.current!.reset()
      }, [sent])
      return (
        <form ref={form}>
          <Slider aria-label="Position" name="position" defaultValue={[10]} />
          <button type="button" onClick={() => setSent(sent + 1)}>Send</button>
        </form>
      )
    }
    render(<Form />)
    const thumb = screen.getByRole('slider', { name: 'Position' })
    drag(40, 70)
    release()
    expect(thumb).toHaveAttribute('aria-valuenow', '70')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(thumb).toHaveAttribute('aria-valuenow', '10')
    // Held down too, after a move that changed nothing.
    drag(40, 70, 70)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(thumb).toHaveAttribute('aria-valuenow', '10')
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('goes back without an error when the product resets the form in answer to the move itself', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Form() {
      const [at, setAt] = useState(10)
      const form = useRef<HTMLFormElement>(null)
      useLayoutEffect(() => {
        if (at > 80) form.current!.reset()
      }, [at])
      return (
        <form ref={form}>
          <Slider aria-label="Position" name="position" defaultValue={[10]} onValueChange={([next]) => setAt(next!)} />
        </form>
      )
    }
    render(<Form />)
    drag(40, 70)
    quietly(() => root().dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, clientX: 90 })))
    expect(screen.getByRole('slider', { name: 'Position' })).toHaveAttribute('aria-valuenow', '10')
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('with cancelOnEscape, Escape puts the value back and nothing is committed', () => {
    const { onValueChange, onValueCommit, thumb } = setup({ cancelOnEscape: true })
    drag(40, 70)
    expect(fireEvent.keyDown(document.body, { key: 'Escape' })).toBe(false)
    expect(thumb).toHaveAttribute('aria-valuenow', '10')
    expect(onValueChange).toHaveBeenLastCalledWith([10])
    // A held or repeated Escape stays with the drag, so a popup around the slider does not close.
    expect(fireEvent.keyDown(document.body, { key: 'Escape', repeat: true })).toBe(false)
    expect(onValueChange).toHaveBeenCalledTimes(3)
    fireEvent.pointerMove(root(), { pointerId: 1, clientX: 90 })
    release()
    expect(thumb).toHaveAttribute('aria-valuenow', '10')
    expect(onValueCommit).not.toHaveBeenCalled()
    // The next drag works, and Escape outside a drag is left alone.
    expect(fireEvent.keyDown(document.body, { key: 'Escape' })).toBe(true)
    drag(30)
    release()
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith([30])
  })

  it('without cancelOnEscape, Escape does not touch a drag', () => {
    const { onValueCommit, thumb } = setup({})
    drag(40, 70)
    expect(fireEvent.keyDown(document.body, { key: 'Escape' })).toBe(true)
    release()
    expect(thumb).toHaveAttribute('aria-valuenow', '70')
    expect(onValueCommit).toHaveBeenCalledExactlyOnceWith([70])
  })

  it('keeps a Dialog open when Escape cancels a drag, and lets the next Escape close it', () => {
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Clip</DialogTitle>
          <DialogDescription>A recording.</DialogDescription>
          <Slider aria-label="Position" defaultValue={[10]} cancelOnEscape />
        </DialogContent>
      </Dialog>,
    )
    drag(40)
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Position' }), { key: 'Escape' })
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Position' }), { key: 'Escape', repeat: true })
    expect(onOpenChange).not.toHaveBeenCalled()
    release()
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Position' }), { key: 'Escape' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
