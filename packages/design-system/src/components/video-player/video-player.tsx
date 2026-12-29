import {
  Captions, CaptionsOff, List, Maximize, Minimize, Pause, Play, Repeat, RotateCcw, RotateCw, Settings, TriangleAlert, Volume2, VolumeX,
} from 'lucide-react'
import {
  type ComponentProps, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref, useEffect, useLayoutEffect, useRef, useState,
} from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { Button } from '../button/button.js'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '../dropdown-menu/dropdown-menu.js'
import { MediaThumbnail, type MediaThumbnailLabels, type MediaThumbnailProps } from '../media-thumbnail/media-thumbnail.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { Slider } from '../slider/slider.js'
import { Spinner } from '../spinner/spinner.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../tooltip/tooltip.js'
import { clock, MomentList, type VideoPlayerMarker } from './moment-list.js'

export type { VideoPlayerMarker }

export interface VideoPlayerSource {
  src: string
  /** The MIME type, so a browser can skip what it cannot play. */
  type?: string
}

export interface VideoPlayerCaptions {
  /** A WebVTT file. */
  src: string
  /** The language tag, such as "de". */
  lang: string
  /** The language's own name, such as "Deutsch". */
  label: string
}

export interface VideoPlayerLabels extends MediaThumbnailLabels {
  play?: string
  pause?: string
  replay?: string
  back?: string
  forward?: string
  mute?: string
  unmute?: string
  volume?: string
  position?: string
  captionsOn?: string
  captionsOff?: string
  settings?: string
  speed?: string
  normalSpeed?: string
  captions?: string
  noCaptions?: string
  smallWindow?: string
  inSmallWindow?: string
  bringBack?: string
  fullScreen?: string
  leaveFullScreen?: string
  moments?: string
  follow?: string
  loading?: string
  loadingMoments?: string
  momentsFailed?: string
  retry?: string
  connectionLost?: string
  cannotPlay?: string
  /** The length on the picture, such as "8 min 46 s". */
  length?: (seconds: number) => string
  /** A time as it is spoken, such as "8 minutes 46 seconds". */
  spokenTime?: (seconds: number) => string
}

export interface VideoPlayerProps {
  /** Names the player, such as "Setting up the reader". */
  title: string
  /** One file or adaptive stream, or the same video in several formats. Without it the product attaches its own library through `videoRef`. */
  src?: string | VideoPlayerSource[]
  poster?: string
  /** The box; the video is never cropped. */
  shape?: NonNullable<MediaThumbnailProps['shape']>
  captions?: VideoPlayerCaptions[]
  markers?: VideoPlayerMarker[]
  markersStatus?: 'loading' | 'failed'
  onRetryMarkers?: () => void
  status?: 'ready' | 'processing' | 'failed' | 'removed'
  /** Why the video cannot be played or the connection was lost, under the message. */
  errorReason?: ReactNode
  /** Set to false where trying again cannot help. */
  canRetry?: boolean
  /** The video has no sound track, so there is nothing to turn off. */
  noSound?: boolean
  /** Starts on mount. Only for a player that a press has just opened. */
  autoPlay?: boolean
  /** The `video` element, for a streaming library. */
  videoRef?: Ref<HTMLVideoElement>
  labels?: VideoPlayerLabels
  className?: string
}

const split = (seconds: number) => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, Math.floor(seconds) % 60] as const

function inUnits(seconds: number, units: (count: number, index: number) => string) {
  const parts = split(seconds)
  return parts.flatMap((count, i) => (count || (i === 2 && !parts[0] && !parts[1]) ? [units(count, i)] : [])).join(' ')
}

const defaultLabels = {
  play: 'Play',
  pause: 'Pause',
  replay: 'Play again',
  back: 'Back 10 seconds',
  forward: 'Forward 10 seconds',
  mute: 'Turn sound off',
  unmute: 'Turn sound on',
  volume: 'Volume',
  position: 'Position',
  captionsOn: 'Turn captions on',
  captionsOff: 'Turn captions off',
  settings: 'Settings',
  speed: 'Speed',
  normalSpeed: 'Normal',
  captions: 'Captions',
  noCaptions: 'Off',
  smallWindow: 'Small window',
  inSmallWindow: 'Playing in a small window',
  bringBack: 'Bring back',
  fullScreen: 'Full screen',
  leaveFullScreen: 'Leave full screen',
  moments: 'Moments',
  follow: 'Follow the video',
  loading: 'Loading',
  loadingMoments: 'Loading the moments',
  momentsFailed: 'The moments could not be loaded',
  retry: 'Try again',
  connectionLost: 'The connection was lost',
  cannotPlay: 'This video cannot be played',
  length: (seconds: number) => inUnits(seconds, (count, i) => `${count} ${['h', 'min', 's'][i]}`),
  spokenTime: (seconds: number) => inUnits(seconds, (count, i) => `${count} ${['hour', 'minute', 'second'][i]}${count === 1 ? '' : 's'}`),
}

