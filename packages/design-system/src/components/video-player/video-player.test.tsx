import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { VideoPlayer, type VideoPlayerProps } from './video-player.js'

const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Reader on', start: 72 },
  { title: 'Pairing', start: 160, end: 290 },
  { title: 'Receipt', start: 430 },
]
const captions = [
  { src: 'clip.en.vtt', lang: 'en', label: 'English' },
  { src: 'clip.de.vtt', lang: 'de', label: 'Deutsch' },
]

interface Media { paused: boolean; ended: boolean; currentTime: number; duration: number; readyState: number; muted: boolean; volume: number; error: { code: number } | null }
let media: Media
let modes: { mode: string; cues: { line: number | 'auto'; snapToLines: boolean }[] | null }[]

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  media = { paused: true, ended: false, currentTime: 0, duration: NaN, readyState: 0, muted: false, volume: 1, error: null }
  modes = [{ mode: 'disabled', cues: null }, { mode: 'disabled', cues: null }]
  const element = HTMLMediaElement.prototype
  for (const key of Object.keys(media) as (keyof Media)[]) {
    Object.defineProperty(element, key, { configurable: true, get: () => media[key], set: (value) => ((media[key] as unknown) = value) })
  }
  Object.defineProperty(element, 'textTracks', { configurable: true, get: () => modes })
  vi.spyOn(element, 'play').mockImplementation(function (this: HTMLMediaElement) {
    media.paused = false
    media.ended = false
    fireEvent.play(this)
    return Promise.resolve()
  })
  vi.spyOn(element, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    media.paused = true
    fireEvent.pause(this)
  })
  vi.spyOn(element, 'load').mockImplementation(function (this: HTMLMediaElement) {
    Object.assign(media, { paused: true, ended: false, currentTime: 0, readyState: 0, error: null })
    fireEvent.emptied(this)
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(document, 'fullscreenElement')
  Reflect.deleteProperty(document, 'exitFullscreen')
  Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen')
})

const props: VideoPlayerProps = { title: 'Setting up the reader', src: 'clip.webm', markers, captions }
const video = () => document.querySelector('video')!
const button = (name: string) => screen.getByRole('button', { name })
const bar = () => screen.getByRole('slider', { name: 'Position' })
const row = (title: string) => screen.getByRole('button', { name: new RegExp(title) })

function setup(more: Partial<VideoPlayerProps> = {}) {
  const view = render(<VideoPlayer {...props} {...more} />)
  return { ...view, update: (next: Partial<VideoPlayerProps>) => view.rerender(<VideoPlayer {...props} {...more} {...next} />) }
}
function loaded(duration = 526) {
  Object.assign(media, { duration, readyState: 4 })
  fireEvent.loadedMetadata(video())
}
function at(seconds: number) {
  media.currentTime = seconds
  fireEvent.timeUpdate(video())
}
function running(seconds = 100) {
  loaded()
  fireEvent.click(button('Play'))
  fireEvent.playing(video())
  at(seconds)
}
function fullScreen() {
  let element: Element | null = null
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => element })
  const change = (next: Element | null) => {
    element = next
    act(() => void document.dispatchEvent(new Event('fullscreenchange')))
  }
  HTMLElement.prototype.requestFullscreen = vi.fn(function (this: HTMLElement) {
    change(this)
    return Promise.resolve()
  })
  document.exitFullscreen = vi.fn(() => {
    change(null)
    return Promise.resolve()
  })
}

it('is a named group that has fetched only the length, with no time to seek in before it', () => {
  setup()
  expect(screen.getByRole('group', { name: 'Setting up the reader' })).toBeInTheDocument()
  expect(video()).toHaveAttribute('preload', 'metadata')
  expect(video()).not.toHaveAttribute('autoplay')
  expect(bar()).toHaveAttribute('data-disabled')
  expect(screen.getByText('–')).toBeInTheDocument()
  expect(media.paused).toBe(true)
  loaded()
  expect(screen.getByText('8 min 46 s')).toBeInTheDocument()
  expect(bar()).not.toHaveAttribute('data-disabled')
  expect(bar()).toHaveAttribute('aria-valuetext', '0 seconds')
})

