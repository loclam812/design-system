import { Play } from 'lucide-react'
import { type KeyboardEvent, type ReactNode, type Ref, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { Label } from '../label/label.js'
import { Switch } from '../switch/switch.js'

export interface VideoPlayerMarker {
  /** What happens there, such as "Reader on". */
  title: string
  /** Seconds from the start. */
  start: number
  /** Seconds; makes it a stretch. A moment without it lasts until the next marker. */
  end?: number
}

export function clock(seconds: number) {
  const total = Math.floor(seconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total / 60) % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${hours ? `${hours}:${pad(minutes)}` : minutes}:${pad(total % 60)}`
}

const rowClasses = 'flex w-full items-start gap-2 rounded-md px-3 py-2 text-start text-body text-fg'

function Row({ marker, current }: { marker: VideoPlayerMarker; current?: boolean }) {
  return (
    <>
      <span dir="ltr" className="w-14 shrink-0 tabular-nums">{clock(marker.start)}</span>{' '}
      <span aria-hidden="true" className="w-3 shrink-0">{current && <Play className="mt-1 size-3 fill-current" />}</span>
      <span dir="auto" className="line-clamp-2 min-w-0 flex-1 wrap-break-word">{marker.title}</span>
    </>
  )
}

const keyTargets: Record<string, (index: number, last: number) => number> = {
  ArrowDown: (index) => index + 1,
  ArrowUp: (index) => index - 1,
  Home: () => 0,
  End: (_, last) => last,
}

export interface MomentListProps {
  /** In the order of their start. */
  markers: VideoPlayerMarker[]
  current?: VideoPlayerMarker
  /** Without it the rows are plain text: the video cannot be played. */
  onChoose?: (marker: VideoPlayerMarker) => void
  label: string
  followLabel: ReactNode
  ref?: Ref<HTMLUListElement>
}

export function MomentList({ markers, current, onChoose, label, followLabel, ref }: MomentListProps) {
  const list = useRef<HTMLUListElement>(null)
  const setList = useMergedRef(list, ref)
  const [held, setHeld] = useState(false)
  const [scrolls, setScrolls] = useState(false)
  const keyboardInside = useRef(false)
  const id = useId()

  useEffect(() => {
    const element = list.current
    if (!element) return
    const measure = () => setScrolls(element.scrollHeight > element.clientHeight + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [markers])

  // Only the list's own box is scrolled: scrollIntoView would move the page too.
  useEffect(() => {
    const element = list.current
    const row = element?.querySelector<HTMLElement>('[aria-current]')
    if (!element || !row || held || keyboardInside.current) return
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    element.scrollTo?.({ top: row.offsetTop - (element.clientHeight - row.offsetHeight) / 2, behavior: still ? 'auto' : 'smooth' })
  }, [current, held])

  const rows = () => [...(list.current?.querySelectorAll<HTMLElement>('[data-slot=video-player-moment]') ?? [])]
  const stopAt = (stop: HTMLElement | undefined) => rows().forEach((row) => (row.tabIndex = row === stop ? 0 : -1))
  useLayoutEffect(() => {
    const all = rows()
    const focused = all.find((row) => row === document.activeElement)
    stopAt(focused ?? all.find((row) => row.hasAttribute('aria-current')) ?? all[0])
  })

  function move(event: KeyboardEvent<HTMLUListElement>) {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const all = rows()
    const index = all.indexOf(event.target as HTMLElement)
    const target = all[keyTargets[event.key]?.(index, all.length - 1) ?? -1]
    if (index === -1 || !target) return
    event.preventDefault()
    stopAt(target)
    target.focus()
  }

  const hold = () => {
    if (scrolls) setHeld(true)
  }

  return (
    <>
      {onChoose && scrolls && (
        <div className="flex shrink-0 items-center justify-between gap-2 px-3 py-1.5">
          <Label htmlFor={id}>{followLabel}</Label>
          <Switch id={id} checked={!held} onCheckedChange={(on) => setHeld(!on)} />
        </div>
      )}
      <ul
        ref={setList}
        data-slot="video-player-moments"
        aria-label={label}
        onKeyDown={move}
        onWheel={hold}
        onTouchMove={hold}
        onPointerDown={(event) => {
          // A press on the box itself, not on a row, is its scrollbar.
          if (event.target === event.currentTarget) hold()
        }}
        onFocus={(event) => {
          if (event.target.matches(':focus-visible')) keyboardInside.current = true
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) keyboardInside.current = false
        }}
        className={cn('relative grid max-h-52 min-h-0 flex-1 list-none grid-cols-[minmax(0,1fr)] content-start gap-0.5 overflow-y-auto p-0 @min-[900px]:max-h-none', 'in-data-full:max-h-none')}
      >
        {markers.map((marker, i) => (
          <li key={i} className="min-w-0">
            {onChoose ? (
              <button
                type="button"
                data-slot="video-player-moment"
                aria-current={marker === current ? 'true' : undefined}
                onClick={() => onChoose(marker)}
                className={cn(rowClasses, 'cursor-pointer hover:bg-surface-2 aria-[current]:bg-primary-soft aria-[current]:font-semibold aria-[current]:text-primary-soft-fg', focusRingInset)}
              >
                <Row marker={marker} current={marker === current} />
              </button>
            ) : (
              <span className={rowClasses}><Row marker={marker} /></span>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
