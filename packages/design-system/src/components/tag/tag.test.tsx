import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Tag, TagGroup, type TagGroupProps } from './tag.js'
import { DirectionProvider } from '../../lib/direction.js'

const finishExit = (element: Element) => act(() => void element.dispatchEvent(new Event('animationend', { bubbles: true })))

function Removable(props: Partial<TagGroupProps> & { initial?: string[] }) {
  const { initial = ['Wholesale', 'Newsletter', 'Net 30'], ...rest } = props
  const [tags, setTags] = useState(initial)
  return (
    <>
      <TagGroup aria-label="Customer tags" onRemove={(id) => setTags((all) => all.filter((tag) => tag !== id))} {...rest}>
        {tags.map((tag) => <Tag key={tag} id={tag}>{tag}</Tag>)}
      </TagGroup>
      <button type="button">After</button>
    </>
  )
}

describe('TagGroup', () => {
  it('shows read-only tags as a list that takes no focus', () => {
    render(<TagGroup aria-label="Segments"><Tag id="a">Wholesale</Tag><Tag id="b">Newsletter</Tag></TagGroup>)
    const items = within(screen.getByRole('list', { name: 'Segments' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(['Wholesale', 'Newsletter'])
    for (const item of items) expect(item).not.toHaveAttribute('tabindex')
  })

  it('is one Tab stop; the arrow keys, Home and End move between tags', async () => {
    const user = userEvent.setup()
    render(<Removable />)
    await user.tab()
    const [first, second, third] = screen.getAllByRole('listitem')
    expect(first).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(second).toHaveFocus()
    await user.keyboard('{End}')
    expect(third).toHaveFocus()
    await user.keyboard('{Home}')
    expect(first).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('removes the focused tag with Delete after its exit motion, and focuses the next one', async () => {
    const user = userEvent.setup()
    render(<Removable />)
    await user.tab()
    await user.keyboard('{ArrowRight}')
    // Delete is sent synchronously, so the leaving tag is read before its timed fallback can run on a slow machine.
    fireEvent.keyDown(document.activeElement!, { key: 'Delete' })
    const leaving = screen.getByRole('listitem', { name: /Newsletter/ })
    expect(leaving).toHaveClass('animate-float-out')
    finishExit(leaving)
    expect(screen.queryByText('Newsletter')).toBeNull()
    expect(screen.getByRole('listitem', { name: /Net 30/ })).toHaveFocus()
  })

  it('focuses the previous tag after removing the last, and the empty text after removing every tag', async () => {
    const user = userEvent.setup()
    render(<Removable initial={['Wholesale', 'Newsletter']} labels={{ empty: 'No tags yet' }} />)
    await user.tab()
    await user.keyboard('{End}{Backspace}')
    finishExit(screen.getByRole('listitem', { name: /Newsletter/ }))
    expect(screen.getByRole('listitem', { name: /Wholesale/ })).toHaveFocus()
    await user.keyboard('{Delete}')
    finishExit(screen.getByRole('listitem', { name: /Wholesale/ }))
    expect(screen.getByText('No tags yet')).toHaveFocus()
  })

  it('reports a removal once, even when both the animation and its fallback end', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<TagGroup aria-label="Tags" onRemove={onRemove}><Tag id="a">One</Tag><Tag id="b">Two</Tag></TagGroup>)
    await user.tab()
    await user.keyboard('{Delete}')
    finishExit(screen.getByRole('listitem', { name: /One/ }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 250)))
    expect(onRemove).toHaveBeenCalledOnce()
    expect(onRemove).toHaveBeenCalledWith('a')
  })

  it('removes a tag with its pointer ×, named by the labels prop', async () => {
    const user = userEvent.setup()
    render(<Removable labels={{ remove: (label) => `Drop ${label}` }} />)
    await user.click(screen.getByTitle('Drop Wholesale'))
    finishExit(screen.getByRole('listitem', { name: /Wholesale/ }))
    expect(screen.queryByText('Wholesale')).toBeNull()
  })

  it('selects several tags by click, Space and Enter in multiple mode', async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    render(
      <TagGroup aria-label="Skills" selectionMode="multiple" defaultSelected={['react']} onSelectedChange={onSelectedChange}>
        <Tag id="react">React</Tag><Tag id="design">Design</Tag><Tag id="data">Data</Tag>
      </TagGroup>,
    )
    const listbox = screen.getByRole('listbox', { name: 'Skills' })
    expect(listbox).toHaveAttribute('aria-multiselectable', 'true')
    await user.click(screen.getByRole('option', { name: 'Design' }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['react', 'design'])
    await user.keyboard('{ArrowRight} ')
    expect(onSelectedChange).toHaveBeenLastCalledWith(['react', 'design', 'data'])
    await user.keyboard('{Home}{Enter}')
    expect(onSelectedChange).toHaveBeenLastCalledWith(['design', 'data'])
    expect(screen.getByRole('option', { name: 'Design' })).toHaveAttribute('aria-selected', 'true')
  })

  it('keeps one tag selected in single mode, and starts focus on it', async () => {
    const user = userEvent.setup()
    render(
      <TagGroup aria-label="Plan" selectionMode="single" defaultSelected={['pro']}>
        <Tag id="basic">Basic</Tag><Tag id="pro">Pro</Tag>
      </TagGroup>,
    )
    await user.tab()
    expect(screen.getByRole('option', { name: 'Pro' })).toHaveFocus()
    await user.keyboard('{ArrowLeft} ')
    expect(screen.getByRole('option', { name: 'Basic' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: 'Pro' })).toHaveAttribute('aria-selected', 'false')
  })

  it('skips a disabled tag and never removes it', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(
      <TagGroup aria-label="Tags" onRemove={onRemove}>
        <Tag id="a">One</Tag><Tag id="b" disabled>Two</Tag><Tag id="c">Three</Tag>
      </TagGroup>,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('listitem', { name: /Three/ })).toHaveFocus()
    expect(screen.getByRole('listitem', { name: /Two/ })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.queryByTitle('Remove Two')).toBeNull()
  })

  it('collapses to maxRows with Show all (n), and expands in place', async () => {
    const user = userEvent.setup()
    const tops: Record<string, number> = { a: 0, b: 0, c: 30, d: 30, e: 60 }
    const offset = vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return tops[this.dataset.tagId ?? ''] ?? 0
    })
    render(
      <TagGroup aria-label="Tags" maxRows={1}>
        {['a', 'b', 'c', 'd', 'e'].map((id) => <Tag key={id} id={id}>{id.toUpperCase()}</Tag>)}
      </TagGroup>,
    )
    expect(screen.getByRole('button', { name: 'Show all (5)' })).toBeInTheDocument()
    expect(document.querySelector('[data-tag-id=c]')).toHaveAttribute('aria-hidden', 'true')
    expect(document.querySelector('[data-tag-id=a]')).not.toHaveAttribute('aria-hidden')
    await user.click(screen.getByRole('button', { name: 'Show all (5)' }))
    expect(document.querySelector('[data-tag-id=c]')).not.toHaveAttribute('aria-hidden')
    expect(screen.getByRole('button', { name: 'Show less' })).toBeInTheDocument()
    offset.mockRestore()
  })

  it('hides a tag that selecting pushed into the clipped row', async () => {
    const user = userEvent.setup()
    const tops: Record<string, number> = { a: 0, b: 0, c: 0 }
    const offset = vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return tops[this.dataset.tagId ?? ''] ?? 0
    })
    try {
      render(
        <TagGroup aria-label="Tags" maxRows={1} selectionMode="multiple">
          {['a', 'b', 'c', 'd'].map((id) => <Tag key={id} id={id}>{id.toUpperCase()}</Tag>)}
        </TagGroup>,
      )
      tops.d = 30
      expect(document.querySelector('[data-tag-id=d]')).not.toHaveAttribute('aria-hidden')
      await user.click(document.querySelector('[data-tag-id=a]')!)
      tops.c = 30
      await user.click(document.querySelector('[data-tag-id=b]')!)
      expect(document.querySelector('[data-tag-id=c]')).toHaveAttribute('aria-hidden', 'true')
    } finally {
      offset.mockRestore()
    }
  })

  it('shows skeleton tags while loading, and fades in only tags added after the first render', () => {
    const { rerender } = render(<TagGroup aria-label="Tags" loading>{null}</TagGroup>)
    expect(screen.getByRole('status')).toHaveTextContent('Loading tags')
    rerender(<TagGroup aria-label="Tags"><Tag id="a">One</Tag></TagGroup>)
    expect(screen.getByText('One').closest('[data-slot=tag]')).not.toHaveClass('animate-float-in')
    rerender(<TagGroup aria-label="Tags"><Tag id="a">One</Tag><Tag id="b">Two</Tag></TagGroup>)
    expect(screen.getByText('Two').closest('[data-slot=tag]')).toHaveClass('animate-float-in')
  })
})