it('plays and pauses from the button, which keeps focus', async () => {
  setup()
  loaded()
  await userEvent.click(button('Play'))
  expect(button('Pause')).toHaveFocus()
  expect(media.paused).toBe(false)
  await userEvent.click(button('Pause'))
  expect(media.paused).toBe(true)
  expect(button('Play')).toHaveFocus()
})

it('plays on a press on the picture and moves focus to the player', () => {
  setup()
  loaded()
  fireEvent.click(video())
  expect(media.paused).toBe(false)
  expect(screen.getByRole('group', { name: 'Setting up the reader' })).toHaveFocus()
  fireEvent.click(video())
  expect(media.paused).toBe(true)
})

it('stays not started when the browser refuses to start it', async () => {
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new DOMException('no', 'NotAllowedError'))
  setup({ autoPlay: true })
  await act(async () => {})
  expect(HTMLMediaElement.prototype.play).toHaveBeenCalled()
  expect(button('Play')).toBeInTheDocument()
  expect(screen.queryByText('This video cannot be played')).not.toBeInTheDocument()
})

it('does not start by itself when the video becomes ready after the mount', async () => {
  const view = setup({ autoPlay: true, status: 'processing' })
  view.update({ status: 'ready' })
  await act(async () => {})
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  expect(button('Play')).toBeInTheDocument()
})

it('says Loading after 300ms while there is not enough, and stops waiting when paused', () => {
  vi.useFakeTimers()
  setup()
  fireEvent.click(button('Play'))
  const words = () => screen.queryByText('Loading')
  act(() => void vi.advanceTimersByTime(299))
  expect(words()).not.toBeInTheDocument()
  act(() => void vi.advanceTimersByTime(1))
  expect(words()!.closest('[role=status]')).not.toBeNull()
  fireEvent.playing(video())
  expect(words()).not.toBeInTheDocument()
  fireEvent.waiting(video())
  act(() => void vi.advanceTimersByTime(300))
  expect(words()).toBeInTheDocument()
  fireEvent.click(button('Pause'))
  expect(words()).not.toBeInTheDocument()
})

it('keeps paused or playing across a seek', () => {
  setup()
  loaded()
  fireEvent.click(button('Forward 10 seconds'))
  expect(media.currentTime).toBe(10)
  expect(media.paused).toBe(true)
  fireEvent.click(button('Play'))
  fireEvent.click(button('Back 10 seconds'))
  expect(media.currentTime).toBe(0)
  expect(media.paused).toBe(false)
})

it('plays a marker from its start, paused or not, and marks the one that started last and is not over', () => {
  setup()
  loaded()
  expect(screen.queryByRole('button', { current: true })).not.toBeInTheDocument()
  fireEvent.click(row('Reader on'))
  expect(media.currentTime).toBe(72)
  expect(media.paused).toBe(false)
  expect(row('Reader on')).toHaveAttribute('aria-current', 'true')
  fireEvent.click(button('Pause'))
  fireEvent.click(row('Pairing'))
  expect(media.currentTime).toBe(160)
  expect(media.paused).toBe(false)
  at(300)
  // The stretch is over, and the moment before it lasted until the next marker.
  expect(screen.queryByRole('button', { current: true })).not.toBeInTheDocument()
  expect(row('Reader on')).toHaveAccessibleName('1:12 Reader on')
})

it('is one Tab stop in the list, where the arrows, Home and End move', async () => {
  setup()
  const rows = () => within(screen.getByRole('list', { name: 'Moments' })).getAllByRole('button')
  expect(rows().map((item) => item.tabIndex)).toEqual([0, -1, -1, -1])
  rows()[0]!.focus()
  await userEvent.keyboard('{ArrowDown}')
  expect(rows()[1]).toHaveFocus()
  await userEvent.keyboard('{End}')
  expect(rows()[3]).toHaveFocus()
  await userEvent.keyboard('{Home}')
  expect(rows()[0]).toHaveFocus()
})

it('holds the list once the person scrolls it, and follows again from the Switch', () => {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(400)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200)
  const scrollTo = vi.fn()
  HTMLElement.prototype.scrollTo = scrollTo
  setup()
  running(0)
  const follow = screen.getByRole('switch', { name: 'Follow the video' })
  expect(follow).toBeChecked()
  scrollTo.mockClear()
  at(80)
  expect(scrollTo).toHaveBeenCalledTimes(1)
  fireEvent.wheel(screen.getByRole('list', { name: 'Moments' }))
  expect(follow).not.toBeChecked()
  at(200)
  expect(scrollTo).toHaveBeenCalledTimes(1)
  follow.focus()
  fireEvent.click(follow)
  expect(scrollTo).toHaveBeenCalledTimes(2)
  expect(follow).toHaveFocus()
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo')
})

