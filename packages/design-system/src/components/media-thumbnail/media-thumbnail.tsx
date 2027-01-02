import { Ban, Clock, Film, Image, Play, TriangleAlert } from 'lucide-react'
import { Slot } from 'radix-ui'
import { type ComponentProps, type MouseEventHandler, type ReactNode, type Ref, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { useMergedRef } from '../../lib/merged-ref.js'
import { useLabels } from '../../lib/language.js'
import { Skeleton } from '../skeleton/skeleton.js'

export interface MediaThumbnailLabels {
  /** The words for media that is still being made. */
  processing?: string
  /** The words for media that could not be made. */
  failed?: string
  /** The words for media that was removed. */
  removed?: string
}

export interface MediaThumbnailProps {
  /** The still picture. Without one, or when it fails to load, an icon stands in. */
  src?: string
  /** The box; the picture is cropped from its centre to fill it. */
  shape?: '16/9' | '9/16' | '1/1' | '4/3'
  /** Shows the play mark: the media is a video. */
  play?: boolean
  /** Short finished text on the picture, such as "8 min 46 s". Shown only where it fits on one line. */
  text?: string
  /** Under the picture, inside the target; takes up to two lines, then is cut. */
  title?: ReactNode
  /** Media that is not `ready` is no target. */
  status?: 'ready' | 'processing' | 'failed' | 'removed'
  /** The accessible name of the target (or of a lone picture): the purpose, title and spoken length. */
  label?: string
  /** Makes it a link. */
  href?: string
  /** Makes it a link through the child element, for example a router's `<Link to="…" />`. */
  asChild?: boolean
  /** The link element, with `asChild`. */
  children?: ReactNode
  /** Makes it a button. */
  onClick?: MouseEventHandler<HTMLElement>
  /** The element that takes focus: the target, or else the box. */
  ref?: Ref<HTMLElement>
  labels?: MediaThumbnailLabels
  className?: string
}

const defaultLabels = { processing: 'Still being made', failed: 'Could not be made', removed: 'No longer available' }

const icons = { processing: Clock, failed: TriangleAlert, removed: Ban }

const widths = { '16/9': 'max-w-[760px]', '9/16': 'max-w-60', '1/1': 'max-w-[430px]', '4/3': 'max-w-[570px]' }

const ratios = { '16/9': 'aspect-video', '9/16': 'aspect-[9/16]', '1/1': 'aspect-square', '4/3': 'aspect-[4/3]' }

/**
 * A still picture of a video or an image, that opens it.
 *
 * Rules:
 * - Use it for the picture of a video or image: in a grid with a title, or as the `leading` of a ListItem. It is not a player (that is VideoPlayer), a media card or a grid: List and plain layout do those, and Lightbox is what a grid of pictures opens into.
 * - The play mark and the short text share one solid plate at the bottom start. Under 120px wide, or where the text does not fit on one line, only the mark shows, so also say the length in the meta text. Text is never cut.
 * - The product gives the length as finished text ("8 min 46 s").
 * - Use one shape for a whole group: 16/9 for wide media, 1/1 when tall and wide mix, 9/16 only in a grid of tall media, and a List is 16/9 or 1/1. The picture is cropped from the centre.
 * - Alone in a wide space it keeps its shape and stops at about 430px high. Give it a width: inside a shrink-to-fit parent (a centred grid cell) it is 240px wide.
 * - While the picture loads the box already works; it pulses after 300ms. A failed and a missing picture look the same and the media still opens; there is no Retry for a picture. A new `src` is tried again; for the same address, give a new `key`.
 * - Media that is being made, failed to be made or removed is not a target: an icon, and words from 120px (below that, say them in the meta text). A removed one never shows the old picture.
 * - Failed to be made: give the reason in the meta text and put a Retry Button beside it (in a List, in the row's ⋯ menu), only when it can be retried. After Retry, call `focus()` on the thumbnail's `ref`.
 * - Picture and title are one target. Meta text and other actions go outside; a Card around it is only a frame, with the thumbnail within its padding.
 * - Hover and press show a 2px primary edge and plate, with no zoom or movement.
 * - A long title takes two lines, then is cut.
 * - The status words are English; replace them with `labels`.
 * - A change of status is silent; use a Toast when the person should hear of it.
 * - Loading items are Skeletons of the same shape with one "Loading" status; a failed request is a status text with Retry; none is an EmptyState.
 * - In forced colors (Windows contrast themes) the box keeps its border and the plate gets an edge.
 * - Accessibility: The target is one link or button named by `label`: its purpose, the title word for word and the spoken length ("Play video: Setting up the reader, 8 minutes 46 seconds"). The picture is silent; a lone picture with no title is described in `label`. Media that cannot be opened is no Tab stop; its box is a group named by the title and the status words, and keeps focus when the status changes under it.
 */
export function MediaThumbnail({
  src,
  shape = '16/9',
  play,
  text,
  title,
  status = 'ready',
  label,
  href,
  asChild,
  children,
  onClick,
  ref,
  labels,
  className,
  ...trigger
}: MediaThumbnailProps) {
  labels = useLabels('MediaThumbnail', labels)
  const ready = status === 'ready'
  const link = Boolean(href) || Boolean(asChild)
  const opens = ready && (link || Boolean(onClick))
  const [result, setResult] = useState<{ src: string; ok: boolean }>()
  const picture = !src ? false : result?.src === src ? result.ok : undefined

  const rootRef = useRef<HTMLDivElement>(null)
  const focusRef = useRef<HTMLElement>(null)
  const setFocus = useMergedRef(focusRef, ref)
  const refocus = useRef(false)
  const [opened, setOpened] = useState(opens)
  // The target and the box are different elements, so focus moves over when one replaces the other.
  if (opened !== opens) {
    refocus.current = typeof document !== 'undefined' && Boolean(rootRef.current?.contains(document.activeElement))
    setOpened(opens)
  }
  useLayoutEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    focusRef.current?.focus()
  })

  const boxRef = useRef<HTMLSpanElement>(null)
  const plateRef = useRef<HTMLSpanElement>(null)
  // CSS cannot drop text that does not fit beside the mark and still shrink the plate, so it is measured.
  useEffect(() => {
    const box = boxRef.current
    const plate = plateRef.current
    if (!box || !plate) return
    const fit = () => {
      plate.removeAttribute('data-long')
      plate.toggleAttribute('data-long', plate.scrollWidth > box.clientWidth)
    }
    fit()
    void document.fonts?.ready.then(fit)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => observer.disconnect()
  }, [text, play, ready, opens, link, asChild])

  const words = ready ? undefined : (labels?.[status] ?? defaultLabels[status])
  const StatusIcon = ready ? undefined : icons[status]
  const PlaceholderIcon = play ? Film : Image
  const named = !opens && (ready ? Boolean(label) && title === undefined : title !== undefined || Boolean(label))
  const groupName = typeof title === 'string' ? title : label

  const box = (
    <span
      ref={boxRef}
      data-slot="media-thumbnail-box"
      className={cn(
        'relative block w-full overflow-hidden rounded-md border border-border bg-surface-3 @max-[120px]:rounded-sm',
        ratios[shape],
        opens && 'group-hover/media:border-primary group-active/media:border-primary-press',
      )}
    >
      {ready && picture === undefined && <Skeleton className="absolute inset-0 h-full rounded-none [animation-delay:300ms]" />}
      {ready && picture !== false && (
        <img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          // A picture can finish before React listens, on a server-rendered page or from the cache.
          ref={(node) => {
            // The ref reattaches on every render, so it sets only what is not known yet.
            if (picture === undefined && node?.complete) setResult({ src: src!, ok: node.naturalWidth > 0 })
          }}
          onLoad={() => setResult({ src: src!, ok: true })}
          onError={() => setResult({ src: src!, ok: false })}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {ready && picture === false && (
        <span data-slot="media-thumbnail-placeholder" aria-hidden="true" className={cn('absolute inset-0 grid place-items-center text-fg-muted', play && '@max-[120px]:hidden')}>
          <PlaceholderIcon className="size-5" />
        </span>
      )}
      {StatusIcon && (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center text-caption text-fg">
          <span aria-hidden="true" className={status === 'failed' ? 'text-danger' : 'text-fg-muted'}>
            <StatusIcon className="size-5" />
          </span>
          <span className="line-clamp-2 wrap-break-word @max-[120px]:hidden">{words}</span>
        </span>
      )}
      {opens && (
        <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] border-primary group-hover/media:border group-active/media:border group-active/media:border-primary-press" />
      )}
      {ready && (play || text) && (
        <span
          ref={plateRef}
          data-slot="media-thumbnail-plate"
          aria-hidden="true"
          className={cn(
            'group/plate absolute bottom-0 start-0 flex w-max items-center gap-1 rounded-se-sm bg-fg px-1.5 py-0.5 text-caption whitespace-nowrap text-bg @max-[120px]:px-1',
            opens && 'group-hover/media:bg-primary group-hover/media:text-primary-fg group-active/media:bg-primary-press group-active/media:text-primary-fg',
            !play && '@max-[120px]:hidden data-long:hidden',
          )}
        >
          {play && <Play className="my-0.5 size-3 fill-current" />}
          {text && <span dir="auto" className="@max-[120px]:hidden group-data-long/plate:hidden">{text}</span>}
        </span>
      )}
    </span>
  )

  const heading = title !== undefined && (
    <span data-slot="media-thumbnail-title" className={cn('line-clamp-2 text-body font-medium wrap-break-word text-fg', opens && 'underline-offset-4 group-hover/media:underline')}>
      {title}
    </span>
  )

  const target = {
    // What a wrapping trigger adds through `asChild`, such as `aria-expanded`.
    ...trigger,
    'data-slot': 'media-thumbnail-target',
    'aria-label': label,
    ...(onClick && { onClick }),
    className: cn('group/media grid w-full cursor-pointer content-start gap-1.5 rounded-md text-start text-fg no-underline @max-[120px]:rounded-sm', focusRing),
  }

  return (
    <div
      ref={rootRef}
      data-slot="media-thumbnail"
      className={cn('@container grid w-full min-w-0 content-start gap-1.5 [contain-intrinsic-inline-size:15rem] in-data-[slot=list-leading]:w-16', widths[shape], className)}
    >
      {!opens ? (
        <>
          <div
            ref={setFocus as Ref<HTMLDivElement>}
            tabIndex={named ? -1 : undefined}
            role={named ? (ready ? 'img' : 'group') : undefined}
            aria-label={named ? (ready ? label : [groupName, words].filter(Boolean).join(', ')) : undefined}
            className={cn('rounded-md @max-[120px]:rounded-sm', focusRing)}
          >
            {box}
          </div>
          {heading}
        </>
      ) : asChild ? (
        <Slot.Root ref={setFocus} {...target}>
          <Slot.Slottable>{children}</Slot.Slottable>
          {box}
          {heading}
        </Slot.Root>
      ) : href ? (
        <a ref={setFocus as Ref<HTMLAnchorElement>} href={href} {...target}>
          {box}
          {heading}
        </a>
      ) : (
        <button ref={setFocus as Ref<HTMLButtonElement>} type="button" {...target}>
          {box}
          {heading}
        </button>
      )}
    </div>
  )
}
