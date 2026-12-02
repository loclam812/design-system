import { type Comment, CommentThread } from 'design-system'
import { useState } from 'react'

const me = { name: 'Sara Lind' }
const today = (hours: number, minutes: number) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}

const start: Comment[] = [
  {
    id: 'c1',
    author: { name: 'Lena Hahn' },
    at: today(9, 41),
    body: 'The refund needs the order number. Can someone ask the customer?',
    replies: [
      { id: 'c2', author: { name: 'Jonas Keller' }, at: today(10, 2), body: 'Asked just now.' },
      { id: 'c3', author: me, mine: true, at: today(10, 5), body: 'Thanks. I will process it once it arrives.' },
      { id: 'c4', author: { name: 'Lena Hahn' }, at: today(10, 9), body: 'Great, thank you both.' },
    ],
  },
  { id: 'c5', author: me, mine: true, at: today(11, 30), body: 'Order number received: ORD-1021.\nRefund is on its way.' },
]

const mapComments = (list: Comment[], id: string, change: (comment: Comment) => Comment | null): Comment[] =>
  list.flatMap((comment) => {
    const next = comment.id === id ? change(comment) : { ...comment, replies: comment.replies && mapComments(comment.replies, id, change) }
    return next ? [next] : []
  })

export default function Discussion() {
  const [comments, setComments] = useState(start)

  function settle(id: string, failed: boolean) {
    setTimeout(() => setComments((all) => mapComments(all, id, (comment) => ({ ...comment, status: failed ? 'failed' : undefined }))), 800)
  }

  function send(body: string, parentId?: string) {
    const comment: Comment = { id: crypto.randomUUID(), author: me, mine: true, at: new Date(), body, status: 'sending' }
    setComments((all) => (parentId ? mapComments(all, parentId, (parent) => ({ ...parent, replies: [...(parent.replies ?? []), comment] })) : [...all, comment]))
    settle(comment.id, body.toLowerCase().includes('fail'))
  }

  return (
    <div className="max-w-xl p-4">
      <CommentThread
        aria-label="Internal discussion"
        comments={comments}
        onSend={send}
        onRetry={(id) => {
          setComments((all) => mapComments(all, id, (comment) => ({ ...comment, status: 'sending' })))
          settle(id, false)
        }}
        onEdit={(id, body) => setComments((all) => mapComments(all, id, (comment) => ({ ...comment, body, edited: true })))}
        onDelete={(id) => setComments((all) => mapComments(all, id, (comment) => (comment.replies?.length ? { ...comment, deleted: true } : null)))}
      />
      <p className="mt-3 text-small text-fg-muted">Send a comment with the word "fail" in it to see a failed send and Retry.</p>
    </div>
  )
}