it('turns the switch off by itself', () => {
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(400)
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(200)
  const scrollTo = vi.fn()
  HTMLElement.prototype.scrollTo = scrollTo
  setup()
  running(0)
  fireEvent.click(screen.getByRole('switch', { name: 'Follow the video' }))
  scrollTo.mockClear()
  at(80)
  expect(scrollTo).not.toHaveBeenCalled()
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo')
})

it('rests the list while keyboard focus is in it', async () => {
  const scrollTo = vi.fn()
  HTMLElement.prototype.scrollTo = scrollTo
  setup()
  running(0)
  within(screen.getByRole('list', { name: 'Moments' })).getAllByRole('button')[0]!.focus()
  await userEvent.keyboard('{ArrowDown}')
  scrollTo.mockClear()
  at(200)
  expect(scrollTo).not.toHaveBeenCalled()
  act(() => button('Pause').focus())
  at(440)
  expect(scrollTo).toHaveBeenCalledTimes(1)
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo')
})

it('offers Play again at the end, and a seek leaves it paused there', () => {
  setup()
  running(526)
  Object.assign(media, { paused: true, ended: true })
  fireEvent.ended(video())
  expect(button('Play again')).toBeInTheDocument()
  fireEvent.click(button('Back 10 seconds'))
  expect(media.paused).toBe(true)
  expect(media.currentTime).toBe(516)
  media.ended = false
  fireEvent.seeking(video())
  expect(button('Play')).toBeInTheDocument()
})

it('keeps the bar and the list when the connection is lost, and tries again at the same time', async () => {
  setup({ errorReason: 'The server did not answer.' })
  running(100)
  media.error = { code: 2 }
  fireEvent.error(video())
  expect(screen.getByText('The connection was lost').closest('[role=status]')).toHaveTextContent('The server did not answer.')
  expect(bar()).toBeInTheDocument()
  expect(row('Reader on')).toBeInTheDocument()
  await userEvent.click(button('Try again'))
  expect(HTMLMediaElement.prototype.load).toHaveBeenCalled()
  expect(media.currentTime).toBe(100)
  expect(media.paused).toBe(false)
  expect(button('Pause')).toHaveFocus()
})

it('cannot be played when no source works, shows a plain list, and tries again from the start', async () => {
  setup({ src: [{ src: 'clip.webm', type: 'video/webm' }, { src: 'clip.mp4', type: 'video/mp4' }] })
  const [first, last] = document.querySelectorAll('source')
  fireEvent.error(first!)
  expect(screen.queryByText('This video cannot be played')).not.toBeInTheDocument()
  button('Play').focus()
  fireEvent.error(last!)
  expect(screen.getByText('This video cannot be played')).toBeInTheDocument()
  expect(screen.queryByRole('slider')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Reader on/ })).not.toBeInTheDocument()
  expect(screen.getByRole('list', { name: 'Moments' })).toHaveTextContent('Reader on')
  expect(button('Try again')).toHaveFocus()
  await userEvent.click(button('Try again'))
  expect(media.currentTime).toBe(0)
  expect(media.paused).toBe(false)
  expect(button('Pause')).toHaveFocus()
})

it('closes an open settings menu when the video fails, and moves focus to Try again', async () => {
  setup({ src: [{ src: 'clip.webm', type: 'video/webm' }] })
  await userEvent.click(button('Settings'))
  expect(screen.getByRole('menu')).toBeInTheDocument()
  fireEvent.error(document.querySelector('source')!)
  expect(button('Try again')).toHaveFocus()
  await userEvent.click(button('Try again'))
  expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  expect(button('Pause')).toHaveFocus()
})

it('has no time bubble after Try again when the video failed with the keyboard on the seek bar', async () => {
  setup({ src: [{ src: 'clip.webm', type: 'video/webm' }] })
  loaded()
  bar().focus()
  fireEvent.keyDown(bar(), { key: 'ArrowRight' })
  expect(document.querySelector('[data-slot=video-player-bubble]')).toBeVisible()
  fireEvent.error(document.querySelector('source')!)
  await userEvent.click(button('Try again'))
  loaded()
  expect(button('Pause')).toHaveFocus()
  expect(document.querySelector('[data-slot=video-player-bubble]')).not.toBeVisible()
})

