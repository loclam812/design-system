import { Button, Lightbox, type LightboxPicture, MediaThumbnail, VideoPlayer } from 'baseplate-ui'
import { TriangleAlert } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'

const total = 240
const page = 24
const clip = [
  { src: '/media/clip.webm', type: 'video/webm' },
  { src: '/media/clip.mp4', type: 'video/mp4' },
]
const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Reader on', start: 4 },
  { title: 'Green light', start: 8 },
]
const kinds = [
  { file: 'shelf', width: 1600, height: 900, title: 'Reader on a table', text: 'The reader after the second cleaning, with the roll seated and the cover closed. The light stays green while it is ready, turns yellow while it prints the test receipt and red when the paper has run out. Check the cable at the back before the first payment of the day.' },
  { file: 'hills', width: 360, height: 640, title: 'Hills at night' },
  { file: 'clip', title: 'Setting up the reader', video: true, text: 'Take the reader out of the box, seat the roll and close the cover. Hold the button at the side until the light turns green, then wait for the test receipt before the first payment. When the light stays red, check the cable at the back and open the cover once more to seat the roll.' },
  { file: 'page', width: 1240, height: 1754, title: 'A scanned page' },
  { file: 'square', width: 800, height: 800, title: 'The paper roll' },
  { file: 'pano', width: 2400, height: 480, title: 'The view from the counter' },
  { file: 'small', width: 160, height: 120, title: 'A button, close up' },
  { file: 'paper', width: 640, height: 360, alt: 'A receipt on a white table' },
]
const kindOf = (i: number) => kinds[i % kinds.length]!
const still = (file: string) => `/media/${file}.${file === 'clip' ? 'jpg' : 'svg'}`

function pictureOf(i: number): LightboxPicture {
  const { file, video, ...kind } = kindOf(i)
  if (video) return { title: kind.title, text: kind.text, video: <VideoPlayer title={kind.title!} src={clip} poster={still(file)} markers={markers} /> }
  const src = `${still(file)}?large=${i + 1}`
  return { ...kind, src, thumbnail: still(file), actions: [{ label: 'Download', icon: <DownloadMark />, href: src, download: `picture-${i + 1}.svg` }] }
}

function DownloadMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />
    </svg>
  )
}

export default function PictureGrid() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const param = params.get('picture')
  const number = Number(param)
  // An address that is no whole number is a picture that does not exist.
  const index = param === null ? undefined : Number.isInteger(number) ? number - 1 : -1
  const [shown, setShown] = useState(page)
  const [extra, setExtra] = useState<number[]>([])
  const [more, setMore] = useState<'idle' | 'loading' | 'failed'>('idle')
  const requests = useRef(0)
  const tiles = useRef<(HTMLElement | null)[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const opened = useRef<number>(undefined)
  const last = useRef<number>(undefined)
  const focusFrom = useRef<number>(undefined)
  if (index !== undefined) last.current = index

  const pictures: (LightboxPicture | undefined)[] = []
  for (let i = 0; i < shown; i++) pictures[i] = pictureOf(i)
  for (const i of extra) pictures[i] = pictureOf(i)

  // An address past what the grid holds fetches that picture alone.
  useEffect(() => {
    if (index === undefined || index < shown || index >= total || extra.includes(index)) return
    const timer = setTimeout(() => setExtra((list) => [...list, index]), 800)
    return () => clearTimeout(timer)
  }, [index, shown, extra])

  useEffect(() => {
    if (focusFrom.current === undefined || shown <= focusFrom.current) return
    tiles.current[focusFrom.current]?.focus()
    focusFrom.current = undefined
  }, [shown])

  function showMore() {
    setMore('loading')
    const from = shown
    setTimeout(() => {
      // The second request fails once, to show Retry.
      if (++requests.current === 2) return setMore('failed')
      focusFrom.current = from
      setShown(Math.min(total, from + page))
      setMore('idle')
    }, 800)
  }

  function change(next: number | undefined) {
    if (next === undefined) {
      if (location.state?.opened) return void navigate(-1)
      return setParams((now) => {
        now.delete('picture')
        return now
      }, { replace: true, preventScrollReset: true })
    }
    // A step past the last tile brings the next tiles into the grid.
    if (next === shown) setTimeout(() => setShown((count) => Math.max(count, Math.min(total, next + page))), 800)
    setParams((now) => {
      now.set('picture', String(next + 1))
      return now
    }, { replace: true, state: location.state, preventScrollReset: true })
  }

  return (
    <div className="@container grid w-3xl max-w-full gap-3">
      <h3 ref={heading} tabIndex={-1} className="text-h2 font-semibold">Pictures on the record</h3>
      <div className="grid grid-cols-2 gap-3 @min-[480px]:grid-cols-3 @min-[760px]:grid-cols-4">
        {Array.from({ length: shown }, (_, i) => {
          const { file, title, alt, video } = kindOf(i)
          return (
            <MediaThumbnail
              key={i}
              ref={(node) => void (tiles.current[i] = node)}
              shape="1/1"
              src={still(file)}
              play={video}
              text={video ? '12 s' : undefined}
              title={title}
              label={video ? `Play video: ${title}, 12 seconds, ${i + 1} of ${total}` : `Open picture: ${title ?? alt}, ${i + 1} of ${total}`}
              asChild
            >
              <Link to={`?picture=${i + 1}`} state={{ opened: true }} preventScrollReset onClick={() => (opened.current = i)} />
            </MediaThumbnail>
          )
        })}
      </div>
      {shown < total && (
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" loading={more === 'loading'} onClick={showMore}>{more === 'failed' ? 'Retry' : 'Show more'}</Button>
          <span className="text-small text-fg-muted">{shown} of {total}</span>
          <span role="status" className="flex items-center gap-1.5 text-small text-fg">
            {more === 'failed' && (
              <>
                <TriangleAlert aria-hidden="true" className="size-4 text-danger" />
                Could not load more
              </>
            )}
          </span>
        </div>
      )}
      <Lightbox
        pictures={pictures}
        total={total}
        index={index}
        onIndexChange={change}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          const tile = tiles.current[opened.current ?? Math.min(last.current ?? 0, shown - 1)]
          opened.current = undefined
          ;(tile ?? heading.current)?.focus()
        }}
      />
    </div>
  )
}
