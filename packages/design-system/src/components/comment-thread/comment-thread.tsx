import { MoreHorizontal } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, type RefObject, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { mergeLabels } from '../../lib/merge-labels.js'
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
import { useMergedRef } from '../../lib/merged-ref.js'
import { useLabels, useLocale } from '../../lib/language.js'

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

export interface CommentThreadLabels {
  you?: string
  sending?: string
  notSent?: string
  /** Shown after the time of an edited comment; holds its parentheses. */
  edited?: string
  deleted?: string
  edit?: string
  delete?: string
  save?: string
  send?: string
  reply?: string
  sendReply?: string
  cancel?: string
  retry?: string
  commentActions?: string
  editComment?: string
  writeComment?: string
  replyTo?: (name: string) => string
  showMoreReplies?: (count: number) => string
  /** The name of the Ctrl key, passed to `sendHint` off a Mac. */
  ctrl?: string
  sendHint?: (shortcut: string) => string
  loading?: string
  error?: string
  emptyTitle?: string
  emptyDescription?: string
  showEarlier?: string
  discardTitle?: string
  discardBody?: string
  keepWriting?: string
  discard?: string
  deleteTitle?: string
  deleteBody?: string
}

const defaultLabels = {
  you: 'You',
  sending: 'Sending…',
  notSent: 'Not sent',
  edited: '(edited)',
  deleted: 'Comment deleted',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save',
  send: 'Send',
  reply: 'Reply',
  sendReply: 'Send reply',
  cancel: 'Cancel',
  retry: 'Retry',
  commentActions: 'Actions for your comment',
  editComment: 'Edit comment',
  writeComment: 'Write a comment',
  replyTo: (name: string) => `Reply to ${name}`,
  showMoreReplies: (count: number) => `Show ${count} more ${count === 1 ? 'reply' : 'replies'}`,
  ctrl: 'Ctrl',
  sendHint: (shortcut: string) => `${shortcut} Enter to send`,
  loading: 'Loading comments',
  error: 'Could not load the comments.',
  emptyTitle: 'No comments yet',
  emptyDescription: 'Start the discussion.',
  showEarlier: 'Show earlier comments',
  discardTitle: 'Discard reply?',
  discardBody: 'What you typed will be lost.',
  keepWriting: 'Keep writing',
  discard: 'Discard',
  deleteTitle: 'Delete comment?',
  deleteBody: 'It is removed for everyone. This cannot be undone.',
} satisfies Required<CommentThreadLabels>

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
  labels?: CommentThreadLabels
}

const repliesShown = 2
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform)
const subscribeNever = () => () => {}

interface ComposerProps {
  label: string
  submitLabel: string
  onSubmit: (body: string) => void
  onCancel?: (typed: boolean) => void
  autoFocus?: boolean
  inputRef?: RefObject<HTMLTextAreaElement | null>
  initial?: string
  onDraft?: (text: string) => void
  cancelLabel: string
  sendHint: string
}