it('cannot be played when a source failed before anyone listened', async () => {
  Object.defineProperty(HTMLMediaElement.prototype, 'networkState', { configurable: true, get: () => 3 })
  setup()
  expect(await screen.findByText('This video cannot be played')).toBeInTheDocument()
  Reflect.deleteProperty(HTMLMediaElement.prototype, 'networkState')
})

it('calls a damaged file unplayable, and offers nothing where trying cannot help', () => {
  setup({ canRetry: false })
  running()
  button('Pause').focus()
  media.error = { code: 3 }
  fireEvent.error(video())
  expect(screen.getByText('This video cannot be played')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  expect(screen.getByRole('group', { name: 'This video cannot be played' })).toHaveFocus()
})

it('loads a new source from the start and plays it after an error', () => {
  const view = setup()
  media.error = { code: 4 }
  fireEvent.error(video())
  button('Try again').focus()
  view.update({ src: 'other.webm' })
  expect(HTMLMediaElement.prototype.load).toHaveBeenCalled()
  expect(screen.queryByText('This video cannot be played')).not.toBeInTheDocument()
  expect(media.paused).toBe(false)
  expect(button('Pause')).toHaveFocus()
})

it('goes from being made to not started, with focus on Play', () => {
  const view = setup({ status: 'processing' })
  const box = screen.getByRole('group', { name: 'Setting up the reader, Still being made' })
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  box.focus()
  view.update({ status: 'ready' })
  expect(button('Play')).toHaveFocus()
})

it('says when making it failed', () => {
  const view = setup({ status: 'processing' })
  view.update({ status: 'failed' })
  expect(screen.getByRole('group', { name: 'Setting up the reader, Could not be made' })).toBeInTheDocument()
  view.update({ status: 'ready' })
  expect(button('Play')).toBeInTheDocument()
})

it('stops and keeps focus on the box when removed, and starts over when given again', () => {
  const view = setup()
  running()
  button('Pause').focus()
  view.update({ status: 'removed' })
  expect(document.querySelector('video')).toBeNull()
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
  expect(screen.getByRole('group', { name: 'Setting up the reader, No longer available' })).toHaveFocus()
  Object.assign(media, { paused: true, currentTime: 0 })
  view.update({ status: 'ready' })
  expect(button('Play')).toBeInTheDocument()
})

it('turns captions on in the language of the page, then in the one chosen last', async () => {
  render(<div lang="de-CH"><VideoPlayer {...props} /></div>)
  await userEvent.click(button('Turn captions on'))
  expect(modes.map((track) => track.mode)).toEqual(['disabled', 'showing'])
  await userEvent.click(button('Settings'))
  await userEvent.click(screen.getByRole('menuitemradio', { name: 'English' }))
  expect(modes.map((track) => track.mode)).toEqual(['showing', 'disabled'])
  await userEvent.click(button('Turn captions off'))
  expect(modes.map((track) => track.mode)).toEqual(['disabled', 'disabled'])
  await userEvent.click(button('Turn captions on'))
  expect(modes.map((track) => track.mode)).toEqual(['showing', 'disabled'])
})

it('sets the speed from the menu, and has no captions without tracks', async () => {
  setup({ captions: [] })
  expect(screen.queryByRole('button', { name: /captions/ })).not.toBeInTheDocument()
  await userEvent.click(button('Settings'))
  expect(screen.queryByText('Captions')).not.toBeInTheDocument()
  expect(screen.queryByRole('menuitem', { name: 'Small window' })).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('menuitemradio', { name: '1.5×' }))
  expect(video().playbackRate).toBe(1.5)
})

it('turns sound off and back to the last volume', () => {
  setup()
  fireEvent.click(button('Turn sound off'))
  expect(media.muted).toBe(true)
  fireEvent.click(button('Turn sound on'))
  expect(media.muted).toBe(false)
  const volume = screen.getByRole('slider', { name: 'Volume' })
  fireEvent.keyDown(volume, { key: 'Home' })
  expect(media.volume).toBe(0)
  fireEvent.click(button('Turn sound on'))
  expect(media.volume).toBe(1)
})

