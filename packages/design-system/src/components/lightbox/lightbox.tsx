import { ChevronLeft, ChevronRight, CircleSlash, Ellipsis, TriangleAlert, X, ZoomIn, ZoomOut } from 'lucide-react'
import { Dialog as DialogPrimitive, Slot } from 'radix-ui'
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useDirection } from '../../lib/direction.js'
import { focusOutlineInset, focusRing } from '../../lib/focus.js'
import { inlineKey } from '../../lib/inline-key.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { usePortalContainer } from '../../lib/portal-container.js'
import { useReturnFocus } from '../../lib/return-focus.js'
import { useLabels } from '../../lib/language.js'
import { Button, type ButtonNativeProps, ButtonGroup } from '../button/button.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../dropdown-menu/dropdown-menu.js'
import { ScrollArea } from '../scroll-area/scroll-area.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { Spinner } from '../spinner/spinner.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip/tooltip.js'

export interface LightboxAction {
  label: string
  icon: ReactNode
  onSelect?: () => void
  /** Makes it a link, such as a download. */
  href?: string
  download?: boolean | string
}

export interface LightboxPicture {
  /** The large file. */
  src?: string
  /** The small file, not cropped: stretched to the final size while the large one loads. */
  thumbnail?: string
  /** The large file's own size in pixels. */
  width?: number
  height?: number
  /** A short title: it names the picture and heads the caption. */
  title?: string
  /** Describes the picture. */
  alt?: string
  /** Longer text under the title. */
  text?: string
  /** A video's player, such as a VideoPlayer, on the stage instead of a picture. */
  video?: ReactNode
  actions?: LightboxAction[]
  /** `failed`: the picture's data could not be fetched. */
  status?: 'failed' | 'removed'
}

export interface LightboxLabels {
  previous?: string
  next?: string
  /** The name of the group of Previous and Next. */
  pair?: string
  close?: string
  zoomIn?: string
  zoomOut?: string
  more?: string
  retry?: string
  loading?: string
  failed?: string
  removed?: string
  /** The name of a picture with no title and no description. */
  picture?: string
  showMore?: string
  showLess?: string
  place?: (at: number, total: number) => string
  /** The name of a picture whose data has not come. */
  unknownPicture?: (at: number, total: number) => string
}

export interface LightboxProps {
  /** The pictures fetched so far, at their places in the set; a hole is a picture not fetched yet. */
  pictures: (LightboxPicture | undefined)[]
  /** The open picture, from 0. Without it the viewer is closed. */
  index?: number
  /** A step, or `undefined` to close. */
  onIndexChange: (index: number | undefined) => void
  /** How many pictures the whole set has, when not all are in `pictures`; `null` while not known. */
  total?: number | null
  /** Retry for a picture whose `status` is `failed`. */
  onRetry?: (index: number) => void
  /** As DialogContent's: to put focus on a tile. */
  onCloseAutoFocus?: (event: Event) => void
  labels?: LightboxLabels
}

const defaultLabels = {
  previous: 'Previous',
  next: 'Next',
  pair: 'Previous and next',
  close: 'Close',
  zoomIn: 'Full size',
  zoomOut: 'Fit to screen',
  more: 'More',
  retry: 'Retry',
  loading: 'Loading',
  failed: 'Could not load this picture',
  removed: 'No longer available',
  picture: 'Picture',
  showMore: 'Show more',
  showLess: 'Show less',
  place: (at: number, total: number) => `${at} of ${total}`,
  unknownPicture: (at: number, total: number) => `Picture ${at} of ${total}`,
}

type Words = typeof defaultLabels

// What a swipe must not start on.
const controls = 'button, a, input, [role=slider], [data-slot=video-player-bar], [data-slot=video-player-panel]'

// Each floating control has its own solid surface, so it reads over any picture, a disabled one too.
const floating = 'rounded-full disabled:border-border disabled:text-border-strong disabled:opacity-100'

const arrow = 'z-10 col-start-1 row-span-2 row-start-1 mx-[max(0.5rem,env(safe-area-inset-left),env(safe-area-inset-right))] self-center'
// Over a video the arrows would take the presses meant for its buttons, so in a narrow window they sit in the place's row.
const besidePlace = 'max-[759px]:row-end-2 max-[759px]:self-end'

