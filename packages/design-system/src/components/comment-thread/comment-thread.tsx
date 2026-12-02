import { MoreHorizontal } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, type RefObject, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { dayLabel, timeOfDay } from '../../lib/time-labels.js'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '../alert-dialog/alert-dialog.js'
import { Avatar, AvatarFallback, AvatarImage } from '../avatar/avatar.js'
import { Button } from '../button/button.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../dropdown-menu/dropdown-menu.js'
import { EmptyState } from '../empty-state/empty-state.js'
import { Textarea } from '../input/input.js'
import { Skeleton } from '../skeleton/skeleton.js'

export interface CommentAuthor {
  name: string
  avatarSrc?: string
}

export interface Comment {
  id: string
  author: CommentAuthor
  at: Date
  /** Plain text; line breaks are kept. */
  body: string
  /** Written by the person viewing: shown as "You", with Edit and Delete. */
  mine?: boolean
  edited?: boolean
  /** Deleted, but kept because it has replies: shown as "Comment deleted". */
  deleted?: boolean
  /** Set while the server has not confirmed the comment, or after it failed. */
  status?: 'sending' | 'failed'
  /** One level only; replies carry no replies. */
  replies?: Comment[]
}

export interface CommentThreadProps extends Omit<ComponentProps<'div'>, 'children'> {
  comments: Comment[]
  /** A new comment, or a reply when `parentId` is set; add it with `status: 'sending'` until the server confirms. */
  onSend: (body: string, parentId?: string) => void
  onEdit?: (id: string, body: string) => void
  /** Remove the comment, or mark it `deleted` when it has replies. */
  onDelete?: (id: string) => void
  /** Send a failed comment again. */
  onRetry?: (id: string) => void
  loading?: boolean
  error?: boolean
  onReload?: () => void
  /** Loads the previous page above; the button shows while it is set. */
  onShowEarlier?: () => void
  showingEarlier?: boolean
  /** BCP 47 tag for times. Defaults to the runtime locale. */
  locale?: string
  /** The moment "Today" is measured from. Defaults to the current time. */
  now?: Date
}

const repliesShown = 2
const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

interface ComposerProps {
  label: string
  submitLabel: string
  onSubmit: (body: string) => void
  onCancel?: (typed: boolean) => void
  autoFocus?: boolean
  inputRef?: RefObject<HTMLTextAreaElement | null>
  initial?: string
  cancelLabel?: string
}

function Composer({ label, submitLabel, onSubmit, onCancel, autoFocus, inputRef, initial = '', cancelLabel = 'Cancel' }: ComposerProps) {
  const [text, setText] = useState(initial)
  const ownRef = useRef<HTMLTextAreaElement>(null)
  const ref = inputRef ?? ownRef
  const ready = text.trim() !== ''

  function submit() {
    if (!ready) return
    onSubmit(text.trim())
    setText('')
    ref.current?.focus()
  }

  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      submit()
    } else if (event.key === 'Escape' && onCancel) {
      event.preventDefault()
      onCancel(text.trim() !== '')
    }
  }

  return (
    <div className="grid gap-2">
      <Textarea
        ref={ref}
        aria-label={label}
        placeholder={`${label}…`}
        autoFocus={autoFocus}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={keyDown}
        className="field-sizing-content max-h-60 min-h-18"
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="mr-auto text-caption text-fg-muted">{isMac() ? '⌘' : 'Ctrl'} Enter to send</span>
        {onCancel && <Button variant="outline" size="sm" onClick={() => onCancel(text.trim() !== '')}>{cancelLabel}</Button>}
        <Button size="sm" disabled={!ready} onClick={submit}>{submitLabel}</Button>
      </div>
    </div>
  )
}