it('has no sound button for a video without sound', () => {
  setup({ noSound: true })
  expect(screen.queryByRole('button', { name: /sound/ })).not.toBeInTheDocument()
})

it('takes its keys only while focus is in the player and the menu is closed', async () => {
  render(<><input aria-label="Outside" /><VideoPlayer {...props} /></>)
  loaded()
  await userEvent.type(screen.getByRole('textbox'), 'kjlm')
  expect(media.paused).toBe(true)
  button('Forward 10 seconds').focus()
  await userEvent.keyboard('k')
  expect(media.paused).toBe(false)
  await userEvent.keyboard('l')
  expect(media.currentTime).toBe(10)
  await userEvent.keyboard('j')
  expect(media.currentTime).toBe(0)
  await userEvent.keyboard('m')
  expect(media.muted).toBe(true)
  await userEvent.keyboard('c')
  expect(modes[0]!.mode).toBe('showing')
  await userEvent.keyboard('{Control>}{ArrowRight}{/Control}')
  expect(media.currentTime).toBe(72)
  at(100)
  await userEvent.keyboard('{Control>}{ArrowLeft}{/Control}')
  expect(media.currentTime).toBe(72)
  bar().focus()
  await userEvent.keyboard(' ')
  expect(media.paused).toBe(true)
  await userEvent.keyboard('{ArrowRight}')
  expect(media.currentTime).toBe(77)
  await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
  expect(media.currentTime).toBe(127)
  await userEvent.click(button('Settings'))
  await userEvent.keyboard('k')
  expect(media.paused).toBe(true)
})

it('moves one second with the arrows under a minute', async () => {
  setup()
  loaded(40)
  bar().focus()
  await userEvent.keyboard('{ArrowRight}')
  expect(media.currentTime).toBe(1)
})

it('has marks only once the length is known, and skeleton rows or Try again for the markers', () => {
  const retry = vi.fn()
  const view = setup({ markers: undefined, markersStatus: 'loading', onRetryMarkers: retry })
  expect(screen.getByText('Loading the moments')).toHaveAttribute('role', 'status')
  view.update({ markersStatus: 'failed' })
  expect(screen.getByText('The moments could not be loaded')).toBeInTheDocument()
  fireEvent.click(button('Try again'))
  expect(retry).toHaveBeenCalled()
  view.update({ markersStatus: undefined, markers: [] })
  expect(screen.queryByRole('list')).not.toBeInTheDocument()
  view.update({ markersStatus: undefined, markers })
  expect(document.querySelectorAll('[data-slot=slider-mark]')).toHaveLength(0)
  loaded()
  expect(document.querySelectorAll('[data-slot=slider-mark]')).toHaveLength(4)
})

it('keeps focus in full screen, opens the moments as a panel and returns focus from it', async () => {
  fullScreen()
  setup()
  running()
  await userEvent.click(button('Full screen'))
  expect(button('Leave full screen')).toHaveFocus()
  expect(screen.queryByRole('button', { name: /Reader on/ })?.closest('.hidden')).not.toBeNull()
  await userEvent.click(button('Moments'))
  expect(button('Moments')).toHaveAttribute('aria-expanded', 'true')
  expect(row('Reader on')).toHaveFocus()
  await userEvent.click(button('Moments'))
  expect(button('Moments')).toHaveAttribute('aria-expanded', 'false')
  expect(button('Moments')).toHaveFocus()
  await userEvent.click(button('Moments'))
  await userEvent.click(row('Pairing'))
  expect(media.currentTime).toBe(160)
  expect(button('Moments')).toHaveFocus()
  await userEvent.keyboard('f')
  expect(button('Full screen')).toHaveFocus()
  expect(media.currentTime).toBe(160)
})

it('hides the full screen controls after 3 seconds of playing, until a key, and a tap only shows or hides them', async () => {
  fullScreen()
  setup()
  running()
  vi.useFakeTimers()
  fireEvent.click(button('Full screen'))
  const controls = () => document.querySelector('[data-slot=video-player-bar]')!
  act(() => void vi.advanceTimersByTime(3000))
  expect(controls()).toHaveClass('opacity-0')
  expect(button('Pause')).toBeInTheDocument()
  fireEvent.keyDown(button('Pause'), { key: 'Tab' })
  expect(controls()).not.toHaveClass('opacity-0')
  fireEvent.pointerDown(video(), { pointerType: 'touch' })
  fireEvent.click(video())
  expect(controls()).toHaveClass('opacity-0')
  fireEvent.pointerDown(video(), { pointerType: 'touch' })
  fireEvent.click(video())
  expect(controls()).not.toHaveClass('opacity-0')
  expect(media.paused).toBe(false)
})

