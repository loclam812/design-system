import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, createRef, type MouseEvent } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../dialog/dialog.js'
import { MediaThumbnail, type MediaThumbnailProps } from './media-thumbnail.js'

const name = 'Play video: Setting up the reader, 8 minutes 46 seconds'
const clip = { src: 'clip.jpg', play: true, text: '8 min 46 s', title: 'Setting up the reader', label: name }
const part = (slot: string) => document.querySelector(`[data-slot=${slot}]`)
const picture = () => document.querySelector('img')

describe('MediaThumbnail', () => {
  it('is one link named by its purpose, with the title inside and a silent picture', () => {
    render(<MediaThumbnail {...clip} href="#clip" />)
    const link = screen.getByRole('link', { name })
    expect(link).toHaveTextContent('Setting up the reader')
    expect(link).toContainElement(picture())
    expect(picture()).toHaveAttribute('alt', '')
    expect(picture()).toHaveAttribute('loading', 'lazy')
    expect(screen.queryByRole('img')).toBeNull()
    expect(part('media-thumbnail-plate')).toHaveAttribute('aria-hidden', 'true')
  })

  it('opens as a button by click, Enter and Space', async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    render(<MediaThumbnail {...clip} onClick={open} />)
    await user.click(screen.getByRole('button', { name }))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(open).toHaveBeenCalledTimes(3)
  })

  it('renders the router link with asChild', async () => {
    const user = userEvent.setup()
    const go = vi.fn((event: MouseEvent) => event.preventDefault())
    const RouterLink = ({ to, ...props }: ComponentProps<'a'> & { to: string }) => <a href={to} onClick={go} {...props} />
    render(<MediaThumbnail {...clip} asChild><RouterLink to="/clips/1" /></MediaThumbnail>)
    await user.tab()
    expect(screen.getByRole('link', { name })).toHaveFocus()
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/clips/1')
    await user.keyboard('{Enter}')
    expect(go).toHaveBeenCalledOnce()
  })

  it('moves to the next thumbnail on Tab', async () => {
    const user = userEvent.setup()
    render(<><MediaThumbnail {...clip} href="#a" label="A" /><MediaThumbnail {...clip} href="#b" label="B" /></>)
    await user.tab()
    expect(screen.getByRole('link', { name: 'A' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'B' })).toHaveFocus()
  })

  it('gets focus back when the dialog it opened closes', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger asChild><MediaThumbnail {...clip} onClick={() => {}} /></DialogTrigger>
        <DialogContent aria-describedby={undefined}><DialogTitle>Player</DialogTitle></DialogContent>
      </Dialog>,
    )
    await user.click(screen.getByRole('button', { name }))
    expect(screen.getByRole('dialog', { name: 'Player' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name })).toHaveFocus()
  })

  it('says it opens a dialog when it is the dialog’s trigger', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger asChild><MediaThumbnail {...clip} /></DialogTrigger>
        <DialogContent aria-describedby={undefined}><DialogTitle>Player</DialogTitle></DialogContent>
      </Dialog>,
    )
    const trigger = screen.getByRole('button', { name })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })

  it('is no target without a destination, and names a lone picture only when given a label', () => {
    const { rerender } = render(<MediaThumbnail src="a.jpg" />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.queryByRole('group')).toBeNull()
    rerender(<MediaThumbnail src="a.jpg" label="Reader on a table" />)
    expect(screen.getByRole('img', { name: 'Reader on a table' })).toBeInTheDocument()
  })

  it('drops the loading block when the picture loads, and keeps mark and text', () => {
    render(<MediaThumbnail {...clip} href="#clip" />)
    expect(part('skeleton')).toHaveClass('[animation-delay:300ms]')
    fireEvent.load(picture()!)
    expect(part('skeleton')).toBeNull()
    expect(screen.getByText('8 min 46 s')).toBeInTheDocument()
  })

  it('takes a picture that finished before it mounted as shown', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(640)
    render(<MediaThumbnail {...clip} href="#clip" />)
    expect(part('skeleton')).toBeNull()
    expect(picture()).not.toBeNull()
    vi.restoreAllMocks()
  })

  it('takes a picture that failed before it mounted as missing', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0)
    render(<MediaThumbnail {...clip} href="#clip" />)
    expect(part('skeleton')).toBeNull()
    expect(part('media-thumbnail-placeholder')).not.toBeNull()
    vi.restoreAllMocks()
  })

  it('measures the text again when the target becomes a plain box', () => {
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(145)
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(123)
    const { rerender } = render(<MediaThumbnail {...clip} href="#clip" />)
    expect(part('media-thumbnail-plate')).toHaveAttribute('data-long')
    rerender(<MediaThumbnail {...clip} />)
    expect(part('media-thumbnail-plate')).toHaveAttribute('data-long')
    vi.restoreAllMocks()
  })

  it('shows a placeholder when the picture fails or is missing, and still opens', () => {
    const { rerender } = render(<MediaThumbnail {...clip} href="#clip" />)
    fireEvent.error(picture()!)
    expect(picture()).toBeNull()
    expect(part('skeleton')).toBeNull()
    expect(part('media-thumbnail-placeholder')).not.toBeNull()
    expect(screen.getByRole('link', { name })).toBeInTheDocument()
    expect(screen.getByText('8 min 46 s')).toBeInTheDocument()
    rerender(<MediaThumbnail {...clip} src="again.jpg" href="#clip" />)
    expect(picture()).toHaveAttribute('src', 'again.jpg')
    expect(part('skeleton')).not.toBeNull()
    rerender(<MediaThumbnail {...clip} src={undefined} href="#clip" />)
    expect(part('media-thumbnail-placeholder')).not.toBeNull()
  })

  it.each([
    ['processing', 'Still being made'],
    ['failed', 'Could not be made'],
    ['removed', 'No longer available'],
  ] as const)('%s is no target: a group named by title and words, with no picture or plate', async (status, words) => {
    const user = userEvent.setup()
    render(<MediaThumbnail {...clip} status={status} href="#clip" />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(picture()).toBeNull()
    expect(part('media-thumbnail-plate')).toBeNull()
    expect(screen.getByRole('group', { name: `Setting up the reader, ${words}` })).toHaveTextContent(words)
    await user.tab()
    expect(document.body).toHaveFocus()
  })

  it('takes its status words from labels', () => {
    render(<MediaThumbnail status="processing" title="Film" labels={{ processing: 'Wird erstellt' }} />)
    expect(screen.getByRole('group', { name: 'Film, Wird erstellt' })).toBeInTheDocument()
  })

  it.each([
    ['processing', 'ready'],
    ['processing', 'failed'],
    ['ready', 'removed'],
    ['ready', 'processing'],
  ] as const)('keeps focus from %s to %s', (from, to) => {
    const ref = createRef<HTMLElement>()
    const view = (status: MediaThumbnailProps['status']) => <MediaThumbnail ref={ref} {...clip} status={status} href="#clip" />
    const { rerender } = render(view(from))
    ref.current!.focus()
    expect(ref.current).toHaveFocus()
    rerender(view(to))
    expect(ref.current).toHaveFocus()
    expect(ref.current).toBe(to === 'ready' ? screen.getByRole('link', { name }) : screen.getByRole('group'))
  })

  it('does not take focus when it becomes ready while focus is elsewhere', () => {
    const view = (status: MediaThumbnailProps['status']) => (
      <><button type="button">Elsewhere</button><MediaThumbnail {...clip} status={status} href="#clip" /></>
    )
    const { rerender } = render(view('processing'))
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    rerender(view('ready'))
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })
})
