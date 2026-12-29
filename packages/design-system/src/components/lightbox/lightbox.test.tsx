import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { DirectionProvider } from '../../lib/direction.js'
import { Dialog, DialogContent, DialogTitle } from '../dialog/dialog.js'
import { Lightbox, type LightboxPicture, type LightboxProps } from './lightbox.js'

const set: LightboxPicture[] = [
  { src: '/a.png', thumbnail: '/a-small.png', width: 1600, height: 900, title: 'Reader on a table' },
  { src: '/b.png', width: 200, height: 200, title: 'Setting up the reader' },
  { src: '/c.png', alt: 'A receipt' },
]

function Viewer({ start = 0, dir = 'ltr', onIndexChange, ...props }: Partial<LightboxProps> & { start?: number; dir?: 'ltr' | 'rtl' }) {
  const [index, setIndex] = useState<number | undefined>(start)
  return (
    <DirectionProvider dir={dir}>
      <button type="button" onClick={() => setIndex(0)}>Open</button>
      <Lightbox pictures={set} {...props} index={index} onIndexChange={(next) => { onIndexChange?.(next); setIndex(next) }} />
    </DirectionProvider>
  )
}

const button = (name: string) => screen.getByRole('button', { name })
const dialog = (name: string | RegExp) => screen.getByRole('dialog', { name })
const statuses = () => screen.getAllByRole('status').map((element) => element.textContent).join('|')
const stage = () => document.querySelector<HTMLElement>('[data-slot=lightbox-stage]')!
const large = (src: string) => document.querySelector<HTMLImageElement>(`[data-slot=lightbox-stage] img[src="${src}"]`)!