it('keeps the time bubble in the page when focus leaves the seek bar, so a Dialog keeps the next Tab', () => {
  setup()
  running()
  fireEvent.keyDown(bar(), { key: 'ArrowRight' })
  const bubble = document.querySelector('[data-slot=video-player-bubble]')!
  const removed = new MutationObserver(() => {})
  removed.observe(bubble, { childList: true, subtree: true })
  fireEvent.blur(bar())
  expect(bubble).toBeInTheDocument()
  expect(bubble).not.toBeVisible()
  expect(removed.takeRecords().flatMap((record) => [...record.removedNodes])).toEqual([])
})

it('lets Escape through once the document has left full screen, before the event says so', () => {
  fullScreen()
  setup()
  running()
  fireEvent.click(button('Full screen'))
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => null })
  const outside = vi.fn()
  document.addEventListener('keydown', outside)
  expect(fireEvent.keyDown(document.body, { key: 'Escape' })).toBe(true)
  expect(outside).toHaveBeenCalled()
  document.removeEventListener('keydown', outside)
})

it('leaves full screen when the video is removed', () => {
  fullScreen()
  const view = setup()
  running()
  fireEvent.click(button('Full screen'))
  view.update({ status: 'removed' })
  expect(screen.getByRole('group', { name: 'Setting up the reader, No longer available' })).toBeInTheDocument()
  view.update({ status: 'ready' })
  expect(button('Full screen')).toBeInTheDocument()
})

it('leaves full screen when it cannot be played', () => {
  fullScreen()
  setup()
  running()
  fireEvent.click(button('Full screen'))
  media.error = { code: 3 }
  fireEvent.error(video())
  expect(document.exitFullscreen).toHaveBeenCalled()
})

it("opens the browser's own player where only the video can be full screen", () => {
  const own = vi.fn()
  Object.defineProperty(HTMLVideoElement.prototype, 'webkitEnterFullscreen', { configurable: true, value: own })
  setup()
  fireEvent.click(button('Full screen'))
  expect(own).toHaveBeenCalled()
  Reflect.deleteProperty(HTMLVideoElement.prototype, 'webkitEnterFullscreen')
})

it('moves captions above the full screen controls while they show', async () => {
  const cue = { line: 'auto' as number | 'auto', snapToLines: true }
  modes[0]!.cues = [cue]
  fullScreen()
  setup()
  running()
  fireEvent.click(button('Turn captions on'))
  fireEvent.click(button('Full screen'))
  expect(cue).toEqual({ line: 65, snapToLines: false })
  fireEvent.click(button('Leave full screen'))
  expect(cue).toEqual({ line: 'auto', snapToLines: true })
})

it('says it plays in a small window, and brings it back', () => {
  document.exitPictureInPicture = vi.fn(() => Promise.resolve())
  setup()
  running()
  fireEvent(video(), new Event('enterpictureinpicture'))
  expect(screen.getByText('Playing in a small window')).toHaveAttribute('role', 'status')
  expect(bar()).toBeInTheDocument()
  fireEvent.click(button('Bring back'))
  expect(document.exitPictureInPicture).toHaveBeenCalled()
  fireEvent(video(), new Event('leavepictureinpicture'))
  expect(screen.queryByText('Playing in a small window')).not.toBeInTheDocument()
  Reflect.deleteProperty(document, 'exitPictureInPicture')
})

it('stays in full screen at the end', () => {
  fullScreen()
  setup()
  running(526)
  fireEvent.click(button('Full screen'))
  Object.assign(media, { paused: true, ended: true })
  fireEvent.ended(video())
  expect(button('Play again')).toBeInTheDocument()
  expect(button('Leave full screen')).toBeInTheDocument()
})

it('gives the product the video element', () => {
  const ref = vi.fn()
  setup({ videoRef: ref })
  expect(ref).toHaveBeenCalledWith(video())
})

