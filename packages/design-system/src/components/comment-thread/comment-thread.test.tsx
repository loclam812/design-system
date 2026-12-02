import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type Comment, CommentThread } from './comment-thread.js'

const now = new Date(2026, 11, 2, 16, 0)
const lena = { name: 'Lena Hahn' }
const jonas = { name: 'Jonas Keller' }
const me = { name: 'Sara Lind' }

const replies = (count: number): Comment[] =>
  Array.from({ length: count }, (_, index) => ({ id: `r${index}`, author: jonas, at: new Date(2026, 11, 2, 14, 20 + index), body: `Reply ${index + 1}` }))

const thread: Comment[] = [
  { id: 'c1', author: lena, at: new Date(2026, 11, 1, 9, 41), body: 'The refund needs the order number.', replies: replies(1) },
  { id: 'c2', author: me, mine: true, at: new Date(2026, 11, 2, 15, 2), body: 'Thanks, I will wait for it.' },
]

function setup(props: Partial<Parameters<typeof CommentThread>[0]> = {}) {
  const handlers = { onSend: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn(), onRetry: vi.fn() }
  const user = userEvent.setup()
  const view = render(<CommentThread aria-label="Internal discussion" comments={thread} now={now} locale="en-GB" {...handlers} {...props} />)
  return { user, ...handlers, ...view }
}

const composer = () => screen.getByRole('textbox', { name: 'Write a comment' })

describe('CommentThread', () => {
  it('reads oldest first, with each author, an absolute time and replies under their comment', () => {
    setup()
    const list = screen.getByRole('list', { name: 'Internal discussion' })
    const articles = within(list).getAllByRole('article')
    expect(articles.map((article) => article.querySelector('[data-slot=comment-author]')?.textContent)).toEqual(['Lena Hahn', 'Jonas Keller', 'You'])
    expect(articles[0]!.querySelector('time')).toHaveTextContent('Yesterday 09:41')
    expect(articles[0]!.querySelector('time')).toHaveAttribute('datetime', thread[0]!.at.toISOString())
    expect(articles[2]!.querySelector('time')).toHaveTextContent('Today 15:02')
    expect(articles[0]).toContainElement(articles[1]!)
  })

  it('sends with ⌘/Ctrl + Enter or Send; Enter adds a line; Send waits for text', async () => {
    const { user, onSend } = setup()
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled()
    await user.type(composer(), 'First line{Enter}second line')
    expect(onSend).not.toHaveBeenCalled()
    await user.keyboard('{Control>}{Enter}{/Control}')
    expect(onSend).toHaveBeenCalledWith('First line\nsecond line')
    expect(composer()).toHaveValue('')
    expect(composer()).toHaveFocus()
    await user.type(composer(), 'Again')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSend).toHaveBeenLastCalledWith('Again')
  })

  it('shows a comment that is sending, and one that failed with Retry', async () => {
    const { user, onRetry } = setup({
      comments: [
        { id: 's1', author: me, mine: true, at: now, body: 'On its way', status: 'sending' },
        { id: 's2', author: me, mine: true, at: now, body: 'Lost', status: 'failed' },
      ],
    })
    expect(screen.getByText('Sending…')).toBeInTheDocument()
    expect(screen.getByText('Not sent')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledWith('s2')
  })

  it('replies under a comment, and asks before discarding a typed reply', async () => {
    const { user, onSend } = setup()
    const reply = screen.getAllByRole('button', { name: 'Reply' })[0]!
    await user.click(reply)
    const box = screen.getByRole('textbox', { name: 'Reply to Lena Hahn' })
    expect(box).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('textbox', { name: 'Reply to Lena Hahn' })).toBeNull()
    expect(reply).toHaveFocus()
    await user.click(reply)
    await user.type(screen.getByRole('textbox', { name: 'Reply to Lena Hahn' }), 'On it')
    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog', { name: 'Discard reply?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep writing' }))
    await user.click(screen.getByRole('button', { name: 'Send reply' }))
    expect(onSend).toHaveBeenCalledWith('On it', 'c1')
  })

  it('shows two replies, then "Show n more replies"', async () => {
    const { user } = setup({ comments: [{ ...thread[0]!, replies: replies(4) }] })
    expect(screen.queryByText('Reply 3')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Show 2 more replies' }))
    expect(screen.getByText('Reply 4')).toBeInTheDocument()
  })

  it('edits my own comment in place, and marks it edited', async () => {
    const { user, onEdit, rerender } = setup()
    expect(screen.getAllByRole('button', { name: /^Actions for/ })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Actions for your comment' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    const box = screen.getByRole('textbox', { name: 'Edit comment' })
    expect(box).toHaveValue('Thanks, I will wait for it.')
    await user.clear(box)
    await user.type(box, 'Thanks!')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onEdit).toHaveBeenCalledWith('c2', 'Thanks!')
    rerender(<CommentThread aria-label="Internal discussion" comments={[{ ...thread[1]!, body: 'Thanks!', edited: true }]} now={now} locale="en-GB" onSend={vi.fn()} />)
    expect(screen.getByText('(edited)')).toBeInTheDocument()
  })

  it('deletes my comment after a confirm; a deleted comment with replies keeps them', async () => {
    const { user, onDelete, rerender } = setup()
    await user.click(screen.getByRole('button', { name: 'Actions for your comment' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    await user.click(within(screen.getByRole('alertdialog', { name: 'Delete comment?' })).getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledWith('c2')
    rerender(<CommentThread aria-label="Internal discussion" comments={[{ ...thread[0]!, deleted: true }]} now={now} locale="en-GB" onSend={vi.fn()} />)
    expect(screen.getByText('Comment deleted')).toBeInTheDocument()
    expect(screen.queryByText('The refund needs the order number.')).toBeNull()
    expect(screen.getByText('Reply 1')).toBeInTheDocument()
  })

  it('has built-in loading, error and empty states', async () => {
    const user = userEvent.setup()
    const onReload = vi.fn()
    const { rerender } = render(<CommentThread aria-label="Comments" comments={[]} loading onSend={vi.fn()} />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading comments')
    rerender(<CommentThread aria-label="Comments" comments={[]} error onReload={onReload} onSend={vi.fn()} />)
    expect(screen.queryByRole('textbox')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onReload).toHaveBeenCalledOnce()
    rerender(<CommentThread aria-label="Comments" comments={[]} onSend={vi.fn()} />)
    expect(screen.getByText('No comments yet')).toBeInTheDocument()
    expect(composer()).toBeInTheDocument()
  })

  it('loads earlier comments above, with its own busy state', async () => {
    const { user, rerender } = setup()
    const onShowEarlier = vi.fn()
    rerender(<CommentThread aria-label="Internal discussion" comments={thread} now={now} onSend={vi.fn()} onShowEarlier={onShowEarlier} />)
    await user.click(screen.getByRole('button', { name: 'Show earlier comments' }))
    expect(onShowEarlier).toHaveBeenCalledOnce()
    rerender(<CommentThread aria-label="Internal discussion" comments={thread} now={now} onSend={vi.fn()} onShowEarlier={onShowEarlier} showingEarlier />)
    expect(screen.getByRole('button', { name: /Show earlier comments/ })).toHaveAttribute('aria-busy', 'true')
  })

  it('narrows its reply indent below 480px of its own width', () => {
    setup()
    expect(document.querySelector('[data-slot=comment-thread]')).toHaveClass('@container')
    expect(document.querySelector('[data-slot=comment-replies]')).toHaveClass('@max-[480px]:ml-3')
  })
})
