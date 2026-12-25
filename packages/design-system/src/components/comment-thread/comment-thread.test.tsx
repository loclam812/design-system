import { render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { renderToString } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import { type Comment, CommentThread, type CommentThreadLabels } from './comment-thread.js'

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

  it('announces a failed send politely through the live region that held "Sending…"', () => {
    const sending: Comment[] = [{ id: 's1', author: me, mine: true, at: now, body: 'Hello', status: 'sending' }]
    const view = render(<CommentThread aria-label="Internal discussion" comments={sending} onSend={() => {}} now={now} locale="en-GB" />)
    const region = screen.getByRole('status')
    expect(region).toHaveTextContent('Sending…')
    view.rerender(<CommentThread aria-label="Internal discussion" comments={[{ ...sending[0]!, status: 'failed' }]} onSend={() => {}} now={now} locale="en-GB" />)
    expect(screen.getByRole('status')).toBe(region)
    expect(region).toHaveTextContent('Not sent')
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

  it('returns focus to the Reply link after Send reply, and after Discard', async () => {
    const { user } = setup()
    const reply = screen.getAllByRole('button', { name: 'Reply' })[0]!
    await user.click(reply)
    await user.type(screen.getByRole('textbox', { name: 'Reply to Lena Hahn' }), 'On it')
    await user.click(screen.getByRole('button', { name: 'Send reply' }))
    expect(reply).toHaveFocus()
    await user.click(reply)
    await user.type(screen.getByRole('textbox', { name: 'Reply to Lena Hahn' }), 'Again')
    await user.keyboard('{Control>}{Enter}{/Control}')
    expect(reply).toHaveFocus()
    await user.click(reply)
    await user.type(screen.getByRole('textbox', { name: 'Reply to Lena Hahn' }), 'Never mind')
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(reply).toHaveFocus()
  })

  it('returns focus to the actions button after Save edit', async () => {
    const { user } = setup()
    const actions = screen.getByRole('button', { name: 'Actions for your comment' })
    await user.click(actions)
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    await user.type(screen.getByRole('textbox', { name: 'Edit comment' }), '!')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(actions).toHaveFocus()
  })

  it('keeps what was typed when another reply or edit is opened', async () => {
    const { user } = setup({ comments: [{ ...thread[0]!, replies: undefined }, { ...thread[0]!, id: 'c3', author: jonas, replies: undefined }, thread[1]!] })
    const links = screen.getAllByRole('button', { name: 'Reply' })
    await user.click(links[0]!)
    await user.type(screen.getByRole('textbox', { name: 'Reply to Lena Hahn' }), 'Draft A')
    await user.click(links[1]!)
    await user.click(links[0]!)
    expect(screen.getByRole('textbox', { name: 'Reply to Lena Hahn' })).toHaveValue('Draft A')
    await user.click(screen.getByRole('button', { name: 'Actions for your comment' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    await user.type(screen.getByRole('textbox', { name: 'Edit comment' }), ' more')
    await user.click(links[1]!)
    await user.click(screen.getByRole('button', { name: 'Actions for your comment' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    expect(screen.getByRole('textbox', { name: 'Edit comment' })).toHaveValue('Thanks, I will wait for it. more')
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

  it('moves focus to the composer after a delete is confirmed or cancelled', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Actions for your comment' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    await user.click(within(screen.getByRole('alertdialog', { name: 'Delete comment?' })).getByRole('button', { name: 'Cancel' }))
    expect(composer()).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Actions for your comment' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    await user.click(within(screen.getByRole('alertdialog', { name: 'Delete comment?' })).getByRole('button', { name: 'Delete' }))
    expect(composer()).toHaveFocus()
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
    expect(document.querySelector('[data-slot=comment-replies]')).toHaveClass('@max-[480px]:ms-3')
  })

  describe('labels', () => {
    const german: CommentThreadLabels = {
      you: 'Du', sending: 'Wird gesendet…', notSent: 'Nicht gesendet', edited: '(bearbeitet)', deleted: 'Kommentar gelöscht',
      edit: 'Bearbeiten', delete: 'Löschen', save: 'Speichern', send: 'Senden', reply: 'Antworten', sendReply: 'Antwort senden',
      cancel: 'Abbrechen', retry: 'Erneut versuchen', commentActions: 'Aktionen für deinen Kommentar', editComment: 'Kommentar bearbeiten',
      writeComment: 'Kommentar schreiben', replyTo: (name) => `Antwort an ${name}`, showMoreReplies: (count) => `${count} weitere Antworten zeigen`,
      ctrl: 'Strg', sendHint: (shortcut) => `${shortcut} Enter zum Senden`, loading: 'Kommentare werden geladen', error: 'Kommentare konnten nicht geladen werden.',
      emptyTitle: 'Noch keine Kommentare', emptyDescription: 'Starte die Diskussion.', showEarlier: 'Frühere Kommentare zeigen',
      discardTitle: 'Antwort verwerfen?', discardBody: 'Dein Text geht verloren.', keepWriting: 'Weiterschreiben', discard: 'Verwerfen',
      deleteTitle: 'Kommentar löschen?', deleteBody: 'Er wird für alle entfernt.',
    }

    it('names the composer, the empty state and the load states in the given words', () => {
      const { rerender } = setup({ comments: [], labels: german })
      expect(screen.getByRole('textbox', { name: 'Kommentar schreiben' })).toBeInTheDocument()
      expect(screen.getByText('Noch keine Kommentare')).toBeInTheDocument()
      expect(screen.getByText('Starte die Diskussion.')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Senden' })).toBeInTheDocument()
      expect(screen.getByText('Strg Enter zum Senden')).toBeInTheDocument()
      rerender(<CommentThread comments={[]} onSend={vi.fn()} loading labels={german} />)
      expect(screen.getByRole('status')).toHaveTextContent('Kommentare werden geladen')
      rerender(<CommentThread comments={[]} onSend={vi.fn()} error onReload={vi.fn()} labels={german} />)
      expect(screen.getByRole('status')).toHaveTextContent('Kommentare konnten nicht geladen werden.')
      expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeInTheDocument()
    })

    it('names comment actions, replies and both dialogs in the given words', async () => {
      const { user } = setup({ labels: german, onShowEarlier: vi.fn(), comments: [{ ...thread[0]!, replies: replies(4) }, thread[1]!] })
      expect(screen.getByRole('button', { name: 'Frühere Kommentare zeigen' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: '2 weitere Antworten zeigen' })).toBeInTheDocument()
      expect(screen.getAllByText('Du')).toHaveLength(1)
      await user.click(screen.getByRole('button', { name: 'Aktionen für deinen Kommentar' }))
      await user.click(screen.getByRole('menuitem', { name: 'Löschen' }))
      expect(screen.getByRole('alertdialog', { name: 'Kommentar löschen?' })).toBeInTheDocument()
      expect(screen.getByText('Er wird für alle entfernt.')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Abbrechen' }))
      await user.click(screen.getAllByRole('button', { name: 'Antworten' })[0]!)
      await user.type(screen.getByRole('textbox', { name: 'Antwort an Lena Hahn' }), 'Hallo')
      expect(screen.getByRole('button', { name: 'Antwort senden' })).toBeInTheDocument()
      await user.click(screen.getAllByRole('button', { name: 'Abbrechen' })[0]!)
      expect(screen.getByRole('alertdialog', { name: 'Antwort verwerfen?' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Weiterschreiben' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Verwerfen' })).toBeInTheDocument()
    })

    it('names the edit field and its Save button in the given words', async () => {
      const { user } = setup({ labels: german })
      await user.click(screen.getByRole('button', { name: 'Aktionen für deinen Kommentar' }))
      await user.click(screen.getByRole('menuitem', { name: 'Bearbeiten' }))
      expect(screen.getByRole('textbox', { name: 'Kommentar bearbeiten' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Speichern' })).toBeInTheDocument()
    })

    it('falls back to the English word when a label is explicitly undefined', () => {
      setup({ comments: [], labels: { sendHint: undefined, ctrl: undefined, loading: undefined, send: undefined } })
      expect(screen.getByText('Ctrl Enter to send')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument()
    })

    it('names the sending, failed, deleted and edited states in the given words', () => {
      setup({
        labels: german,
        comments: [
          { id: 's1', author: me, mine: true, at: now, body: 'A', status: 'sending' },
          { id: 's2', author: me, mine: true, at: now, body: 'B', status: 'failed' },
          { id: 'd1', author: lena, at: now, body: 'C', deleted: true, replies: replies(1) },
          { id: 'e1', author: lena, at: now, body: 'D', edited: true },
        ],
      })
      expect(screen.getByText('Wird gesendet…')).toBeInTheDocument()
      expect(screen.getByText('Nicht gesendet')).toBeInTheDocument()
      expect(screen.getByText('Kommentar gelöscht')).toBeInTheDocument()
      expect(screen.getByText(/bearbeitet/)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Löschen' })).toBeInTheDocument()
    })
  })

  it('returns focus to Reply after Cancel when the comment id has quotes and backslashes', async () => {
    const { user } = setup({ comments: [{ id: 'a"b\\c', author: lena, at: now, body: 'Odd id' }] })
    await user.click(screen.getByRole('button', { name: 'Reply' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('button', { name: 'Reply' })).toHaveFocus()
  })

  it('renders the same send hint on the server as on a Mac client before it mounts', () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    const html = renderToString(<CommentThread aria-label="Discussion" comments={[]} now={now} onSend={() => {}} onEdit={() => {}} onDelete={() => {}} />)
    platform.mockRestore()
    expect(html).toContain('Ctrl Enter to send')
    expect(html).not.toContain('⌘')
  })

  it('shows the Mac shortcut once mounted on a Mac', () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    setup({ comments: [] })
    platform.mockRestore()
    expect(screen.getByText('⌘ Enter to send')).toBeInTheDocument()
  })
})

describe('CommentThread focus and name', () => {
  it('gives aria-labelledby to the list, not the wrapper', () => {
    render(<><h2 id="h">Discussion</h2><CommentThread aria-labelledby="h" comments={thread} onSend={() => {}} now={now} /></>)
    expect(screen.getByRole('list', { name: 'Discussion' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot=comment-thread]')).not.toHaveAttribute('aria-labelledby')
  })

  it('moves focus to the first newly shown reply after "Show n more replies"', async () => {
    const { user } = setup({ comments: [{ ...thread[0]!, replies: replies(4) }] })
    screen.getByRole('button', { name: 'Show 2 more replies' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('Reply 3').closest('article')).toHaveFocus()
  })

  const failed: Comment = { id: 's2', author: me, mine: true, at: now, body: 'Lost', status: 'failed' }
  const view = (comments: Comment[], onShowEarlier?: () => void) => (
    <><button type="button">Elsewhere</button><CommentThread aria-label="Discussion" comments={comments} now={now} onSend={() => {}} onRetry={() => {}} onShowEarlier={onShowEarlier} /></>
  )

  it('moves focus to the comment when Retry leaves', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view([...thread, failed]))
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    rerender(view([...thread, { ...failed, status: 'sending' }]))
    expect(screen.getByText('Lost').closest('article')).toHaveFocus()
  })

  it('keeps focus on a retried comment when the server confirms it under the same id', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view([...thread, failed]))
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    rerender(view([...thread, { ...failed, status: 'sending' }]))
    rerender(view([...thread, { ...failed, status: undefined }]))
    expect(screen.getByText('Lost').closest('article')).toHaveFocus()
  })

  it('moves focus to the first comment when Show earlier leaves after the last page', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view([thread[1]!], () => {}))
    await user.click(screen.getByRole('button', { name: 'Show earlier comments' }))
    rerender(view(thread))
    expect(screen.getByText('The refund needs the order number.').closest('article')).toHaveFocus()
  })

  it('does not take focus from a control the person moved to before Show earlier left', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view([thread[1]!], () => {}))
    await user.click(screen.getByRole('button', { name: 'Show earlier comments' }))
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    rerender(view(thread))
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })
})

describe('CommentThread focus in a dialog', () => {
  it('recovers focus that a dialog moved to itself when Show earlier left', async () => {
    const user = userEvent.setup()
    const view = (comments: Comment[], onShowEarlier?: () => void) => (
      <div tabIndex={-1} role="dialog" aria-label="Panel"><CommentThread aria-label="Discussion" comments={comments} now={now} onSend={() => {}} onShowEarlier={onShowEarlier} /></div>
    )
    const { rerender } = render(view([thread[1]!], () => {}))
    await user.click(screen.getByRole('button', { name: 'Show earlier comments' }))
    screen.getByRole('dialog').focus()
    rerender(view(thread))
    const first = screen.getByText('The refund needs the order number.').closest('article')
    expect(first).toHaveFocus()
    expect(first).toHaveClass('focus-visible:ring-2')
  })
})

describe('CommentThread with a ref from its parent', () => {
  it('still moves focus to the first newly shown reply, and fills the ref', async () => {
    const ref = createRef<HTMLDivElement>()
    const { user } = setup({ ref, comments: [{ ...thread[0]!, replies: replies(4) }] })
    screen.getByRole('button', { name: 'Show 2 more replies' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('Reply 3').closest('article')).toHaveFocus()
    expect(ref.current).toHaveAttribute('data-slot', 'comment-thread')
  })
})