/**
 * A conversation about one record: comments oldest first, one level of replies, and a composer at the bottom.
 * It lays out by its own width (an `@container`).
 *
 * Rules:
 * - Use it for people talking about one record (a ticket, a customer, an order). For what happened to the record, use a Timeline; the two can sit side by side.
 * - Oldest first, the composer at the bottom; pass the latest page and `onShowEarlier` for older ones.
 * - One level of replies, two shown, then "Show n more replies".
 * - Times are absolute, like Timeline ("Today 14:05"); never "2 min ago".
 * - Plain text with line breaks; no mentions yet.
 * - Only my comments get Edit and Delete. An edit marks the comment "(edited)"; a deleted comment with replies stays as "Comment deleted", without one it is removed.
 * - Show a sent comment at once with `status: 'sending'`; on failure set `status: 'failed'`, which offers Retry and Delete. Never drop what people typed.
 * - ⌘/Ctrl + Enter sends, Enter adds a line. Loading, error and empty are built in; do not wrap it in another EmptyState.
 */
export function CommentThread({
  comments,
  onSend,
  onEdit,
  onDelete,
  onRetry,
  loading,
  error,
  onReload,
  onShowEarlier,
  showingEarlier,
  locale,
  now = new Date(),
  className,
  'aria-label': label,
  ...props
}: CommentThreadProps) {
  const [replyingTo, setReplyingTo] = useState<string>()
  const [discarding, setDiscarding] = useState(false)
  const [editingId, setEditingId] = useState<string>()
  const [deletingId, setDeletingId] = useState<string>()
  const [expanded, setExpanded] = useState<string[]>([])
  const rootRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const replyRef = useRef<HTMLTextAreaElement>(null)
  const menuChosen = useRef(false)
  const time = timeOfDay(locale)

  const focusIn = (selector: string) => rootRef.current?.querySelector<HTMLElement>(selector)?.focus()

  function closeReply() {
    const id = replyingTo
    setReplyingTo(undefined)
    setDiscarding(false)
    focusIn(`[data-reply-to="${id}"]`)
  }

  if (loading) {
    return (
      <div data-slot="comment-thread" className={cn('grid gap-4', className)} {...props}>
        <span role="status" className="sr-only">Loading comments</span>
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex gap-2">
            <Skeleton className="size-7 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-1.5"><Skeleton className="w-1/3" /><Skeleton className="w-3/4" /></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div data-slot="comment-thread" role="status" className={cn('flex flex-wrap items-center gap-3 text-small text-fg-muted', className)} {...props}>
        Could not load the comments.
        {onReload && <Button variant="outline" size="sm" onClick={onReload}>Retry</Button>}
      </div>
    )
  }

  function renderComment(comment: Comment, isReply: boolean) {
    const name = comment.mine ? 'You' : comment.author.name
    const settled = comment.status === undefined && !comment.deleted
    const replies = comment.replies ?? []
    const open = expanded.includes(comment.id)
    const shown = open ? replies : replies.slice(0, repliesShown)
    return (
      <li key={comment.id}>
        <article data-slot="comment" className="grid gap-1">
          <div className="flex min-h-7 items-center gap-2">
            {comment.deleted ? (
              <span className="text-small italic text-fg-muted">Comment deleted</span>
            ) : (
              <>
                <Avatar size="sm" aria-hidden="true">
                  {comment.author.avatarSrc && <AvatarImage src={comment.author.avatarSrc} alt="" />}
                  <AvatarFallback>{comment.author.name}</AvatarFallback>
                </Avatar>
                <span data-slot="comment-author" className="truncate text-body font-semibold">{name}</span>
                <span className="shrink-0 text-small text-fg-muted">
                  {comment.status === 'sending' ? 'Sending…' : comment.status === 'failed' ? <span className="text-danger">Not sent</span> : (
                    <time dateTime={comment.at.toISOString()}>{`${dayLabel(comment.at, now, locale)} ${time.format(comment.at)}`}</time>
                  )}
                  {comment.edited && <span> (edited)</span>}
                </span>
                {comment.mine && settled && (onEdit || onDelete) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" iconOnly aria-label="Actions for your comment" data-comment-menu={comment.id} className="ml-auto text-fg-muted">
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      onCloseAutoFocus={(event) => {
                        if (menuChosen.current) event.preventDefault()
                        menuChosen.current = false
                      }}
                    >
                      {onEdit && <DropdownMenuItem onSelect={() => { menuChosen.current = true; setEditingId(comment.id) }}>Edit</DropdownMenuItem>}
                      {onEdit && onDelete && <DropdownMenuSeparator />}
                      {onDelete && <DropdownMenuItem variant="danger" onSelect={() => { menuChosen.current = true; setDeletingId(comment.id) }}>Delete</DropdownMenuItem>}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </>
            )}
          </div>
          {!comment.deleted && (
            <div className="grid justify-items-start gap-1 pl-9 @max-[480px]:pl-0">
              {editingId === comment.id ? (
                <div className="w-full">
                  <Composer
                    label="Edit comment"
                    submitLabel="Save"
                    autoFocus
                    initial={comment.body}
                    onSubmit={(body) => {
                      onEdit?.(comment.id, body)
                      setEditingId(undefined)
                      focusIn(`[data-comment-menu="${comment.id}"]`)
                    }}
                    onCancel={() => {
                      setEditingId(undefined)
                      focusIn(`[data-comment-menu="${comment.id}"]`)
                    }}
                  />
                </div>
              ) : (
                <p className="whitespace-pre-line text-body wrap-anywhere">{comment.body}</p>
              )}
              {comment.status === 'failed' && (
                <div className="flex gap-2">
                  {onRetry && <Button variant="outline" size="sm" onClick={() => onRetry(comment.id)}>Retry</Button>}
                  {onDelete && <Button variant="ghost" size="sm" onClick={() => setDeletingId(comment.id)}>Delete</Button>}
                </div>
              )}
              {!isReply && settled && editingId !== comment.id && (
                <Button variant="link" data-reply-to={comment.id} onClick={() => setReplyingTo(comment.id)} className="text-small">Reply</Button>
              )}
            </div>
          )}
          {(shown.length > 0 || replyingTo === comment.id) && (
            <ol data-slot="comment-replies" className="mt-2 ml-9 grid list-none gap-4 p-0 @max-[480px]:ml-3">
              {shown.map((reply) => renderComment(reply, true))}
              {replies.length > shown.length && (
                <li>
                  <Button variant="link" onClick={() => setExpanded([...expanded, comment.id])} className="text-small">
                    {`Show ${replies.length - shown.length} more ${replies.length - shown.length === 1 ? 'reply' : 'replies'}`}
                  </Button>
                </li>
              )}
              {replyingTo === comment.id && (
                <li>
                  <Composer
                    label={`Reply to ${comment.author.name}`}
                    submitLabel="Send reply"
                    autoFocus
                    inputRef={replyRef}
                    onSubmit={(body) => {
                      onSend(body, comment.id)
                      closeReply()
                    }}
                    onCancel={(typed) => (typed ? setDiscarding(true) : closeReply())}
                  />
                </li>
              )}
            </ol>
          )}
        </article>
      </li>
    )
  }

  return (
    <div ref={rootRef} data-slot="comment-thread" className={cn('@container grid w-full gap-4', className)} {...props}>
      {onShowEarlier && comments.length > 0 && (
        <Button variant="outline" size="sm" className="justify-self-start" loading={showingEarlier} onClick={onShowEarlier}>Show earlier comments</Button>
      )}
      {comments.length === 0 ? (
        <EmptyState title="No comments yet" description="Start the discussion." />
      ) : (
        <ol aria-label={label} className="grid list-none gap-5 p-0">{comments.map((comment) => renderComment(comment, false))}</ol>
      )}
      <Composer label="Write a comment" submitLabel="Send" inputRef={composerRef} onSubmit={(body) => onSend(body)} />

      <AlertDialog open={discarding} onOpenChange={setDiscarding}>
        <AlertDialogContent onCloseAutoFocus={(event) => { event.preventDefault(); replyRef.current?.focus() }}>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard reply?</AlertDialogTitle>
            <AlertDialogDescription>What you typed will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep writing</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={closeReply}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deletingId !== undefined} onOpenChange={(next) => !next && setDeletingId(undefined)}>
        <AlertDialogContent onCloseAutoFocus={(event) => { event.preventDefault(); composerRef.current?.focus() }}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete comment?</AlertDialogTitle>
            <AlertDialogDescription>It is removed for everyone. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={() => deletingId && onDelete?.(deletingId)}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