function Control({ name, container, className, ...props }: Omit<ButtonNativeProps, 'name'> & { name: string; container: HTMLElement | null }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" iconOnly aria-label={name} className={cn(floating, className)} {...props} />
      </TooltipTrigger>
      <TooltipContent container={container}>{name}</TooltipContent>
    </Tooltip>
  )
}

function ActionControl({ action, container }: { action: LightboxAction; container: HTMLElement | null }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {action.href ? (
          <Button asChild variant="outline" iconOnly className={floating} aria-label={action.label} onClick={action.onSelect}>
            <a href={action.href} download={action.download}>{action.icon}</a>
          </Button>
        ) : (
          <Button
            variant="outline"
            iconOnly
            className={floating}
            aria-label={action.label}
            onClick={(event) => {
              // Safari does not focus a clicked button, and a Dialog the action opens returns focus to what had it.
              event.currentTarget.focus()
              action.onSelect?.()
            }}
          >
            {action.icon}
          </Button>
        )}
      </TooltipTrigger>
      <TooltipContent container={container}>{action.label}</TooltipContent>
    </Tooltip>
  )
}

function Viewer({ pictures, index, onIndexChange, total, onRetry, onCloseAutoFocus, words, portal }: Omit<LightboxProps, 'labels' | 'index'> & { index: number; words: Words; portal: HTMLElement | null }) {
  const dir = useDirection()
  const returnFocus = useReturnFocus(onCloseAutoFocus)
  const [content, setContent] = useState<HTMLDivElement | null>(null)
  const [stage, setStage] = useState<HTMLDivElement | null>(null)
  const place = useRef<HTMLSpanElement>(null)
  const more = useRef<HTMLButtonElement>(null)
  const held = useRef<HTMLElement>(null)
  const pending = useRef<() => void>(undefined)
  const slide = useRef(0)
  const press = useRef<{ x: number; y: number; backdrop: boolean; swipe: boolean; left: number; top: number }>(null)

  const known = total === null ? undefined : (total ?? pictures.length)
  const outside = known !== undefined && (index < 0 || index >= known)
  const item: LightboxPicture | undefined = outside ? { status: 'removed' } : pictures[index]

  // Removed pictures that were stepped away from: out of the set until the viewer closes.
  const [gone, setGone] = useState<number[]>([])
  const [zoom, setZoom] = useState<number>()
  const [open, setOpen] = useState<number>()
  const [attempt, setAttempt] = useState(0)
  const key = `${index} ${item?.src} ${attempt}`
  const [loaded, setLoaded] = useState<{ key: string; ok: boolean; width: number; height: number }>()
  const [small, setSmall] = useState<{ src: string; width: number; height: number }>()
  const [room, setRoom] = useState<{ width: number; height: number }>()
  const [narrow, setNarrow] = useState(false)
  const [pinched, setPinched] = useState(false)
  const [cut, setCut] = useState(false)
  const [text, setText] = useState<HTMLParagraphElement | null>(null)

  const result = loaded?.key === key ? loaded : undefined
  const view = item?.status === 'removed' ? 'removed'
    : item?.status === 'failed' ? 'failed'
    : item?.video ? 'video'
    : !item?.src ? 'pending'
    : !result ? 'loading'
    : result.ok ? 'shown' : 'failed'

  const position = index - gone.filter((i) => i < index).length
  const count = known === undefined ? undefined : known - gone.length
  const several = !outside && count !== undefined && count > 1
  const spot = several ? words.place(position + 1, count) : undefined
  const title = view === 'removed' ? undefined : item?.title
  const name = title ?? (view === 'removed' ? undefined : item?.alt) ?? (view === 'pending' && several ? words.unknownPicture(position + 1, count) : words.picture)
  const label = view === 'pending' && !item?.title && !item?.alt ? name : [name, spot].filter(Boolean).join(', ')

  const neighbour = (step: 1 | -1) => {
    let next = index + step
    while (gone.includes(next)) next += step
    return known !== undefined && next >= 0 && next < known ? next : undefined
  }
  const before = several ? neighbour(-1) : undefined
  const after = several ? neighbour(1) : undefined

  function go(step: 1 | -1) {
    const next = step > 0 ? after : before
    if (next === undefined) return false
    if (view === 'removed') setGone((list) => [...list, index])
    setZoom(undefined)
    setOpen(undefined)
    onIndexChange(next)
    return true
  }

  const width = item?.width ?? (result?.ok ? result.width : undefined)
  const height = item?.height ?? (result?.ok ? result.height : undefined)
  const shape = width && height ? { width, height } : small?.src === item?.thumbnail ? small : undefined
  const ratio = shape ? shape.width / shape.height : undefined
  const zoomable = view === 'shown' && Boolean(room && width && height && (width > room.width || height > room.height))
  const zoomed = zoom === index && view === 'shown'

  // Only a step speaks: on opening the dialog's name is read.
  const [first] = useState(index)
  const stepped = useRef(false)
  if (index !== first) stepped.current = true

  const [notice, setNotice] = useState('')
  const waiting = view === 'loading' || view === 'pending'
  useEffect(() => {
    setNotice(view === 'failed' ? words.failed : view === 'removed' ? words.removed : '')
    if (!waiting) return
    const timer = setTimeout(() => setNotice(words.loading), 300)
    return () => clearTimeout(timer)
  }, [view, index, waiting])

  // One picture each side is fetched ahead.
  useEffect(() => {
    for (const next of [before, after]) {
      const src = next === undefined ? undefined : pictures[next]?.src
      if (src) new Image().src = src
    }
  }, [before, after, pictures])

  useEffect(() => {
    if (!stage || !content || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      for (const { target, contentRect } of entries) {
        if (target === stage) setRoom({ width: contentRect.width, height: contentRect.height })
        else setNarrow(contentRect.width < 480)
      }
    })
    observer.observe(stage)
    observer.observe(content)
    return () => observer.disconnect()
  }, [stage, content])

  // While the browser's own pinch is in, a drag moves the page and does not step.
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const change = () => setPinched(viewport.scale > 1.01)
    viewport.addEventListener('resize', change)
    return () => viewport.removeEventListener('resize', change)
  }, [])

  useLayoutEffect(() => {
    if (!stage || !zoomed) return
    stage.scrollLeft = ((stage.scrollWidth - stage.clientWidth) / 2) * (dir === 'rtl' ? -1 : 1)
    stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2
  }, [stage, zoomed])

  useEffect(() => {
    const from = slide.current
    slide.current = 0
    if (!from || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const picture = stage?.firstElementChild
    if (!picture) return
    const tokens = getComputedStyle(picture)
    const length = tokens.getPropertyValue('--duration-200').trim()
    picture.animate?.([{ translate: `${from * 100}% 0` }, { translate: '0 0' }], {
      // A CSS minifier writes 200ms as .2s.
      duration: (parseFloat(length) || 0) * (length.endsWith('ms') ? 1 : 1000),
      easing: tokens.getPropertyValue('--ease-enter').trim() || 'linear',
    })
  }, [index])

  useLayoutEffect(() => {
    // An open caption has no clamp to measure: what was cut stays cut, so Show less keeps its button.
    if (!text) return
    const measure = () => setCut(text.scrollHeight > text.clientHeight + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(text)
    return () => observer.disconnect()
  }, [text, item?.title, item?.text])

  // A focused control that leaves or is disabled hands focus to the place.
  useLayoutEffect(() => {
    const element = held.current
    if (!element || !content) return
    if (element.isConnected && !(element as HTMLButtonElement).disabled) return
    if (document.activeElement !== element && document.activeElement !== document.body) return
    held.current = null
    ;(place.current ?? content).focus()
  })

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    // What a portal outside the viewer holds, such as a Dialog an action opens, has its own keys.
    if (!content?.contains(target) || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    // With the video in full screen neither the place nor the pair is seen, and a step would end it.
    if (content?.contains(document.fullscreenElement)) return
    if (target.closest('input, textarea, [role=slider], [role=menu]')) return
    if (zoomed && stage) {
      const by = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }[event.key]
      if (!by || (by[1] && target.closest('[data-slot=scroll-area-viewport]'))) return
      event.preventDefault()
      stage.scrollLeft += by[0]!
      stage.scrollTop += by[1]!
      return
    }
    const way = inlineKey(event.key, dir)
    if (way !== 'ArrowLeft' && way !== 'ArrowRight') return
    event.preventDefault()
    go(way === 'ArrowRight' ? 1 : -1)
  }

  function drag(x: number) {
    const picture = stage?.firstElementChild as HTMLElement | null | undefined
    if (picture) picture.style.translate = x ? x + 'px 0' : ''
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    const target = event.target as Element
    press.current = {
      x: event.clientX,
      y: event.clientY,
      backdrop: target.hasAttribute('data-backdrop'),
      swipe: event.pointerType === 'touch' && event.isPrimary !== false && !zoomed && !pinched && !content?.contains(document.fullscreenElement) && !target.closest(controls),
      left: stage?.scrollLeft ?? 0,
      top: stage?.scrollTop ?? 0,
    }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const from = press.current
    if (!from) return
    if (zoomed && stage && event.pointerType === 'mouse' && event.buttons === 1) {
      stage.scrollLeft = from.left - (event.clientX - from.x)
      stage.scrollTop = from.top - (event.clientY - from.y)
    } else if (from.swipe && several) drag(event.clientX - from.x)
  }

  function up(event: PointerEvent<HTMLDivElement>) {
    const from = press.current
    if (!from?.swipe) return
    // A mouse that hovers later must not drag.
    from.swipe = false
    drag(0)
    const x = event.clientX - from.x
    if (Math.abs(x) < 50 || Math.abs(x) < Math.abs(event.clientY - from.y) * 1.5) return
    const way = (x < 0) === (dir === 'ltr') ? 1 : -1
    if (go(way)) slide.current = x < 0 ? 1 : -1
  }

  const actions = view === 'removed' ? [] : (item?.actions ?? [])
  const zooming = zoomable || zoomed
  const menu = narrow && actions.length + Number(zooming) > 1
  const zoomName = zoomed ? words.zoomOut : words.zoomIn
  const zoomIcon = zoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />
  const toggleZoom = () => setZoom(zoomed ? undefined : index)

  const captioned = pictures.some((picture) => picture?.title || picture?.text)
  const described = view === 'removed' || view === 'pending' ? undefined : item
  const step = cn(arrow, view === 'video' && [besidePlace, captioned ? 'max-[759px]:mb-1' : 'max-[759px]:mb-[max(0.5rem,env(safe-area-inset-bottom))]'])
  const expanded = open === index && Boolean(described?.title || described?.text)
  const caption = (
    <>
      {described?.title && <span className="font-medium">{described.title}</span>}
      {described?.title && described.text && <br />}
      {described?.text}
    </>
  )

  const alt = item?.title && item.alt && item.alt !== item.title ? item.alt : ''
  const size = zoomed
    ? { width, height }
    : ratio && {
        // Never larger than its own size.
        width: `min(${width ? `${width}px, ` : ''}100cqw, ${ratio * 100}cqh)`,
        aspectRatio: ratio,
      }
  const picture = item?.src && (view === 'loading' || view === 'shown') && (
    <div data-slot="lightbox-picture" className={cn(size ? 'relative m-auto shrink-0' : 'contents', zoomed && '-z-10')} style={size || undefined}>
      {view === 'loading' && item.thumbnail && (
        <img
          src={item.thumbnail}
          alt=""
          onLoad={({ currentTarget }) => setSmall({ src: item.thumbnail!, width: currentTarget.naturalWidth, height: currentTarget.naturalHeight })}
          className={cn(size ? 'absolute inset-0 size-full object-contain' : 'hidden')}
        />
      )}
      {view === 'loading' && !item.thumbnail && size && <Skeleton className="absolute inset-0 h-full rounded-none" />}
      <img
        key={key}
        src={item.src}
        alt={alt}
        draggable={false}
        // A picture from the cache can finish before React listens.
        ref={(node) => {
          if (!result && node?.complete && node.naturalWidth > 0) setLoaded({ key, ok: true, width: node.naturalWidth, height: node.naturalHeight })
        }}
        onLoad={({ currentTarget }) => setLoaded({ key, ok: true, width: currentTarget.naturalWidth, height: currentTarget.naturalHeight })}
        onError={() => setLoaded({ key, ok: false, width: 0, height: 0 })}
        className={cn(
          size ? 'absolute inset-0 size-full object-contain' : 'm-auto max-h-full max-w-full min-h-0',
          view === 'loading' && 'opacity-0',
        )}
      />
    </div>
  )

  return (
    <DialogPrimitive.Content
      ref={setContent}
      data-slot="lightbox"
      aria-describedby={undefined}
      tabIndex={-1}
      className="fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] bg-bg text-fg focus-visible:outline-none motion-safe:animate-fade-in"
      onOpenAutoFocus={(event) => {
        event.preventDefault()
        content?.focus()
      }}
      onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      onKeyDown={keys}
      onFocus={(event) => {
        if (content?.contains(event.target)) held.current = event.target as HTMLElement
      }}
    >
      {returnFocus.opener}
      <Slot.Slottable>
        <TooltipProvider>
          <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title>
          <span role="status" className="sr-only">{stepped.current ? (view === 'pending' || !spot ? label : `${spot}, ${name}`) : ''}</span>
          <span role="status" className="sr-only">{notice}</span>
          {several && (
            <>
              {/* No box of its own: one over the window would need pointer events back on the arrows, past an open menu. */}
              <ButtonGroup aria-label={words.pair} className="contents *:rounded-full *:first:rounded-full *:last:rounded-full [&>*+*]:ms-0">
                <Control container={portal} className={cn(step, 'justify-self-start')} name={words.previous} disabled={before === undefined} onClick={() => go(-1)}>
                  <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
                </Control>
                <Control container={portal} className={cn(step, 'justify-self-end')} name={words.next} disabled={after === undefined} onClick={() => go(1)}>
                  <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
                </Control>
              </ButtonGroup>
              <span
                ref={place}
                data-slot="lightbox-place"
                dir="auto"
                tabIndex={-1}
                className={cn(
                  'z-10 col-start-1 row-start-1 self-end justify-self-center rounded-full border border-border bg-surface px-3 py-1 text-small whitespace-nowrap tabular-nums',
                  captioned ? 'mb-1' : 'mb-[max(0.5rem,env(safe-area-inset-bottom))]',
                  focusRing,
                )}
              >
                {spot}
              </span>
            </>
          )}
          <div
            data-slot="lightbox-controls"
            className="z-10 col-start-1 row-start-1 mx-[max(0.5rem,env(safe-area-inset-left),env(safe-area-inset-right))] mt-[max(0.5rem,env(safe-area-inset-top))] flex items-center gap-2 self-start justify-self-end"
          >
            {view === 'loading' && <Spinner />}
            {menu ? (
              <DropdownMenu>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DropdownMenuTrigger asChild>
                      <Button ref={more} variant="outline" iconOnly className={floating} aria-label={words.more}><Ellipsis aria-hidden="true" /></Button>
                    </DropdownMenuTrigger>
                  </TooltipTrigger>
                  <TooltipContent container={portal}>{words.more}</TooltipContent>
                </Tooltip>
                <DropdownMenuContent
                  container={portal}
                  align="end"
                  onCloseAutoFocus={(event) => {
                    const run = pending.current
                    pending.current = undefined
                    if (!run) return
                    // The button has focus before the action runs, so a Dialog it opens comes back to it.
                    event.preventDefault()
                    more.current?.focus()
                    run()
                  }}
                >
                  {zooming && <DropdownMenuItem onSelect={toggleZoom}>{zoomIcon}{zoomName}</DropdownMenuItem>}
                  {actions.map((action) =>
                    action.href ? (
                      <DropdownMenuItem key={action.label} asChild onSelect={action.onSelect}>
                        <a href={action.href} download={action.download}>{action.icon}{action.label}</a>
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem key={action.label} onSelect={() => (pending.current = action.onSelect)}>{action.icon}{action.label}</DropdownMenuItem>
                    ),
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                {zooming && <Control container={portal} name={zoomName} onClick={toggleZoom}>{zoomIcon}</Control>}
                {actions.map((action) => <ActionControl key={action.label} action={action} container={portal} />)}
              </>
            )}
            <DialogPrimitive.Close asChild>
              <Control container={portal} name={words.close}><X aria-hidden="true" /></Control>
            </DialogPrimitive.Close>
          </div>

          <div
            ref={setStage}
            data-slot="lightbox-stage"
            data-backdrop=""
            // At full size it scrolls, so the keyboard has to reach it.
            {...(zoomed && { tabIndex: 0, role: 'group', 'aria-label': name })}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => {
              press.current = null
              drag(0)
            }}
            onClick={(event) => {
              const from = press.current
              if (!from?.backdrop || !(event.target as Element).hasAttribute('data-backdrop')) return
              // A drag is never a click.
              if (Math.hypot(event.clientX - from.x, event.clientY - from.y) <= 5) onIndexChange(undefined)
            }}
            className={cn(
              'relative col-start-1 row-start-1 flex min-h-0 overflow-auto overscroll-contain [container-type:size]',
              // The padding keeps a fitted picture clear of the top controls, the place and, when wide, the arrows.
              'px-4 pt-[calc(max(0.5rem,env(safe-area-inset-top))+var(--control-h)+0.5rem)] pb-[calc(var(--control-h)+1rem)] max-[479px]:px-0',
              !captioned && 'pb-[calc(max(0.5rem,env(safe-area-inset-bottom))+var(--control-h)+0.5rem)]',
              several && 'min-[760px]:px-[calc(max(0.5rem,env(safe-area-inset-left),env(safe-area-inset-right))+var(--control-h)+0.5rem)]',
              // A focused control of a player scrolls clear of the place.
              'scroll-pb-[calc(var(--control-h)+1rem)]',
              // The full-size picture lies under the stage's outline (`isolate` and `-z-10`), or it would cover the ring.
              focusOutlineInset,
              zoomed ? 'isolate cursor-grab select-none' : !pinched && '[touch-action:pan-y_pinch-zoom]',
            )}
          >
            {view === 'video' ? (
              <div key={index} data-slot="lightbox-video" data-backdrop="" className="m-auto w-full [--video-max-height:75cqh]">{item!.video}</div>
            ) : view === 'pending' ? (
              <Spinner className="m-auto size-6" />
            ) : view === 'failed' || view === 'removed' ? (
              <div data-slot="lightbox-message" className={cn('m-auto grid justify-items-center gap-2 p-3 text-center text-body', several && 'max-[759px]:px-14')}>
                {view === 'failed' ? <TriangleAlert aria-hidden="true" className="size-6 text-danger" /> : <CircleSlash aria-hidden="true" className="size-6 text-fg-muted" />}
                <p>{view === 'failed' ? words.failed : words.removed}</p>
                {view === 'failed' && (item?.status !== 'failed' || onRetry) && (
                  <Button variant="outline" size="sm" onClick={() => (item?.status === 'failed' ? onRetry!(index) : setAttempt((n) => n + 1))}>{words.retry}</Button>
                )}
              </div>
            ) : (
              picture
            )}
          </div>

          {captioned && (
            <div data-slot="lightbox-caption" className="relative z-10 col-start-1 row-start-2">
              {/* Keeps the closed height while the open caption lies over the stage. */}
              {expanded && view !== 'video' && <div className="h-[calc(2lh+1rem)] [@media(max-height:399px)]:h-[calc(1lh+1rem)]" />}
              <div
                className={cn(
                  'flex gap-2 px-[max(0.75rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-body',
                  expanded ? 'flex-col items-start' : 'items-end',
                  expanded && view !== 'video' && 'absolute inset-x-0 bottom-0 bg-bg',
                )}
              >
                {expanded ? (
                  <ScrollArea aria-label={name} className="max-h-[calc(50dvh-4rem)] rounded-none border-0">
                    <p dir="auto" className="wrap-break-word">{caption}</p>
                  </ScrollArea>
                ) : (
                  <p ref={setText} dir="auto" className="line-clamp-2 h-[2lh] min-w-0 flex-1 wrap-break-word [@media(max-height:399px)]:line-clamp-1 [@media(max-height:399px)]:h-[1lh]">
                    {caption}
                  </p>
                )}
                {(cut || expanded) && (
                  <Button variant="link" aria-expanded={expanded} onClick={() => setOpen(expanded ? undefined : index)}>
                    {expanded ? words.showLess : words.showMore}
                  </Button>
                )}
              </div>
            </div>
          )}
        </TooltipProvider>
      </Slot.Slottable>
    </DialogPrimitive.Content>
  )
}

/**
 * A set of pictures, one at a time and as large as the window allows.
 *
 * Rules:
 * - For looking through pictures, and videos among them, opened from a grid of MediaThumbnails. Not for uploading, editing, reordering or selecting, and there is no strip of small pictures, slide show or full screen. It is built for up to about 240 pictures and four actions.
 * - The grid is the product's, not a piece: MediaThumbnails with `gap-3`, 2 per row, 3 from 480px and 4 from 760px of the container; one shape per group (1/1 when tall and wide mix). No pictures is an EmptyState.
 * - More than 24 pictures: show 24, then a "Show more" Button (outline) that brings 24, with "24 of 240" beside it. It shows `loading`, moves focus to the first new tile, and after a failure reads "Retry" under "Could not load more" and keeps the tiles.
 * - The product knows how many pictures the set has and their order (`total`), and passes the ones it has at their places. Next stops at the real ends; the place counts the whole set; a step past what is loaded shows as not fetched until the product brings it.
 * - Give each picture an address (`/record/7/pictures/3`) and make each thumbnail a link to it: opening adds a history entry and a step replaces it, so one Back closes, as the X and Escape do (they go to the grid's address when a link led there). Keep the open picture in state only where no lasting address exists, such as a message not sent yet.
 * - Every picture has a short `title` or an `alt`; a longer `text` is separate. `thumbnail` is a separate, uncropped small file, and `width` and `height` come with the data.
 * - The viewer covers the whole window. The empty space around the picture closes it, by mouse and by touch; a drag does not.
 * - The viewer is dark in light mode and in dark mode alike: it takes the dark tokens itself, so a product's own semantic tokens on `:root` do not reach it unless it also names `[data-slot="lightbox-root"]`. A Dialog that an action opens keeps the page's mode.
 * - Previous and next are round buttons at the middle of the window's start and end edges, and lie over the picture's edges where the window is narrow; under a video in a window below 760px they sit at the bottom corners, beside the place, clear of the player's buttons. They and the place, a pill at the bottom centre, show only with two or more pictures. A swipe steps too. There is no swipe down to close.
 * - "Full size" shows for a picture larger than the stage: a drag or the arrow keys scroll it, and a step brings back the fitted one. There is no free zoom. A picture is never stretched past its own size.
 * - A video is a VideoPlayer in `video`: it stands on the stage, at most 75% of the stage high, with its list beside it from 688px of the player's width. The player's own box plays and pauses, so beside a video only the padding around the player closes. Arrow keys on its sliders stay its own; a step or closing stops it, and stepping onto it does not start it. With the video in full screen the viewer does not step. A video being made or failed is a stop like any other.
 * - The caption is under the picture, on the viewer's backdrop. It keeps two lines (one under 400px high), so no picture jumps; "Show more" opens the rest over the stage.
 * - While a picture loads, its `thumbnail` stands in at the final size, and one neighbour each side is fetched ahead.
 * - A picture that fails says "Could not load this picture" with Retry. `status="removed"` says "No longer available" until the person steps or closes: keep it in the set while the viewer is open, and the viewer drops it from the count.
 * - Close and the actions are round icon buttons in the top end corner; below 480px, two or more, zoom included, are in a ⋯ menu. A Dialog that an action opens lies on top of the viewer.
 * - On closing, put focus on the thumbnail that opened it, by its picture and not the last one seen (Safari does not focus a clicked button), in `onCloseAutoFocus` after `preventDefault()`. When that thumbnail is gone or never opened the viewer (an address), use that picture's tile or its neighbour, else the heading above the grid. After an address past what the grid shows, the grid does not load further.
 * - It fades in, and slides for 200ms after a swipe; other steps are at once. The words come in `labels`.
 * - Accessibility: a modal `dialog` named by the picture's title, else its `alt`, else "Picture", with the place ("Reader on a table, 3 of 12"); focus starts on the viewer itself. A step keeps focus and is announced; "Loading" (after 300ms), a failure and a removal are polite status messages. ← and → step (mirrored right to left), Escape closes. A focused control that leaves or is disabled hands focus to the place. A picture is described once: its `alt` is silent when the title already says it.
 */
export function Lightbox({ index, labels, ...props }: LightboxProps) {
  labels = useLabels('Lightbox', labels)
  const container = usePortalContainer()
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  return (
    <DialogPrimitive.Root open={index !== undefined} onOpenChange={(open) => !open && props.onIndexChange(undefined)}>
      <DialogPrimitive.Portal container={container}>
        {/* The dark tokens are set here, so the menus and tooltips beside the dialog have them too. */}
        <div ref={setRoot} data-slot="lightbox-root" className="contents text-fg">
          {/* The page behind does not scroll: the scroll lock is the overlay's. */}
          <DialogPrimitive.Overlay data-slot="lightbox-overlay" className="fixed inset-0 z-50" />
          {index !== undefined && <Viewer {...props} index={index} portal={root} words={mergeLabels(defaultLabels, labels)} />}
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