const ratios = { '16/9': 16 / 9, '9/16': 9 / 16, '1/1': 1, '4/3': 4 / 3 }
const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2]
const initial = { paused: true, ended: false, shown: false, time: 0, duration: undefined as number | undefined, muted: false, volume: 1 }

function Control({ name, container, tip = true, ...props }: Omit<ComponentProps<'button'>, 'name'> & { name: string; container?: HTMLElement; tip?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" iconOnly aria-label={name} {...props} />
      </TooltipTrigger>
      {tip && <TooltipContent container={container}>{name}</TooltipContent>}
    </Tooltip>
  )
}

/**
 * One video to watch, stop, replay and jump through by named moments.
 *
 * Rules:
 * - For one video in a page or a Dialog (`size="xl"`). Not for live streams, playlists, advertisements, protected content, uploading or editing. A still picture that opens a video is a MediaThumbnail.
 * - The product gives the title, the sources, the poster, the markers (name, start, maybe end) and the captions with their language names. Captions, a transcript and a described version (WCAG 1.2.2, 1.2.3, 1.2.5) are the product's to make.
 * - The controls are the library's own and sit under the picture, always there. In full screen they are over it and go after 3 seconds while playing, until a key, a move or a tap; they stay while the menu or the moments are open.
 * - Every button stays at 320px, 10 seconds back and forward too; below 480px the times move to the ends of the seek bar and there is no volume bar.
 * - Seek bar: marks over the rail are not buttons; the list carries the names, and the bubble names the mark under the pointer. A press lands where it is pressed; dragging moves the video on release, and Escape gives the drag up.
 * - The moments are a list of the player's own buttons, beside the video from 900px (688px on a Lightbox's stage) and else below it, 5 and a half rows high. The playing row is the marker that started last and is not over. A marker plays from its start, also while paused or ended.
 * - The list scrolls along until the person scrolls it; "Follow the video" turns that on again. Nothing is read aloud as markers pass; only "Loading" and errors are.
 * - The video is shown whole, never cropped, at most 75% of the window high; `--video-max-height` on an ancestor gives another limit, such as 75% of a viewer's stage.
 * - Streams that the browser cannot play need the product's library, attached through `videoRef`.
 * - Two errors: "The connection was lost" when it fails after the video was ready, else "This video cannot be played", both with Try again. Add `errorReason`, set `canRetry={false}` where trying cannot help, or `status="removed"`.
 * - It never starts on page load. `autoPlay` only right after the press that opened it; when the browser refuses, the video waits for Play.
 * - Keys work while focus is in the player and its menu is closed: k (and Space on the seek bar) play or pause, m sound, c captions, f full screen, j and l 10 seconds, Ctrl (Option on a Mac) with ← → previous and next marker, ← → on the seek bar 5 seconds (1 under a minute), with Shift ten times that.
 * - Speed (0.5 to 2 times) and caption language are radio items in one menu and act at once.
 * - Captions are drawn by the browser in its own look. The CC button turns on the language chosen last, else the page's, else the first.
 * - Before Play only the length is fetched.
 * - A press on the picture plays or pauses and moves focus to the player; in full screen a tap only shows or hides the controls.
 * - On an iPhone the full screen button opens the browser's own player, without marks and list.
 * - Right-to-left: the seek bar, the times and the back, play and forward buttons stay left to right; the rest mirrors.
 * - In full screen a Moments button opens the list as a panel beside the picture.
 * - Left out on purpose: seek pictures, the downloaded part, frame steps, remembering or sharing a place, one player pausing another.
 * - In forced colors (Windows contrast themes) the playing row has a Highlight bar at its start, and the plates get an edge.
 * - Accessibility: a `group` named by `title`; every control is a button with a name and a tooltip; the seek bar is a `slider` whose value is spoken as a time; the moments are a list of buttons, one Tab stop, where ↑ ↓ Home End move and the playing one has `aria-current`; "Loading" and errors are `role="status"`; full screen keeps the hidden controls in the accessibility tree.
 */