it.each([['lost while Try again had focus', 2], ['unplayable', 4]])('leaves focus outside the player when a new source arrives, %s', (_, code) => {
  render(<input aria-label="Comment" />)
  const view = setup()
  running()
  media.error = { code }
  fireEvent.error(video())
  act(() => screen.getByRole('textbox').focus())
  view.update({ src: 'other.webm' })
  expect(screen.getByRole('textbox')).toHaveFocus()
})

it('moves focus from Try again to Play when a new source arrives after a lost connection', () => {
  const view = setup()
  running()
  media.error = { code: 2 }
  fireEvent.error(video())
  button('Try again').focus()
  view.update({ src: 'other.webm' })
  expect(button('Pause')).toHaveFocus()
})

it('stays lost, at the same time, when Try again fails while the connection is still down', async () => {
  setup()
  running(49)
  media.error = { code: 2 }
  fireEvent.error(video())
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('no', 'NotSupportedError'))
  await userEvent.click(button('Try again'))
  media.error = { code: 4 }
  fireEvent.error(document.querySelector('source')!)
  fireEvent.error(video())
  await act(async () => {})
  expect(screen.getByText('The connection was lost')).toBeInTheDocument()
  expect(bar()).toBeInTheDocument()
  expect(row('Reader on')).toBeInTheDocument()
  await userEvent.click(button('Try again'))
  expect(media.currentTime).toBe(49)
})

it('stays lost when a marker is pressed after Try again failed', async () => {
  setup()
  running(49)
  media.error = { code: 2 }
  fireEvent.error(video())
  await userEvent.click(button('Try again'))
  media.error = { code: 4 }
  fireEvent.error(video())
  vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new DOMException('no', 'NotSupportedError'))
  await act(async () => void fireEvent.click(row('Pairing')))
  expect(screen.getByText('The connection was lost')).toBeInTheDocument()
})

it('brings back the volume from before it was dragged to nothing', () => {
  const captured = new Set<Element>()
  HTMLElement.prototype.setPointerCapture = function () { captured.add(this) }
  HTMLElement.prototype.hasPointerCapture = function () { return captured.has(this) }
  HTMLElement.prototype.releasePointerCapture = function () { captured.delete(this) }
  // Volume is offered only where setting it sticks, which the stubbed element does.
  setup()
  const rail = screen.getByRole('slider', { name: 'Volume' }).closest<HTMLElement>('[data-slot=slider]')!
  rail.getBoundingClientRect = () => ({ left: 0, width: 100 }) as DOMRect
  fireEvent.pointerDown(rail, { pointerId: 1, button: 0, clientX: 100 })
  for (const clientX of [60, 20, 2, 0]) fireEvent(rail, Object.assign(new MouseEvent('pointermove', { bubbles: true, clientX }), { pointerId: 1 }))
  fireEvent.pointerUp(rail, { pointerId: 1 })
  expect(media.volume).toBe(0)
  fireEvent.click(button('Turn sound on'))
  expect(media.volume).toBe(1)
})

it('names a lost connection by its own words where trying cannot help', () => {
  setup({ canRetry: false })
  running()
  media.error = { code: 2 }
  fireEvent.error(video())
  expect(screen.getByRole('group', { name: 'The connection was lost' })).toBeInTheDocument()
})

it('rounds the time in the hover bubble as a press does', () => {
  setup()
  loaded(100)
  const rail = document.querySelector('[data-slot=video-player-bar] [data-seek]')!.parentElement!
  rail.getBoundingClientRect = () => ({ left: 0, width: 1000 }) as DOMRect
  fireEvent(rail, new MouseEvent('pointermove', { bubbles: true, clientX: 87 }))
  expect(document.querySelector('[data-slot=video-player-bubble]')).toHaveTextContent('0:09')
})

it("leaves focus where it is when something else's full screen ends", () => {
  fullScreen()
  render(<div>Map</div>)
  setup()
  void screen.getByText('Map').requestFullscreen()
  void document.exitFullscreen()
  expect(document.body).toHaveFocus()
})

it('moves focus from the message to Play when a new source arrives and there was no Try again', () => {
  const view = setup({ canRetry: false })
  running()
  media.error = { code: 2 }
  fireEvent.error(video())
  act(() => screen.getByRole('group', { name: 'The connection was lost' }).focus())
  view.update({ src: 'other.webm' })
  expect(button('Pause')).toHaveFocus()
})