function Composer({ label, submitLabel, onSubmit, onCancel, autoFocus, inputRef, initial = '', onDraft, cancelLabel, sendHint }: ComposerProps) {
  const [text, setText] = useState(initial)
  const ownRef = useRef<HTMLTextAreaElement>(null)
  const ref = inputRef ?? ownRef
  const ready = text.trim() !== ''

  function submit() {
    if (!ready) return
    onSubmit(text.trim())
    setText('')
    if (!onCancel) ref.current?.focus()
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
        onChange={(event) => { setText(event.target.value); onDraft?.(event.target.value) }}
        onKeyDown={keyDown}
        className="field-sizing-content max-h-60 min-h-18"
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="me-auto text-caption text-fg-muted">{sendHint}</span>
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
 * - Words come in `labels` (you, sending, retry, loading, emptyTitle, showEarlier, …).
 * - Only my comments get Edit and Delete. An edit marks the comment "(edited)"; a deleted comment with replies stays as "Comment deleted", without one it is removed.
 * - Show a sent comment at once with `status: 'sending'`; on failure set `status: 'failed'`, which offers Retry and Delete. Never drop what people typed.
 * - Keep the comment's `id` when the server confirms it: a changed id remounts the comment, so focus, an open reply and its draft are lost.
 * - ⌘/Ctrl + Enter sends, Enter adds a line. Loading, error and empty are built in; do not wrap it in another EmptyState.
 * - Accessibility: Comments are an `ol` named by `aria-label` or `aria-labelledby`, each an `article` with the author and a `time`, replies in a nested list, avatars hidden from assistive tech; the composer is a textarea named "Write a comment", "Reply to <name>" or the edit label (all from `labels`), where ⌘/Ctrl + Enter sends and Escape cancels a reply or edit; focus moves into the box when a reply or edit opens, back to the Reply link or actions button when it closes, and to the composer after a send or a confirmed or cancelled delete; when a pressed button leaves, focus moves to a comment ("Show n more replies": the first reply it showed; Retry: that comment; the last Show earlier: the first comment), unless it has moved elsewhere; delete and discard ask in an `alertdialog`; loading and error are `role="status"`. A failed send is announced politely: the sending text and the "Not sent" text share one `role="status"`; a sent comment is not announced.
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
  labels,
  className,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ref,
  ...props
}: CommentThreadProps) {
  labels = useLabels('CommentThread', labels)
  locale = useLocale(locale)
  const [replyingTo, setReplyingTo] = useState<string>()
  const [discarding, setDiscarding] = useState(false)
  const [editingId, setEditingId] = useState<string>()
  const [deletingId, setDeletingId] = useState<string>()
  const [expanded, setExpanded] = useState<string[]>([])
  const rootRef = useRef<HTMLDivElement>(null)
  const setRoot = useMergedRef(rootRef, ref)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const replyRef = useRef<HTMLTextAreaElement>(null)
  const menuChosen = useRef(false)
  const drafts = useRef<Record<string, string>>({})
  const lastReplyTo = useRef<string | undefined>(undefined)
  const leaving = useRef<{ button: Element; next: string } | null>(null)
  const time = timeOfDay(locale)
  const words = mergeLabels(defaultLabels, labels)
  const mac = useSyncExternalStore(subscribeNever, isMac, () => false)
  const sendHint = words.sendHint(mac ? '⌘' : words.ctrl)

  const focusIn = (selector: string) => rootRef.current?.querySelector<HTMLElement>(selector)?.focus()

  // A pressed button that leaves (more replies, Retry, the last Show earlier) drops focus to the body; the comment takes it.
  useEffect(() => {
    const pending = leaving.current
    if (!pending || pending.button.isConnected) return
    leaving.current = null
    // The body, or a focus trap's container: anything that does not hold the thread was not the person moving on.
    if (!document.activeElement?.contains(rootRef.current)) return
    const comment = rootRef.current?.querySelector<HTMLElement>(pending.next)
    comment?.setAttribute('tabindex', '-1')
    comment?.focus()
  })

  const commentSelector = (id: string) => `[data-comment-id="${CSS.escape(id)}"]`

  function closeReply() {
    const id = replyingTo ?? lastReplyTo.current
    lastReplyTo.current = id
    delete drafts.current[`reply:${id}`]
    setReplyingTo(undefined)
    setDiscarding(false)
    focusIn(`[data-reply-to="${CSS.escape(String(id))}"]`)
  }

  if (loading) {
    return (
      <div data-slot="comment-thread" className={cn('grid gap-4', className)} {...props}>
        <span role="status" className="sr-only">{words.loading}</span>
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
        {words.error}
        {onReload && <Button variant="outline" size="sm" onClick={onReload}>{words.retry}</Button>}
      </div>
    )
  }

  function renderComment(comment: Comment, isReply: boolean) {
    const name = comment.mine ? words.you : comment.author.name
    const settled = comment.status === undefined && !comment.deleted
    const replies = comment.replies ?? []
    const open = expanded.includes(comment.id)
    const shown = open ? replies : replies.slice(0, repliesShown)
    return (
      <li key={comment.id}>
        <article data-slot="comment" data-comment-id={comment.id} className={cn('grid gap-1', focusRing)}>
          <div className="flex min-h-7 items-center gap-2">
            {comment.deleted ? (
              <span className="text-small italic text-fg-muted">{words.deleted}</span>
            ) : (
              <>
                <Avatar size="sm" aria-hidden="true">
                  {comment.author.avatarSrc && <AvatarImage src={comment.author.avatarSrc} alt="" />}
                  <AvatarFallback>{comment.author.name}</AvatarFallback>
                </Avatar>
                <span data-slot="comment-author" className="truncate text-body font-semibold">{name}</span>
                <span className="shrink-0 text-small text-fg-muted">
                  {comment.status ? (
                    <span role="status" className={cn(comment.status === 'failed' && 'text-danger')}>{comment.status === 'sending' ? words.sending : words.notSent}</span>
                  ) : (
                    <time dateTime={comment.at.toISOString()}>{`${dayLabel(comment.at, now, locale)} ${time.format(comment.at)}`}</time>
                  )}
                  {comment.edited && <span> {words.edited}</span>}
                </span>
                {comment.mine && settled && (onEdit || onDelete) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" iconOnly aria-label={words.commentActions} data-comment-menu={comment.id} className="ms-auto text-fg-muted">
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
                      {onEdit && <DropdownMenuItem onSelect={() => { menuChosen.current = true; setEditingId(comment.id) }}>{words.edit}</DropdownMenuItem>}
                      {onEdit && onDelete && <DropdownMenuSeparator />}
                      {onDelete && <DropdownMenuItem variant="danger" onSelect={() => { menuChosen.current = true; setDeletingId(comment.id) }}>{words.delete}</DropdownMenuItem>}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </>
            )}
          </div>
          {!comment.deleted && (
            <div className="grid justify-items-start gap-1 ps-9 @max-[480px]:ps-0">
              {editingId === comment.id ? (
                <div className="w-full">
                  <Composer
                    label={words.editComment}
                    submitLabel={words.save}
                    cancelLabel={words.cancel}
                    sendHint={sendHint}
                    autoFocus
                    initial={drafts.current[`edit:${comment.id}`] ?? comment.body}
                    onDraft={(text) => { drafts.current[`edit:${comment.id}`] = text }}
                    onSubmit={(body) => {
                      onEdit?.(comment.id, body)
                      delete drafts.current[`edit:${comment.id}`]
                      setEditingId(undefined)
                      focusIn(`[data-comment-menu="${CSS.escape(comment.id)}"]`)
                    }}
                    onCancel={() => {
                      delete drafts.current[`edit:${comment.id}`]
                      setEditingId(undefined)
                      focusIn(`[data-comment-menu="${CSS.escape(comment.id)}"]`)
                    }}
                  />
                </div>
              ) : (
                <p className="whitespace-pre-line text-body wrap-anywhere">{comment.body}</p>
              )}
              {comment.status === 'failed' && (
                <div className="flex gap-2">
                  {onRetry && <Button variant="outline" size="sm" onClick={(event) => { leaving.current = { button: event.currentTarget, next: commentSelector(comment.id) }; onRetry(comment.id) }}>{words.retry}</Button>}
                  {onDelete && <Button variant="ghost" size="sm" onClick={() => setDeletingId(comment.id)}>{words.delete}</Button>}
                </div>
              )}
              {!isReply && settled && editingId !== comment.id && (
                <Button variant="link" data-reply-to={comment.id} onClick={() => setReplyingTo(comment.id)} className="text-small">{words.reply}</Button>
              )}
            </div>
          )}
          {(shown.length > 0 || replyingTo === comment.id) && (
            <ol data-slot="comment-replies" className="mt-2 ms-9 grid list-none gap-4 p-0 @max-[480px]:ms-3">
              {shown.map((reply) => renderComment(reply, true))}
              {replies.length > shown.length && (
                <li>
                  <Button
                    variant="link"
                    onClick={(event) => {
                      leaving.current = { button: event.currentTarget, next: commentSelector(replies[shown.length]!.id) }
                      setExpanded([...expanded, comment.id])
                    }}
                    className="text-small"
                  >
                    {words.showMoreReplies(replies.length - shown.length)}
                  </Button>
                </li>
              )}
              {replyingTo === comment.id && (
                <li>
                  <Composer
                    label={words.replyTo(comment.author.name)}
                    submitLabel={words.sendReply}
                    cancelLabel={words.cancel}
                    sendHint={sendHint}
                    autoFocus
                    inputRef={replyRef}
                    initial={drafts.current[`reply:${comment.id}`]}
                    onDraft={(text) => { drafts.current[`reply:${comment.id}`] = text }}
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
    <div ref={setRoot} data-slot="comment-thread" className={cn('@container grid w-full gap-4', className)} {...props}>
      {onShowEarlier && comments.length > 0 && (
        <Button variant="outline" size="sm" className="justify-self-start" loading={showingEarlier} onClick={(event) => { leaving.current = { button: event.currentTarget, next: '[data-slot=comment]' }; onShowEarlier() }}>{words.showEarlier}</Button>
      )}
      {comments.length === 0 ? (
        <EmptyState title={words.emptyTitle} description={words.emptyDescription} />
      ) : (
        <ol aria-label={label} aria-labelledby={labelledBy} className="grid list-none gap-5 p-0">{comments.map((comment) => renderComment(comment, false))}</ol>
      )}
      <Composer label={words.writeComment} submitLabel={words.send} cancelLabel={words.cancel} sendHint={sendHint} inputRef={composerRef} onSubmit={(body) => onSend(body)} />

      <AlertDialog open={discarding} onOpenChange={setDiscarding}>
        <AlertDialogContent onCloseAutoFocus={(event) => {
          event.preventDefault()
          if (replyRef.current) replyRef.current.focus()
          else focusIn(`[data-reply-to="${CSS.escape(String(lastReplyTo.current))}"]`)
        }}>
          <AlertDialogHeader>
            <AlertDialogTitle>{words.discardTitle}</AlertDialogTitle>
            <AlertDialogDescription>{words.discardBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{words.keepWriting}</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={closeReply}>{words.discard}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deletingId !== undefined} onOpenChange={(next) => !next && setDeletingId(undefined)}>
        <AlertDialogContent onCloseAutoFocus={(event) => { event.preventDefault(); composerRef.current?.focus() }}>
          <AlertDialogHeader>
            <AlertDialogTitle>{words.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{words.deleteBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{words.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="danger" onClick={() => deletingId && onDelete?.(deletingId)}>{words.delete}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