export function VideoPlayer({
  title, src, poster, shape = '16/9', captions = [], markers, markersStatus, onRetryMarkers, status = 'ready', errorReason, canRetry = true,
  noSound, autoPlay, videoRef, labels, className,
}: VideoPlayerProps) {
  const words = mergeLabels(defaultLabels, labels)
  const sources = typeof src === 'string' ? [{ src }] : (src ?? [])
  const sourceKey = sources.map((source) => source.src).join()

  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  const [video, setVideo] = useState<HTMLVideoElement | null>(null)
  const ownVideo = useRef<HTMLVideoElement>(null)
  const mergedVideo = useMergedRef(ownVideo, videoRef)
  const playRef = useRef<HTMLButtonElement>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const boxRef = useRef<HTMLElement>(null)
  const momentsRef = useRef<HTMLUListElement>(null)
  const momentsButton = useRef<HTMLButtonElement>(null)
  const fullButton = useRef<HTMLButtonElement>(null)

  const [media, setMedia] = useState(initial)
  const [waiting, setWaiting] = useState(false)
  const [slow, setSlow] = useState(false)
  const [error, setError] = useState<'lost' | 'unplayable'>()
  const [rate, setRate] = useState(1)
  const [captionLang, setCaptionLang] = useState<string | null>(null)
  const [loadedTracks, setLoadedTracks] = useState(0)
  const [full, setFull] = useState(false)
  const [canFull, setCanFull] = useState(false)
  const [canSmall, setCanSmall] = useState(false)
  const [small, setSmall] = useState(false)
  const [canVolume, setCanVolume] = useState(false)
  const [panel, setPanel] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [barShown, setBarShown] = useState(true)
  const [drag, setDrag] = useState<number>()
  const [hover, setHover] = useState<{ at: number; near: number }>()
  const [focused, setFocused] = useState(false)
  const hadMetadata = useRef(false)
  // From Try again after a lost connection until the video is read again: a failure then is still the connection.
  const retryingLost = useRef(false)
  const lastLang = useRef<string>(undefined)
  const lastVolume = useRef(1)
  const lifted = useRef(new WeakSet<TextTrackCue>())
  const tap = useRef<{ touch: boolean; shown: boolean }>(null)
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Held in state so effects run again for a new element; a product's inline `videoRef` must not loop it.
  useLayoutEffect(() => {
    if (ownVideo.current !== video) setVideo(ownVideo.current)
  })

  const ready = status === 'ready'
  const view = !ready ? status : error === 'unplayable' ? 'unplayable' : 'ready'
  const [seen, setSeen] = useState(view)
  const focusNext = useRef<'play' | 'retry' | 'box'>(null)
  // Read before the parts that hold focus are replaced.
  if (seen !== view) {
    setSeen(view)
    // An open menu holds focus in its own layer, outside the player.
    const inside = menuOpen || (typeof document !== 'undefined' && Boolean(root?.contains(document.activeElement)))
    if (inside) focusNext.current = view === 'ready' ? 'play' : view === 'unplayable' && canRetry ? 'retry' : 'box'
    setMenuOpen(false)
    setFocused(false)
    setHover(undefined)
    setDrag(undefined)
    if (view !== 'ready' && view !== 'unplayable') {
      setMedia(initial)
      setError(undefined)
      setWaiting(false)
      setFull(false)
      setPanel(false)
    }
  }
  useLayoutEffect(() => {
    const next = focusNext.current
    if (!next) return
    focusNext.current = null
    const target = next === 'play' ? playRef.current : next === 'retry' ? retryRef.current : boxRef.current
    target?.focus()
  })
  useEffect(() => {
    if ((view === 'removed' || view === 'unplayable') && root && document.fullscreenElement === root) void document.exitFullscreen()
  }, [view, root])

  function sync() {
    const element = ownVideo.current
    if (!element) return
    const { paused, ended, currentTime, muted, volume } = element
    const duration = Number.isFinite(element.duration) && element.duration > 0 ? element.duration : undefined
    if (element.readyState > 0) {
      hadMetadata.current = true
      retryingLost.current = false
    }
    const lost = retryingLost.current
    setMedia((before) => ({ ...before, paused, ended, muted, volume, time: currentTime, duration: duration ?? (lost ? before.duration : undefined) }))
  }

  function fail() {
    const element = ownVideo.current
    const code = element?.error?.code
    setError((code === 2 && hadMetadata.current) || (code === 4 && retryingLost.current) ? 'lost' : 'unplayable')
    setWaiting(false)
    sync()
  }

  // A browser with no source to use gives no error code.
  function noSource() {
    setError(retryingLost.current ? 'lost' : 'unplayable')
  }

  function play() {
    ownVideo.current?.play()?.catch((reason: unknown) => {
      // A refusal to start by itself leaves the video as it was.
      if (reason instanceof DOMException && reason.name === 'NotSupportedError') noSource()
    })
  }

  function seek(to: number, show = true) {
    const element = ownVideo.current
    if (!element) return
    const time = Math.max(0, Math.min(to, media.duration ?? to))
    element.currentTime = time
    setMedia((before) => ({ ...before, time, ended: false, shown: before.shown || show }))
  }

  function retry() {
    const element = ownVideo.current
    if (!element) return
    const at = error === 'lost' ? element.currentTime : 0
    retryingLost.current = error === 'lost'
    if (!retryingLost.current) hadMetadata.current = false
    setError(undefined)
    element.load()
    element.currentTime = at
    element.playbackRate = rate
    play()
    focusNext.current = 'play'
  }

  function toggle() {
    const element = ownVideo.current
    if (!element) return
    if (error) retry()
    else if (element.paused || element.ended) play()
    else element.pause()
  }

  function toggleMute() {
    const element = ownVideo.current
    if (!element) return
    if (element.muted || element.volume === 0) {
      element.muted = false
      if (element.volume === 0) element.volume = lastVolume.current
    } else element.muted = true
    sync()
  }

  function setVolume(volume: number) {
    const element = ownVideo.current
    if (!element) return
    element.volume = volume
    element.muted = volume === 0
    sync()
  }

  function chooseCaptions(lang: string | null) {
    if (lang) lastLang.current = lang
    setCaptionLang(lang)
  }

  function toggleCaptions() {
    if (!captions.length) return
    const page = (root?.closest('[lang]')?.getAttribute('lang') ?? '').split('-')[0]
    const known = (lang: string | undefined) => captions.find((track) => track.lang === lang)
    const choice = known(lastLang.current) ?? captions.find((track) => track.lang.split('-')[0] === page) ?? captions[0]!
    chooseCaptions(captionLang ? null : choice.lang)
  }

  function toggleFull() {
    const element = ownVideo.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (full) void document.exitFullscreen()
    else if (root?.requestFullscreen && document.fullscreenEnabled !== false) void root.requestFullscreen()
    else {
      // An iPhone shows only the video itself, and only once it knows the video.
      try {
        element?.webkitEnterFullscreen?.()
      } catch {
        play()
      }
    }
  }

  const sorted = [...(markers ?? [])].sort((a, b) => a.start - b.start)
  const started = media.shown || !media.paused
  const over = (marker: VideoPlayerMarker) => marker.end ?? sorted.find((next) => next.start > marker.start)?.start ?? Infinity
  const current = started ? sorted.findLast((marker) => marker.start <= media.time && media.time < over(marker)) : undefined

  function choose(marker: VideoPlayerMarker) {
    seek(marker.start, started)
    play()
    if (panel) {
      setPanel(false)
      momentsButton.current?.focus()
    }
  }

  // Full screen hides the controls after 3 seconds without input, while the video plays and nothing is open.
  const mayHide = full && !media.paused && !menuOpen && !panel && !error
  function wake() {
    clearTimeout(idle.current)
    setBarShown(true)
    if (mayHide) idle.current = setTimeout(() => setBarShown(false), 3000)
  }
  useEffect(() => {
    wake()
    return () => clearTimeout(idle.current)
  }, [mayHide])

  useEffect(() => {
    if (!waiting) return setSlow(false)
    const timer = setTimeout(() => setSlow(true), 300)
    return () => clearTimeout(timer)
  }, [waiting])

  useEffect(() => {
    if (!root) return
    // The event is the whole page's: only the end of this player's own full screen concerns it.
    let was = false
    const change = () => {
      const on = document.fullscreenElement === root
      if (!on && !was) return
      was = on
      setFull(on)
      if (on) return
      setPanel(false)
      // The Moments button is only there in full screen.
      const focused = document.activeElement
      if (focused === momentsButton.current || focused === document.body) (fullButton.current ?? root).focus()
    }
    document.addEventListener('fullscreenchange', change)
    return () => document.removeEventListener('fullscreenchange', change)
  }, [root])

  // The browser leaves full screen on Escape by itself; a Dialog around the player must not close with the same press.
  useEffect(() => {
    if (!full || menuOpen) return
    const escape = (event: globalThis.KeyboardEvent) => {
      // The document can have left full screen before its event arrives, and that Escape is then the Dialog's.
      if (event.key !== 'Escape' || document.fullscreenElement !== root) return
      event.preventDefault()
      event.stopPropagation()
      void document.exitFullscreen()
    }
    window.addEventListener('keydown', escape, true)
    return () => window.removeEventListener('keydown', escape, true)
  }, [full, menuOpen, root])

  useEffect(() => {
    if (!video) return
    sync()
    if (video.error) fail()
    // A source can fail before React listens (a lazy or server-rendered page); the browser then only says it has none.
    // Read a task later, since it says the same for a moment while it picks a source.
    const missed = setTimeout(() => {
      if (video.networkState === 3 && video.querySelector('source')) setError('unplayable')
    })
    setCanFull(Boolean((root?.requestFullscreen && document.fullscreenEnabled !== false) || 'webkitEnterFullscreen' in video))
    setCanSmall(Boolean(document.pictureInPictureEnabled && video.requestPictureInPicture))
    const volume = video.volume
    video.volume = volume === 0.5 ? 0.4 : 0.5
    // An iPhone lets no page set the volume.
    setCanVolume(video.volume !== volume)
    video.volume = volume
    const enter = () => setSmall(true)
    const leave = () => setSmall(false)
    video.addEventListener('enterpictureinpicture', enter)
    video.addEventListener('leavepictureinpicture', leave)
    return () => {
      clearTimeout(missed)
      video.removeEventListener('enterpictureinpicture', enter)
      video.removeEventListener('leavepictureinpicture', leave)
      setSmall(false)
      if (document.pictureInPictureElement === video) void document.exitPictureInPicture()
    }
  }, [video, root])

  const startOnMount = useRef(Boolean(autoPlay) && ready)
  useEffect(() => {
    if (!video) return
    if (startOnMount.current) play()
    startOnMount.current = false
  }, [video])

  const loadedSource = useRef(sourceKey)
  useEffect(() => {
    if (loadedSource.current === sourceKey) return
    loadedSource.current = sourceKey
    const element = ownVideo.current
    if (!element) return
    hadMetadata.current = false
    retryingLost.current = false
    setMedia(initial)
    setWaiting(false)
    element.load()
    element.playbackRate = rate
    if (!error) return
    // Try again, or the message where there is none, goes away with the error; focus elsewhere stays.
    if ([retryRef, boxRef].some((held) => held.current?.contains(document.activeElement))) focusNext.current = 'play'
    setError(undefined)
    play()
  }, [sourceKey])

  useEffect(() => {
    captions.forEach((track, i) => {
      const text = video?.textTracks?.[i]
      if (!text) return
      text.mode = track.lang === captionLang ? 'showing' : 'disabled'
      // The full screen controls lie over the picture, so captions move above them while they show.
      for (const cue of Array.from(text.cues ?? []) as VTTCue[]) {
        // A share of the height, since Chromium drops a caption placed by a negative line number in full screen.
        if (full && barShown && cue.line === 'auto') {
          lifted.current.add(cue)
          cue.snapToLines = false
          cue.line = 65
        } else if (!(full && barShown) && lifted.current.has(cue)) {
          lifted.current.delete(cue)
          cue.snapToLines = true
          cue.line = 'auto'
        }
      }
    })
  }, [video, captionLang, loadedTracks, full, barShown])

  useEffect(() => {
    if (panel) momentsRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
  }, [panel])

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    wake()
    // The menu is in a portal, whose keys still pass here; a letter there finds an item.
    if (view !== 'ready' || menuOpen || event.defaultPrevented) return
    const mac = /Mac|iPhone|iPad/.test(navigator.platform)
    if ((mac ? event.altKey : event.ctrlKey) && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const to = event.key === 'ArrowRight' ? sorted.find((marker) => marker.start > media.time + 0.5) : sorted.findLast((marker) => marker.start < media.time - 1)
      event.preventDefault()
      if (to) choose(to)
      return
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target as Element
    const onBar = target === root || target.closest('[data-slot=slider]')?.getAttribute('data-seek') === ''
    const action: (() => void) | undefined = {
      k: toggle,
      m: noSound ? undefined : toggleMute,
      c: toggleCaptions,
      f: canFull ? toggleFull : undefined,
      j: () => seek((ownVideo.current?.currentTime ?? 0) - 10),
      l: () => seek((ownVideo.current?.currentTime ?? 0) + 10),
      ' ': onBar ? toggle : undefined,
    }[event.key.toLowerCase()]
    if (!action) return
    event.preventDefault()
    action()
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    if (!media.duration) return
    const box = event.currentTarget.getBoundingClientRect()
    const share = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
    // A tick is hit within 4px.
    setHover({ at: share * media.duration, near: (4 / box.width) * media.duration })
  }

  // On a Lightbox's stage its menu and tooltips stay under the viewer's root, which is dark in both modes.
  const container = (full ? root : root?.closest<HTMLElement>('[data-slot=lightbox-root]')) ?? undefined
  const list = sorted.length > 0 || Boolean(markersStatus)
  const box = { '--video-ratio': ratios[shape], maxWidth: 'calc(var(--video-max-height, 75dvh) * var(--video-ratio))' }

  if (!ready) {
    return (
      <div ref={setRoot} data-slot="video-player" className={cn('w-full min-w-0', className)}>
        <div className="mx-auto" style={box}>
          <MediaThumbnail ref={boxRef} status={status} shape={shape} label={title} labels={labels} className="max-w-none" />
        </div>
      </div>
    )
  }

  const time = drag ?? media.time
  const total = media.duration ? clock(media.duration) : '–'
  const replay = media.ended && !error
  const playing = !media.paused && !error && !media.ended
  const unplayable = error === 'unplayable'
  const loading = slow && !error
  const tip = barShown
  // Rounded as a press is, so the bubble says where it lands.
  const at = drag ?? (hover ? Math.round(hover.at) : focused ? media.time : undefined)
  const tick = hover ? sorted.find((marker) => marker.end === undefined && Math.abs(marker.start - hover.at) <= hover.near) : undefined
  const pointed = at === undefined ? undefined : (tick ?? sorted.findLast((marker) => marker.end !== undefined && marker.start <= at && at < marker.end) ?? (hover || drag !== undefined ? undefined : current))
  const share = at === undefined || !media.duration ? 0 : (at / media.duration) * 100

  const moments = (
    <>
      {markersStatus === 'loading' ? (
        <div className="grid gap-2 p-3">
          <span role="status" className="sr-only">{words.loadingMoments}</span>
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
        </div>
      ) : markersStatus === 'failed' ? (
        <div className="grid justify-items-start gap-2 p-3">
          <p role="status" className="text-body text-fg">{words.momentsFailed}</p>
          {onRetryMarkers && <Button variant="outline" size="sm" onClick={onRetryMarkers}>{words.retry}</Button>}
        </div>
      ) : (
        <MomentList ref={momentsRef} markers={sorted} current={current} onChoose={unplayable ? undefined : choose} label={words.moments} followLabel={words.follow} />
      )}
    </>
  )

  return (
    <TooltipProvider>
      <div
        ref={setRoot}
        role="group"
        aria-label={title}
        tabIndex={-1}
        data-slot="video-player"
        data-full={full ? '' : undefined}
        onKeyDownCapture={keys}
        onPointerMove={wake}
        onPointerDown={wake}
        className={cn('@container relative w-full min-w-0 rounded-md [contain-intrinsic-inline-size:40rem]', focusRing, full && 'rounded-none', className)}
      >
        <div
          className={cn(
            'grid grid-cols-[minmax(0,1fr)]',
            // In full screen the picture takes both rows, under the bar and the panel.
            full ? 'absolute inset-0 grid-rows-[minmax(0,1fr)_auto]' : 'content-start gap-x-4 gap-y-2',
            !full && list && '@min-[900px]:grid-cols-[minmax(0,1fr)_17.5rem] @min-[688px]:in-data-[slot=lightbox-video]:grid-cols-[minmax(0,1fr)_17.5rem]',
          )}
        >
          <div
            data-slot="video-player-stage"
            onPointerDown={(event) => {
              tap.current = { touch: event.pointerType === 'touch', shown: barShown }
            }}
            onClick={(event) => {
              if (error || small || (event.target as Element).closest('button')) return
              if (full && tap.current?.touch) {
                if (tap.current.shown && mayHide) {
                  clearTimeout(idle.current)
                  setBarShown(false)
                }
                return
              }
              toggle()
              root?.focus()
            }}
            className={cn('min-w-0 overflow-hidden', full ? 'relative col-start-1 row-span-2 row-start-1 min-h-0' : 'relative self-start rounded-md bg-surface-3')}
          >
            <div className={cn('relative mx-auto', full ? 'size-full' : 'aspect-(--video-ratio)')} style={full ? undefined : box}>
              <video
                ref={mergedVideo}
                preload="metadata"
                playsInline
                // Behind the poster until it has moved, or its edges show around the poster's round corners.
                className={cn('absolute inset-0 size-full object-contain', !media.shown && !error && 'invisible')}
                onLoadedMetadata={sync}
                onDurationChange={sync}
                onTimeUpdate={sync}
                onVolumeChange={sync}
                onEmptied={sync}
                onEnded={sync}
                onRateChange={() => setRate(ownVideo.current?.playbackRate ?? 1)}
                onPlay={() => {
                  setWaiting((ownVideo.current?.readyState ?? 0) < 3)
                  sync()
                }}
                onPause={() => {
                  setWaiting(false)
                  sync()
                }}
                onPlaying={() => {
                  setWaiting(false)
                  setMedia((before) => ({ ...before, shown: true }))
                  sync()
                }}
                onWaiting={() => setWaiting(true)}
                onSeeking={() => {
                  if ((ownVideo.current?.readyState ?? 0) < 3) setWaiting(true)
                  sync()
                }}
                onSeeked={() => {
                  if ((ownVideo.current?.readyState ?? 0) >= 3) setWaiting(false)
                }}
                onCanPlay={() => setWaiting(false)}
                // React passes a source's error up to here too; only the video's own counts.
                onError={(event) => {
                  if (event.target === event.currentTarget) fail()
                }}
              >
                {sources.map((source, i) => (
                  // A browser that can use no source reports it on the last one only.
                  <source key={source.src} src={source.src} type={source.type} onError={i === sources.length - 1 ? noSource : undefined} />
                ))}
                {captions.map((track) => (
                  <track key={track.lang} kind="captions" src={track.src} srcLang={track.lang} label={track.label} onLoad={() => setLoadedTracks((count) => count + 1)} />
                ))}
              </video>
              {!media.shown && !error && (
                <div data-slot="video-player-poster" className={cn('absolute inset-0', full && 'flex flex-col justify-center', loading && '**:data-[slot=media-thumbnail-plate]:invisible')}>
                  <div className="mx-auto w-full" style={full ? { maxWidth: `calc(100dvh * ${ratios[shape]})` } : undefined}>
                    <MediaThumbnail src={poster} shape={shape} play text={media.duration ? words.length(media.duration) : undefined} className="max-w-none" />
                  </div>
                </div>
              )}
              <div
                data-slot="video-player-overlay"
                // Where focus goes when there is nothing to try.
                {...(error && !canRetry && { ref: boxRef as Ref<HTMLDivElement>, tabIndex: -1, role: 'group', 'aria-label': error === 'lost' ? words.connectionLost : words.cannotPlay })}
                className={cn(error || small ? 'absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-3 p-3 text-center text-fg' : cn('absolute start-0', full ? 'top-0' : 'bottom-0'))}
              >
                <div
                  role="status"
                  data-slot="video-player-status"
                  data-plate={loading || small ? '' : undefined}
                  className={cn(
                    error && 'grid justify-items-center gap-1 text-body',
                    !error && (small || loading) && 'flex items-center gap-1.5 bg-fg px-1.5 py-0.5 text-caption text-bg',
                    !error && (small ? 'rounded-sm' : full ? 'rounded-ee-sm' : 'rounded-se-sm'),
                  )}
                >
                  {error ? (
                    <>
                      <TriangleAlert aria-hidden="true" className="size-5 text-danger" />
                      <span>{error === 'lost' ? words.connectionLost : words.cannotPlay}</span>
                      {errorReason && <span className="text-small text-fg-muted">{errorReason}</span>}
                    </>
                  ) : small ? (
                    words.inSmallWindow
                  ) : loading ? (
                    <>
                      <Spinner delay={0} className="size-3" />
                      {words.loading}
                    </>
                  ) : null}
                </div>
                {error && canRetry && <Button ref={retryRef} variant="outline" size="sm" onClick={retry}>{words.retry}</Button>}
                {!error && small && <Button variant="outline" size="sm" onClick={() => void document.exitPictureInPicture()}>{words.bringBack}</Button>}
              </div>
            </div>
          </div>

          {!unplayable && (
            <div
              data-slot="video-player-bar"
              className={cn(
                '@container/bar min-w-0',
                // At 320px the eight buttons fit only without most of the side padding.
                full && 'relative col-start-1 row-start-2 bg-surface p-2 text-fg transition-opacity @max-[22rem]:px-0.5',
                full && !barShown && 'pointer-events-none opacity-0',
              )}
            >
              <div dir="ltr" className="flex items-center gap-2 text-small text-fg tabular-nums max-[479px]:in-data-[slot=lightbox-video]:px-2">
                <span className="@min-[480px]/bar:hidden">{clock(time)}</span>
                <div className="relative min-w-0 flex-1" onPointerMove={point} onPointerLeave={() => setHover(undefined)}>
                  {/* Never unmounted, nor its text emptied: a node removed on blur makes a Dialog's focus trap take the next Tab. */}
                  <span
                    aria-hidden="true"
                    data-slot="video-player-bubble"
                    hidden={at === undefined || !media.duration}
                    className="pointer-events-none absolute bottom-full z-10 mb-1 w-max max-w-56 rounded-sm bg-fg px-2 py-1 text-caption text-bg"
                    style={{ insetInlineStart: `${share}%`, translate: `-${share}% 0` }}
                  >
                    {at === undefined ? ' ' : clock(at)}<span dir="auto">{` ${pointed?.title ?? ''}`}</span>
                  </span>
                  <Slider
                    dir="ltr"
                    data-seek=""
                    aria-label={words.position}
                    aria-valuetext={words.spokenTime(time)}
                    disabled={!media.duration}
                    max={media.duration ?? 1}
                    step={1}
                    keyStep={(media.duration ?? 0) < 60 ? 1 : 5}
                    cancelOnEscape
                    marks={media.duration ? sorted.map((marker) => ({ value: marker.start, end: marker.end, current: marker === current })) : []}
                    value={[Math.min(time, media.duration ?? 0)]}
                    onValueChange={([next]) => setDrag(next)}
                    onValueCommit={([next]) => {
                      seek(next!)
                      setDrag(undefined)
                    }}
                    onPointerUp={(event) => {
                      setDrag(undefined)
                      if (event.pointerType === 'touch') setHover(undefined)
                    }}
                    onLostPointerCapture={() => setDrag(undefined)}
                    onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
                    // A key shows the bubble too, after a press had put focus there without it.
                    onKeyDown={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                  />
                </div>
                <span className="@min-[480px]/bar:hidden">{total}</span>
              </div>
              <div className="flex items-center gap-1">
                <span dir="ltr" className="flex shrink-0 items-center gap-1">
                  <Control name={words.back} container={container} tip={tip} onClick={() => seek((ownVideo.current?.currentTime ?? 0) - 10)}>
                    <RotateCcw aria-hidden="true" />
                  </Control>
                  <Control ref={playRef} name={replay ? words.replay : playing ? words.pause : words.play} container={container} tip={tip} onClick={toggle}>
                    {replay ? <Repeat aria-hidden="true" /> : playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                  </Control>
                  <Control name={words.forward} container={container} tip={tip} onClick={() => seek((ownVideo.current?.currentTime ?? 0) + 10)}>
                    <RotateCw aria-hidden="true" />
                  </Control>
                </span>
                {!noSound && (
                  <Control name={media.muted || media.volume === 0 ? words.unmute : words.mute} container={container} tip={tip} onClick={toggleMute}>
                    {media.muted || media.volume === 0 ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
                  </Control>
                )}
                {!noSound && canVolume && (
                  <div className="hidden w-20 shrink-0 @min-[480px]/bar:block">
                    <Slider aria-label={words.volume} max={1} step={0.01} keyStep={0.1} value={[media.muted ? 0 : media.volume]} onValueChange={([next]) => setVolume(next!)} onValueCommit={([next]) => { if (next) lastVolume.current = next }} />
                  </div>
                )}
                <span dir="ltr" className="ms-2 hidden text-small whitespace-nowrap text-fg tabular-nums @min-[480px]/bar:inline">
                  {clock(time)} / {total}
                </span>
                <span className="ms-auto flex shrink-0 items-center gap-1">
                  {captions.length > 0 && (
                    <Control name={captionLang ? words.captionsOff : words.captionsOn} container={container} tip={tip} onClick={toggleCaptions}>
                      {captionLang ? <Captions aria-hidden="true" /> : <CaptionsOff aria-hidden="true" />}
                    </Control>
                  )}
                  <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" iconOnly aria-label={words.settings}><Settings aria-hidden="true" /></Button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      {tip && !menuOpen && <TooltipContent container={container}>{words.settings}</TooltipContent>}
                    </Tooltip>
                    <DropdownMenuContent container={container} align="end">
                      <DropdownMenuLabel>{words.speed}</DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        aria-label={words.speed}
                        value={String(rate)}
                        onValueChange={(next) => {
                          const element = ownVideo.current
                          if (element) element.defaultPlaybackRate = element.playbackRate = Number(next)
                          setRate(Number(next))
                        }}
                      >
                        {speeds.map((speed) => (
                          <DropdownMenuRadioItem key={speed} value={String(speed)}>{speed === 1 ? words.normalSpeed : `${speed}×`}</DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                      {captions.length > 0 && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>{words.captions}</DropdownMenuLabel>
                          <DropdownMenuRadioGroup aria-label={words.captions} value={captionLang ?? ''} onValueChange={(next) => chooseCaptions(next || null)}>
                            <DropdownMenuRadioItem value="">{words.noCaptions}</DropdownMenuRadioItem>
                            {captions.map((track) => (
                              <DropdownMenuRadioItem key={track.lang} value={track.lang} lang={track.lang}>{track.label}</DropdownMenuRadioItem>
                            ))}
                          </DropdownMenuRadioGroup>
                        </>
                      )}
                      {canSmall && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onSelect={() => void ownVideo.current?.requestPictureInPicture().catch(() => {})}>{words.smallWindow}</DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  {full && list && (
                    <Control ref={momentsButton} name={words.moments} container={container} tip={tip} aria-expanded={panel} onClick={() => setPanel(!panel)}>
                      <List aria-hidden="true" />
                    </Control>
                  )}
                  {canFull && (
                    <Control ref={fullButton} name={full ? words.leaveFullScreen : words.fullScreen} container={container} tip={tip} onClick={toggleFull}>
                      {full ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
                    </Control>
                  )}
                </span>
              </div>
            </div>
          )}

          {list && (
            <div
              data-slot="video-player-panel"
              className={cn(
                full
                  ? panel ? 'relative col-start-1 row-start-1 flex min-h-0 w-70 max-w-full flex-col justify-self-end bg-surface p-2 text-fg' : 'hidden'
                  : 'relative min-h-0 min-w-0 @min-[900px]:col-start-2 @min-[900px]:row-start-1 @min-[688px]:in-data-[slot=lightbox-video]:col-start-2 @min-[688px]:in-data-[slot=lightbox-video]:row-start-1',
              )}
            >
              <div className={cn('flex min-h-0 flex-col', full ? 'flex-1' : '@min-[900px]:absolute @min-[900px]:inset-0 @min-[688px]:in-data-[slot=lightbox-video]:absolute @min-[688px]:in-data-[slot=lightbox-video]:inset-0')}>{moments}</div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