/** jsdom has no layout: the viewer is told its size. */
function sized(width: number, height: number) {
  vi.stubGlobal('ResizeObserver', class {
    constructor(private tell: (entries: unknown[]) => void) {}
    observe(target: Element) {
      this.tell([{ target, contentRect: { width, height } }])
    }
    unobserve() {}
    disconnect() {}
  })
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Lightbox', () => {
  it('is a dialog named by the title and the place, with focus on itself', () => {
    render(<Viewer />)
    expect(dialog('Reader on a table, 1 of 3')).toHaveFocus()
    expect(button('Previous')).toBeDisabled()
    expect(button('Next')).toBeEnabled()
  })

  it('steps by the buttons and the arrow keys, keeps focus and says the new place', async () => {
    const user = userEvent.setup()
    render(<Viewer />)
    await user.keyboard('{ArrowRight}')
    expect(dialog('Setting up the reader, 2 of 3')).toHaveFocus()
    expect(statuses()).toContain('2 of 3, Setting up the reader')
    await user.click(button('Next'))
    expect(dialog('A receipt, 3 of 3')).toBeInTheDocument()
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    expect(dialog('Reader on a table, 1 of 3')).toBeInTheDocument()
  })

  it('moves focus to the place when the pressed button reaches an end', async () => {
    const user = userEvent.setup()
    render(<Viewer start={1} />)
    await user.click(button('Next'))
    expect(button('Next')).toBeDisabled()
    expect(screen.getByText('3 of 3', { selector: '[data-slot=lightbox-place]' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(dialog('A receipt, 3 of 3')).toBeInTheDocument()
  })

  it('turns the arrow keys round in right-to-left', async () => {
    const user = userEvent.setup()
    render(<Viewer dir="rtl" />)
    await user.keyboard('{ArrowLeft}')
    expect(dialog(/2 of 3/)).toBeInTheDocument()
  })

  it('steps on a swipe towards the start, and not past an end or from a player control', () => {
    render(<Viewer pictures={[set[0]!, { title: 'Clip', video: <div data-slot="video-player-bar"><span>bar</span></div> }, set[2]!]} />)
    const swipe = (from: Element, dx: number) => {
      fireEvent.pointerDown(from, { pointerType: 'touch', isPrimary: true, clientX: 200, clientY: 100 })
      fireEvent.pointerUp(from, { pointerType: 'touch', clientX: 200 + dx, clientY: 105 })
    }
    swipe(stage(), 120)
    expect(dialog(/1 of 3/)).toBeInTheDocument()
    swipe(stage(), -120)
    expect(dialog(/2 of 3/)).toBeInTheDocument()
    swipe(screen.getByText('bar'), -120)
    expect(dialog(/2 of 3/)).toBeInTheDocument()
  })

  it('closes on Escape, the X and the empty space, and not on the picture or after a drag', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(<Viewer onIndexChange={change} />)
    fireEvent.pointerDown(large('/a.png'), { clientX: 5, clientY: 5 })
    fireEvent.click(large('/a.png'))
    fireEvent.pointerDown(stage(), { clientX: 5, clientY: 5 })
    fireEvent.click(stage(), { clientX: 60, clientY: 5 })
    expect(change).not.toHaveBeenCalled()
    fireEvent.pointerDown(stage(), { clientX: 5, clientY: 5 })
    fireEvent.click(stage(), { clientX: 5, clientY: 5 })
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(button('Open'))
    await user.click(button('Close'))
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(button('Open'))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button('Open')).toHaveFocus()
    expect(change.mock.calls).toEqual([[undefined], [undefined], [undefined]])
  })

  it('shows the small picture while the large one loads, and says so after 300ms', () => {
    vi.useFakeTimers()
    render(<Viewer />)
    expect(large('/a-small.png')).toBeInTheDocument()
    expect(statuses()).not.toContain('Loading')
    act(() => vi.advanceTimersByTime(300))
    expect(statuses()).toContain('Loading')
    fireEvent.load(large('/a.png'))
    expect(large('/a-small.png')).toBeNull()
    expect(statuses()).not.toContain('Loading')
  })

  it('offers Retry for a picture that fails, says each failure and keeps the caption', async () => {
    const user = userEvent.setup()
    render(<Viewer />)
    fireEvent.error(large('/a.png'))
    expect(statuses()).toContain('Could not load this picture')
    expect(screen.getByText('Reader on a table', { selector: 'span' })).toBeInTheDocument()
    await user.click(button('Retry'))
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull()
    expect(screen.getByText('1 of 3', { selector: '[data-slot=lightbox-place]' })).toHaveFocus()
    expect(statuses()).not.toContain('Could not load')
    fireEvent.error(large('/a.png'))
    expect(statuses()).toContain('Could not load this picture')
  })

  it('waits for a picture whose data is not here, named by its place, then shows it', () => {
    const { rerender } = render(<Lightbox pictures={[]} total={240} index={24} onIndexChange={() => {}} />)
    expect(dialog('Picture 25 of 240')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Full size' })).toBeNull()
    const pictures: LightboxPicture[] = []
    pictures[24] = { src: '/a.png', title: 'Late' }
    rerender(<Lightbox pictures={pictures} total={240} index={24} onIndexChange={() => {}} />)
    expect(dialog('Late, 25 of 240')).toBeInTheDocument()
  })

  it('has no place and no pair until the total comes', () => {
    render(<Lightbox pictures={[]} total={null} index={4} onIndexChange={() => {}} />)
    expect(dialog('Picture')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
  })

  it('passes Retry on to the product for data that failed to come', async () => {
    const user = userEvent.setup()
    const retry = vi.fn()
    render(<Viewer pictures={[{ status: 'failed' }]} onRetry={retry} />)
    await user.click(button('Retry'))
    expect(retry).toHaveBeenCalledWith(0)
  })

  it('says a removed picture is gone, without its caption or actions, and drops it once stepped away from', async () => {
    const user = userEvent.setup()
    const actions = [{ label: 'Download', icon: null, onSelect: () => {} }]
    const { rerender } = render(<Lightbox pictures={set} index={1} onIndexChange={() => {}} />)
    let index = 1
    const change = (next: number | undefined) => { index = next! }
    const gone: LightboxPicture[] = [set[0]!, { ...set[1]!, status: 'removed', actions }, set[2]!]
    rerender(<Lightbox pictures={gone} index={1} onIndexChange={change} />)
    expect(statuses()).toContain('No longer available')
    expect(screen.queryByText('Setting up the reader')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Download' })).toBeNull()
    expect(large('/b.png')).toBeNull()
    await user.click(button('Next'))
    expect(index).toBe(2)
    rerender(<Lightbox pictures={gone} index={2} onIndexChange={change} />)
    expect(dialog('A receipt, 2 of 2')).toBeInTheDocument()
    await user.click(button('Previous'))
    expect(index).toBe(0)
  })

  it('treats an address outside the set as removed, without place or pair', () => {
    render(<Viewer start={9} />)
    expect(statuses()).toContain('No longer available')
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
  })

  it('has no pair and no place for one picture', () => {
    render(<Viewer pictures={[set[0]!]} />)
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
    expect(dialog('Reader on a table')).toBeInTheDocument()
  })

  it('switches between fitted and full size only for a picture larger than the stage; arrows then scroll', async () => {
    const user = userEvent.setup()
    sized(1000, 600)
    render(<Viewer />)
    fireEvent.load(large('/a.png'))
    await user.click(button('Full size'))
    await user.keyboard('{ArrowRight}')
    expect(dialog(/1 of 3/)).toBeInTheDocument()
    await user.click(button('Fit to screen'))
    await user.click(button('Full size'))
    await user.click(button('Next'))
    expect(screen.queryByRole('button', { name: 'Fit to screen' })).toBeNull()
    fireEvent.load(large('/b.png'))
    expect(screen.queryByRole('button', { name: 'Full size' })).toBeNull()
  })

  it('puts zoom and actions in a menu below 480px, and gives an action its focus back to the menu button', async () => {
    const user = userEvent.setup()
    sized(360, 600)
    let focused: Element | null = null
    const share = vi.fn(() => { focused = document.activeElement })
    render(<Viewer pictures={[{ ...set[0]!, actions: [{ label: 'Share', icon: null, onSelect: share }] }]} />)
    fireEvent.load(large('/a.png'))
    expect(screen.queryByRole('button', { name: 'Share' })).toBeNull()
    await user.click(button('More'))
    expect(screen.getByRole('menuitem', { name: 'Full size' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(button('More'))
    await user.click(screen.getByRole('menuitem', { name: 'Share' }))
    await vi.waitFor(() => expect(share).toHaveBeenCalled())
    expect(focused).toBe(button('More'))
  })

  it('opens its menu and tooltips inside the viewer, where the dark tokens reach them', async () => {
    const user = userEvent.setup()
    sized(360, 600)
    render(<Viewer pictures={[{ ...set[0]!, actions: [{ label: 'Share', icon: null }, { label: 'Print', icon: null }] }]} />)
    await user.tab()
    expect(document.querySelector('[data-slot=lightbox-root]')).toContainElement(screen.getByRole('tooltip'))
    await user.click(button('More'))
    const root = document.querySelector('[data-slot=lightbox-root]')
    expect(root).toContainElement(screen.getByRole('menu'))
    // Beside the dialog, not inside: Radix's focus trap takes a part that leaves it as focus lost.
    expect(screen.getByRole('dialog', { hidden: true })).not.toContainElement(screen.getByRole('menu'))
  })

  it('keeps a single action a button, and focuses it before it acts', async () => {
    const user = userEvent.setup()
    sized(360, 600)
    let focused: Element | null = null
    render(<Viewer pictures={[{ ...set[2]!, actions: [{ label: 'Share', icon: null, onSelect: () => { focused = document.activeElement } }] }]} />)
    await user.click(button('Share'))
    expect(focused).toBe(button('Share'))
  })

  it('opens a cut caption over the stage and closes it by Show less or a step', async () => {
    const user = userEvent.setup()
    const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(90)
    render(<Viewer pictures={[{ ...set[0]!, text: 'Four sentences.' }, set[1]!]} />)
    await user.click(button('Show more'))
    expect(screen.getByRole('region', { name: 'Reader on a table' })).toHaveTextContent('Four sentences.')
    expect(button('Show less')).toHaveFocus()
    await user.click(button('Show less'))
    expect(screen.queryByRole('region')).toBeNull()
    expect(button('Show more')).toHaveFocus()
    await user.click(button('Show more'))
    await user.keyboard('{ArrowRight}{ArrowLeft}')
    expect(screen.queryByRole('region')).toBeNull()
    height.mockRestore()
  })

  it('stands a video on the stage without zoom, and takes it away on a step', async () => {
    const user = userEvent.setup()
    sized(1000, 600)
    render(<Viewer pictures={[{ title: 'Clip', video: <button type="button">Play</button> }, set[1]!]} />)
    expect(screen.queryByRole('button', { name: 'Full size' })).toBeNull()
    button('Play').focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.queryByRole('button', { name: 'Play' })).toBeNull()
    expect(screen.getByText('2 of 2', { selector: '[data-slot=lightbox-place]' })).toHaveFocus()
  })

  it('leaves the arrow keys to a slider', async () => {
    const user = userEvent.setup()
    render(<Viewer pictures={[{ title: 'Clip', video: <div role="slider" tabIndex={0} aria-valuenow={1} aria-label="Position" /> }, set[1]!]} />)
    screen.getByRole('slider').focus()
    await user.keyboard('{ArrowRight}')
    expect(dialog(/1 of 2/)).toBeInTheDocument()
  })

  const touch = (from: Element, dx: number) => {
    fireEvent.pointerDown(from, { pointerType: 'touch', isPrimary: true, clientX: 200, clientY: 100 })
    fireEvent.pointerUp(from, { pointerType: 'touch', clientX: 200 + dx, clientY: 100 })
  }
  const picture = () => stage().firstElementChild as HTMLElement

  it.each([
    ['its video is', () => button('Full screen'), /1 of 2/],
    ['the page around it is', () => document.documentElement, /2 of 2/],
  ])('steps by a key or a swipe unless something inside it is in full screen: %s', async (_, element, place) => {
    const user = userEvent.setup()
    render(<Viewer pictures={[{ title: 'Clip', video: <button type="button">Full screen</button> }, set[1]!]} />)
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: element })
    try {
      button('Full screen').focus()
      await user.keyboard('{ArrowRight}')
      expect(dialog(place)).toBeInTheDocument()
      if (place.source.startsWith('2')) await user.keyboard('{ArrowLeft}')
      touch(stage(), -120)
      expect(dialog(place)).toBeInTheDocument()
    } finally {
      delete (document as { fullscreenElement?: unknown }).fullscreenElement
    }
  })

  it('does not drag the picture by a mouse with no button down after a touch', () => {
    render(<Viewer />)
    touch(stage(), 0)
    fireEvent.pointerMove(stage(), { pointerType: 'mouse', buttons: 0, clientX: 60, clientY: 100 })
    expect(picture().style.translate || '').toBe('')
  })

  it.each(['200ms', '.2s'])('follows a swipe, springs back, and slides the next picture in after one, for a length written as %s', (length) => {
    const animate = vi.fn()
    Object.assign(HTMLElement.prototype, { animate })
    // The slide takes its length and its curve from the theme's tokens, which jsdom does not load. A CSS minifier writes 200ms as .2s.
    const tokens = vi.spyOn(window, 'getComputedStyle').mockReturnValue({ getPropertyValue: (name: string) => ({ '--duration-200': length, '--ease-enter': ' cubic-bezier(0.2, 0.7, 0.2, 1)' })[name] ?? '' } as CSSStyleDeclaration)
    try {
      render(<Viewer />)
      fireEvent.pointerDown(stage(), { pointerType: 'touch', isPrimary: true, clientX: 200, clientY: 100 })
      fireEvent.pointerMove(stage(), { pointerType: 'touch', clientX: 180, clientY: 100 })
      expect(picture().style.translate).toBe('-20px')
      fireEvent.pointerUp(stage(), { pointerType: 'touch', clientX: 180, clientY: 100 })
      expect(picture().style.translate || '').toBe('')
      expect(animate).not.toHaveBeenCalled()
      touch(stage(), -120)
      expect(animate).toHaveBeenCalledWith([{ translate: '100% 0' }, { translate: '0 0' }], { duration: 200, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' })
    } finally {
      tokens.mockRestore()
      delete (HTMLElement.prototype as { animate?: unknown }).animate
    }
  })

  it('at full size drags by the mouse, does not swipe, leaves ↑ ↓ to an open caption, and a step ends it', async () => {
    const user = userEvent.setup()
    sized(1000, 600)
    const height = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(90)
    render(<Viewer pictures={[{ ...set[0]!, text: 'Four sentences.' }, set[1]!]} />)
    fireEvent.load(large('/a.png'))
    await user.click(button('Full size'))
    Object.defineProperty(stage(), 'scrollLeft', { writable: true, value: 100 })
    Object.defineProperty(stage(), 'scrollTop', { writable: true, value: 100 })
    fireEvent.pointerDown(stage(), { pointerType: 'mouse', clientX: 200, clientY: 100 })
    fireEvent.pointerMove(stage(), { pointerType: 'mouse', buttons: 1, clientX: 170, clientY: 90 })
    expect([stage().scrollLeft, stage().scrollTop]).toEqual([130, 110])
    expect(screen.getByRole('group', { name: 'Reader on a table' })).toBe(stage())
    expect(stage()).toHaveAttribute('tabindex', '0')
    touch(stage(), -120)
    expect(dialog(/1 of 2/)).toBeInTheDocument()
    await user.click(button('Show more'))
    screen.getByRole('region').focus()
    expect(fireEvent.keyDown(screen.getByRole('region'), { key: 'ArrowDown' })).toBe(true)
    expect(stage().scrollTop).toBe(110)
    await user.click(button('Next'))
    await user.click(button('Previous'))
    fireEvent.load(large('/a.png'))
    expect(button('Full size')).toBeInTheDocument()
    expect(stage()).not.toHaveAttribute('tabindex')
    height.mockRestore()
  })

  it('names the pair', () => {
    render(<Viewer />)
    expect(screen.getByRole('group', { name: 'Previous and next' })).toContainElement(button('Next'))
  })

  it('fetches one neighbour each side ahead', () => {
    const fetched: string[] = []
    vi.stubGlobal('Image', class {
      set src(value: string) {
        fetched.push(value)
      }
    })
    render(<Viewer start={1} />)
    expect(fetched).toEqual(['/a.png', '/c.png'])
  })

  it('keeps the page behind from scrolling', () => {
    render(<Viewer />)
    expect(document.body).toHaveAttribute('data-scroll-locked')
  })

  it('gives each video its own player', async () => {
    const user = userEvent.setup()
    const player = <button type="button">Play</button>
    render(<Viewer pictures={[{ title: 'One', video: player }, { title: 'Two', video: player }]} />)
    const before = button('Play')
    await user.click(button('Next'))
    expect(button('Play')).not.toBe(before)
  })

  it('describes a picture once, and says no place on opening', () => {
    render(<Viewer pictures={[{ ...set[0]!, alt: 'Reader on a table' }, set[1]!]} />)
    expect(large('/a.png')).toHaveAttribute('alt', '')
    expect(statuses()).not.toContain('1 of 2')
  })

  it('lies under a Dialog an action opens, which has Escape and the arrows, then has focus back on the action', async () => {
    const user = userEvent.setup()
    function Shared() {
      const [shared, setShared] = useState(false)
      return (
        <>
          <Viewer pictures={[{ ...set[0]!, actions: [{ label: 'Share', icon: null, onSelect: () => setShared(true) }] }, set[1]!]} />
          <Dialog open={shared} onOpenChange={setShared}>
            <DialogContent aria-describedby={undefined}>
              <DialogTitle>Send it</DialogTitle>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    render(<Shared />)
    await user.click(button('Share'))
    expect(screen.getByRole('dialog', { name: 'Send it' })).toBeInTheDocument()
    await user.keyboard('{ArrowRight}{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Send it' })).toBeNull()
    expect(dialog(/1 of 2/)).toBeInTheDocument()
    await vi.waitFor(() => expect(button('Share')).toHaveFocus())
  })

  it('takes other words', () => {
    render(<Viewer labels={{ next: 'Weiter', place: (at, total) => `${at} von ${total}` }} />)
    expect(button('Weiter')).toBeInTheDocument()
    expect(dialog('Reader on a table, 1 von 3')).toBeInTheDocument()
  })
})