describe('TagGroup in right-to-left', () => {
  it('moves to the next tag with ← and the previous with →', async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <TagGroup aria-label="Plan" selectionMode="single" defaultSelected={['basic']}>
            <Tag id="basic">Basic</Tag><Tag id="pro">Pro</Tag>
          </TagGroup>
        </div>
      </DirectionProvider>,
    )
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('option', { name: 'Pro' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('option', { name: 'Basic' })).toHaveFocus()
  })
})

describe('TagGroup review fixes', () => {
  it('keeps focus on a remaining tag when two tags are deleted in quick succession', async () => {
    const user = userEvent.setup()
    render(<Removable initial={['Wholesale', 'Newsletter', 'Net 30']} />)
    await user.tab()
    await user.keyboard('{End}{Delete}{Delete}')
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(1))
    expect(screen.getByRole('listitem', { name: /Wholesale/ })).toHaveFocus()
  })

  it('puts id, aria-label and data attributes on the group in its empty state too', () => {
    render(<TagGroup aria-label="Segments" id="segments" data-testid="tags" className="mt-2">{[]}</TagGroup>)
    const group = screen.getByRole('group', { name: 'Segments' })
    expect(group).toHaveAttribute('id', 'segments')
    expect(group).toHaveAttribute('data-testid', 'tags')
    expect(group).toHaveClass('mt-2')
    expect(group).toHaveTextContent('No tags')
  })

  describe('truncation', () => {
    const observers: { callback: ResizeObserverCallback; elements: Element[]; disconnected: boolean }[] = []
    const OriginalObserver = globalThis.ResizeObserver
    let wide = false

    beforeEach(() => {
      wide = false
      observers.length = 0
      globalThis.ResizeObserver = class {
        entry: (typeof observers)[number]
        constructor(callback: ResizeObserverCallback) {
          this.entry = { callback, elements: [], disconnected: false }
          observers.push(this.entry)
        }
        observe(element: Element) {
          this.entry.elements.push(element)
        }
        unobserve() {}
        disconnect() {
          this.entry.disconnected = true
        }
      }
      vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(() => (wide ? 300 : 0))
    })
    afterEach(() => {
      globalThis.ResizeObserver = OriginalObserver
      vi.restoreAllMocks()
    })

    it('shows the full label in a tooltip once a resize makes it truncate, without losing focus', async () => {
      const user = userEvent.setup()
      render(<Removable initial={['A very long label']} />)
      await user.tab()
      const tag = screen.getByRole('listitem', { name: /A very long label/ })
      expect(tag).toHaveFocus()
      wide = true
      act(() => observers.filter((observer) => observer.elements.length > 0).forEach((observer) => observer.callback([], {} as ResizeObserver)))
      expect(screen.getByRole('listitem', { name: /A very long label/ })).toBe(tag)
      expect(tag).toHaveFocus()
      await user.hover(tag)
      expect(await screen.findByRole('tooltip')).toHaveTextContent('A very long label')
      expect(tag).not.toHaveAccessibleDescription()
    })

    it('observes its label and stops observing on unmount', () => {
      const { unmount } = render(<Removable initial={['A very long label']} />)
      const mine = observers.filter((observer) => observer.elements.some((element) => element.tagName === 'SPAN' && element.textContent === 'A very long label'))
      expect(mine).toHaveLength(1)
      unmount()
      expect(mine[0]?.disconnected).toBe(true)
    })

    it('leaves no dangling description on a tag that does not truncate', async () => {
      const user = userEvent.setup()
      render(<Removable initial={['Short']} />)
      await user.tab()
      const tag = screen.getByRole('listitem', { name: /Short/ })
      expect(tag).toHaveFocus()
      expect(tag).not.toHaveAttribute('aria-describedby')
      expect(screen.queryByRole('tooltip')).toBeNull()
    })
  })
})
