import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, createRef, useState } from 'react'
import { TreeView, type TreeViewItem } from './tree-view.js'
import { DirectionProvider } from '../../lib/direction.js'

const documents: TreeViewItem[] = [
  {
    id: 'docs',
    label: 'Documents',
    children: [
      { id: '2025', label: '2025', children: [{ id: 'old', label: 'Old letters' }] },
      {
        id: '2026',
        label: '2026',
        children: [
          { id: 'labs', label: 'Lab reports' },
          { id: 'referrals', label: 'Referrals', disabled: true },
          { id: 'letters', label: 'Letters' },
        ],
      },
    ],
  },
  { id: 'images', label: 'Images' },
]

const permissions: TreeViewItem[] = [
  {
    id: 'orders',
    label: 'Orders',
    children: [
      { id: 'orders.view', label: 'View orders' },
      { id: 'orders.refund', label: 'Refund orders' },
    ],
  },
  {
    id: 'customers',
    label: 'Customers',
    children: [
      { id: 'customers.view', label: 'View customers' },
      { id: 'customers.edit', label: 'Edit customers' },
    ],
  },
]

const item = (name: string) => screen.getByRole('treeitem', { name })
const shown = () => screen.getAllByRole('treeitem').map((row) => row.textContent)

describe('TreeView', () => {
  it('shows the top level with levels, positions and closed parents', () => {
    render(<TreeView aria-label="Folders" items={documents} />)
    expect(screen.getByRole('tree', { name: 'Folders' })).toBeInTheDocument()
    expect(shown()).toEqual(['Documents', 'Images'])
    expect(item('Documents')).toHaveAttribute('aria-expanded', 'false')
    expect(item('Documents')).toHaveAttribute('aria-level', '1')
    expect(item('Documents')).toHaveAttribute('aria-setsize', '2')
    expect(item('Images')).toHaveAttribute('aria-posinset', '2')
    expect(item('Images')).not.toHaveAttribute('aria-expanded')
  })

  it('is one Tab stop that ↑ ↓ Home End move through, skipping a disabled item', async () => {
    const user = userEvent.setup()
    render(<TreeView aria-label="Folders" items={documents} defaultExpanded={['docs', '2026']} />)
    await user.tab()
    expect(item('Documents')).toHaveFocus()
    await user.keyboard('{End}')
    expect(item('Images')).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(item('Lab reports')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('Letters')).toHaveFocus()
    expect(item('Referrals')).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Home}')
    expect(item('Documents')).toHaveFocus()
    await user.tab()
    expect(document.body).toHaveFocus()
  })

  it('opens with →, moves to the first child with →, closes with ←, and moves to the parent with ←', async () => {
    const user = userEvent.setup()
    const onExpandedChange = vi.fn()
    render(<TreeView aria-label="Folders" items={documents} onExpandedChange={onExpandedChange} />)
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(item('Documents')).toHaveAttribute('aria-expanded', 'true')
    expect(item('Documents')).toHaveFocus()
    expect(onExpandedChange).toHaveBeenLastCalledWith(['docs'])
    expect(item('2025')).toHaveAttribute('aria-level', '2')
    await user.keyboard('{ArrowRight}')
    expect(item('2025')).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(item('Documents')).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(item('Documents')).toHaveAttribute('aria-expanded', 'false')
    expect(shown()).toEqual(['Documents', 'Images'])
  })

  it('opens and closes a parent with its chevron', async () => {
    const user = userEvent.setup()
    render(<TreeView aria-label="Folders" items={documents} />)
    await user.click(item('Documents').querySelector('[data-slot=tree-chevron]')!)
    expect(item('Documents')).toHaveAttribute('aria-expanded', 'true')
    await user.click(item('Documents').querySelector('[data-slot=tree-chevron]')!)
    expect(item('Documents')).toHaveAttribute('aria-expanded', 'false')
  })

  it('fades in only the children that just appeared', async () => {
    const user = userEvent.setup()
    render(<TreeView aria-label="Folders" items={documents} />)
    expect(item('Documents')).not.toHaveClass('animate-float-in')
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(item('2025')).toHaveClass('animate-float-in')
    expect(item('Documents')).not.toHaveClass('animate-float-in')
  })

  it('runs onAction on Enter and click, and selects one item in single mode', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onSelectedChange = vi.fn()
    render(
      <TreeView
        aria-label="Folders"
        items={documents}
        selectionMode="single"
        defaultSelected={['images']}
        defaultExpanded={['docs', '2026']}
        onAction={onAction}
        onSelectedChange={onSelectedChange}
      />,
    )
    expect(item('Images')).toHaveAttribute('aria-selected', 'true')
    await user.tab()
    expect(item('Images')).toHaveFocus()
    await user.keyboard('{ArrowUp}{Enter}')
    expect(onAction).toHaveBeenLastCalledWith('letters')
    expect(onSelectedChange).toHaveBeenLastCalledWith(['letters'])
    expect(item('Letters')).toHaveAttribute('aria-selected', 'true')
    expect(item('Images')).toHaveAttribute('aria-selected', 'false')
    await user.click(item('Lab reports'))
    expect(onAction).toHaveBeenLastCalledWith('labs')
    await user.click(item('Referrals'))
    expect(onAction).not.toHaveBeenCalledWith('referrals')
  })

  it('in multiple mode, checks a parent with all its children and shows a partly checked parent', async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    render(
      <TreeView
        aria-label="Permissions"
        items={permissions}
        selectionMode="multiple"
        defaultSelected={['orders.view']}
        defaultExpanded={['orders', 'customers']}
        onSelectedChange={onSelectedChange}
      />,
    )
    expect(screen.getByRole('tree')).toHaveAttribute('aria-multiselectable', 'true')
    expect(item('Orders')).toHaveAttribute('aria-checked', 'mixed')
    expect(item('View orders')).toHaveAttribute('aria-checked', 'true')
    expect(item('Customers')).toHaveAttribute('aria-checked', 'false')

    await user.click(item('Customers'))
    expect(onSelectedChange).toHaveBeenLastCalledWith(expect.arrayContaining(['orders.view', 'customers', 'customers.view', 'customers.edit']))
    expect(item('Edit customers')).toHaveAttribute('aria-checked', 'true')
    expect(item('Customers')).toHaveAttribute('aria-checked', 'true')

    item('Refund orders').focus()
    await user.keyboard(' ')
    expect(item('Orders')).toHaveAttribute('aria-checked', 'true')
    expect(onSelectedChange).toHaveBeenLastCalledWith(expect.arrayContaining(['orders', 'orders.view', 'orders.refund']))
    await user.keyboard('{ArrowUp}{ArrowUp} ')
    expect(item('Orders')).toHaveAttribute('aria-checked', 'false')
    expect(item('View orders')).toHaveAttribute('aria-checked', 'false')
    expect(onSelectedChange.mock.lastCall?.[0]).toEqual(expect.not.arrayContaining(['orders', 'orders.view', 'orders.refund']))
  })

  it('runs onAction on Enter in multiple mode without changing the checks', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onSelectedChange = vi.fn()
    render(<TreeView aria-label="Permissions" items={permissions} selectionMode="multiple" onAction={onAction} onSelectedChange={onSelectedChange} />)
    await user.tab()
    await user.keyboard('{Enter}')
    expect(onAction).toHaveBeenCalledWith('orders')
    expect(onSelectedChange).not.toHaveBeenCalled()
    expect(item('Orders')).toHaveAttribute('aria-checked', 'false')
  })

  it('leaves a disabled child as it is when its parent is checked', async () => {
    const user = userEvent.setup()
    render(
      <TreeView
        aria-label="Permissions"
        selectionMode="multiple"
        defaultExpanded={['orders']}
        items={[{ id: 'orders', label: 'Orders', children: [{ id: 'view', label: 'View' }, { id: 'refund', label: 'Refund', disabled: true }] }]}
      />,
    )
    await user.click(item('Orders'))
    expect(item('View')).toHaveAttribute('aria-checked', 'true')
    expect(item('Refund')).toHaveAttribute('aria-checked', 'false')
    expect(item('Orders')).toHaveAttribute('aria-checked', 'mixed')
    await user.click(item('Orders'))
    expect(item('View')).toHaveAttribute('aria-checked', 'false')
    expect(item('Orders')).toHaveAttribute('aria-checked', 'false')
  })

  it('loads children on demand, shows a loading row, then an error with Retry', async () => {
    const user = userEvent.setup()
    const onLoadChildren = vi.fn()
    function Lazy() {
      const [state, setState] = useState<'idle' | 'error' | 'done'>('idle')
      const items: TreeViewItem[] = [
        {
          id: 'archive',
          label: 'Archive',
          hasChildren: true,
          error: state === 'error',
          children: state === 'done' ? [{ id: 'a1', label: 'Scan 2019' }] : undefined,
        },
      ]
      return (
        <>
          <TreeView
            aria-label="Folders"
            items={items}
            onLoadChildren={(id) => {
              onLoadChildren(id)
              if (state === 'error') setState('idle')
            }}
          />
          <button type="button" onClick={() => setState('error')}>Fail</button>
          <button type="button" onClick={() => setState('done')}>Arrive</button>
        </>
      )
    }
    render(<Lazy />)
    expect(item('Archive')).toHaveAttribute('aria-expanded', 'false')
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(onLoadChildren).toHaveBeenCalledWith('archive')
    const loading = screen.getByRole('treeitem', { name: /Loading/ })
    expect(loading).toHaveAttribute('aria-disabled', 'true')
    expect(loading).toHaveAttribute('aria-level', '2')

    await user.click(screen.getByRole('button', { name: 'Fail' }))
    const error = screen.getByRole('treeitem', { name: /Could not load/ })
    expect(within(error).getByText('Retry')).toBeInTheDocument()
    error.focus()
    await user.keyboard('{Enter}')
    expect(onLoadChildren).toHaveBeenCalledTimes(2)
    expect(screen.getByRole('treeitem', { name: /Loading/ })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Arrive' }))
    expect(item('Scan 2019')).toHaveClass('animate-float-in')
  })

  it('announces a loading row in a polite status outside the tree, and empties it when the children arrive', () => {
    const lazy = (children?: TreeViewItem[]) => (
      <TreeView aria-label="Folders" items={[{ id: 'archive', label: 'Archive', hasChildren: true, children }]} defaultExpanded={['archive']} labels={{ loading: 'Loading archive' }} />
    )
    const { rerender } = render(lazy())
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Loading archive')
    expect(screen.getByRole('tree')).not.toContainElement(status)
    rerender(lazy([{ id: 'a1', label: 'Scan 2019' }]))
    expect(screen.getByRole('status')).toBe(status)
    expect(status).toBeEmptyDOMElement()
  })

  it('requires an accessible name for the tree', () => {
    // @ts-expect-error a tree without aria-label or aria-labelledby does not compile
    render(<TreeView items={documents} />)
  })

  it('keeps focus on the parent when Retry runs from the keyboard', async () => {
    const user = userEvent.setup()
    function Lazy() {
      const [error, setError] = useState(true)
      return <TreeView aria-label="Folders" items={[{ id: 'archive', label: 'Archive', hasChildren: true, error }]} defaultExpanded={['archive']} onLoadChildren={() => setError(false)} />
    }
    render(<Lazy />)
    screen.getByRole('treeitem', { name: /Could not load/ }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('treeitem', { name: /Loading/ })).toBeInTheDocument()
    expect(item('Archive')).toHaveFocus()
  })

  it('does not run onAction on Space in single mode', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onSelectedChange = vi.fn()
    render(<TreeView aria-label="Folders" items={documents} selectionMode="single" onAction={onAction} onSelectedChange={onSelectedChange} />)
    await user.tab()
    await user.keyboard('{ArrowDown} ')
    expect(onSelectedChange).toHaveBeenLastCalledWith(['images'])
    expect(onAction).not.toHaveBeenCalled()
  })

  it('checks the children that arrive under a parent that was checked before they loaded', async () => {
    const user = userEvent.setup()
    function Lazy() {
      const [loaded, setLoaded] = useState(false)
      const items: TreeViewItem[] = [
        { id: 'archive', label: 'Archive', hasChildren: true, children: loaded ? [{ id: 'a1', label: 'Scan 2019' }, { id: 'a2', label: 'Scan 2020' }] : undefined },
      ]
      return (
        <>
          <TreeView aria-label="Folders" items={items} selectionMode="multiple" defaultExpanded={['archive']} />
          <button type="button" onClick={() => setLoaded(true)}>Arrive</button>
        </>
      )
    }
    render(<Lazy />)
    await user.click(item('Archive'))
    await user.click(screen.getByRole('button', { name: 'Arrive' }))
    expect(item('Archive')).toHaveAttribute('aria-checked', 'true')
    expect(item('Scan 2019')).toHaveAttribute('aria-checked', 'true')
    expect(item('Scan 2020')).toHaveAttribute('aria-checked', 'true')
  })

  it('keeps focus on the parent when its chevron closes it with focus inside', async () => {
    const user = userEvent.setup()
    render(<TreeView aria-label="Folders" items={documents} defaultExpanded={['docs']} />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(item('2025')).toHaveFocus()
    await act(async () => {
      await user.click(item('Documents').querySelector('[data-slot=tree-chevron]')!)
    })
    expect(item('Documents')).toHaveFocus()
  })

  it('shows the empty state with no items, and words from labels', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<TreeView aria-label="Folders" items={[]} empty={<p>No folders yet</p>} />)
    expect(screen.getByText('No folders yet')).toBeInTheDocument()
    rerender(
      <TreeView
        aria-label="Ordner"
        items={[{ id: 'x', label: 'Archiv', hasChildren: true, error: true }]}
        labels={{ error: 'Konnte nicht laden.', retry: 'Erneut versuchen' }}
      />,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('treeitem', { name: /Konnte nicht laden/ })).toHaveTextContent('Erneut versuchen')
  })

  it('shrinks the indent below 480px of its own width and truncates long labels', () => {
    render(<TreeView aria-label="Folders" items={documents} defaultExpanded={['docs']} />)
    expect(document.querySelector('[data-slot=tree-view]')).toHaveClass('@container')
    expect(item('2025')).toHaveClass('[--tree-indent:--spacing(4)]', '@max-[480px]:[--tree-indent:--spacing(3)]')
    expect(item('2025').querySelector('[data-slot=tree-label]')).toHaveClass('truncate')
  })
})

describe('TreeView in right-to-left', () => {
  const renderRtl = () =>
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <TreeView aria-label="Folders" items={documents} defaultExpanded={['docs']} />
        </div>
      </DirectionProvider>,
    )

  it('opens and moves into a parent with ←, closes and moves out with →', async () => {
    const user = userEvent.setup()
    renderRtl()
    await user.click(item('2026'))
    await user.keyboard('{ArrowLeft}')
    expect(item('2026')).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{ArrowLeft}')
    expect(item('Lab reports')).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(item('2026')).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(item('2026')).toHaveAttribute('aria-expanded', 'false')
  })

  it('mirrors the chevron', () => {
    renderRtl()
    expect(item('2026').querySelector('[data-slot=tree-chevron] svg')).toHaveClass('rtl:rotate-180')
  })
})

describe('TreeView review fixes', () => {
  it('does not open a disabled parent with its chevron, as the keyboard cannot', async () => {
    const user = userEvent.setup()
    render(<TreeView aria-label="Files" items={[{ id: 'locked', label: 'Locked', disabled: true, children: [{ id: 'inner', label: 'Inner' }] }]} />)
    await user.click(item('Locked').querySelector('[data-slot=tree-chevron]')!)
    expect(item('Locked')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('treeitem', { name: 'Inner' })).toBeNull()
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
      render(<TreeView aria-label="Files" items={[{ id: 'long', label: 'A very long file name' }]} />)
      await user.tab()
      const row = item('A very long file name')
      expect(row).toHaveFocus()
      wide = true
      act(() => observers.filter((observer) => observer.elements.length > 0).forEach((observer) => observer.callback([], {} as ResizeObserver)))
      expect(item('A very long file name')).toBe(row)
      expect(row).toHaveFocus()
      await user.hover(row)
      expect(await screen.findByRole('tooltip')).toHaveTextContent('A very long file name')
      expect(row).not.toHaveAccessibleDescription()
    })

    it('observes its label and stops observing on unmount', () => {
      const { unmount } = render(<TreeView aria-label="Files" items={[{ id: 'long', label: 'A very long file name' }]} />)
      const mine = observers.filter((observer) => observer.elements.some((element) => element.textContent === 'A very long file name'))
      expect(mine).toHaveLength(1)
      unmount()
      expect(mine[0]?.disconnected).toBe(true)
    })

    it('leaves no dangling description on a row that does not truncate', async () => {
      const user = userEvent.setup()
      render(<TreeView aria-label="Files" items={[{ id: 'short', label: 'Short' }]} />)
      await user.tab()
      expect(item('Short')).toHaveFocus()
      expect(item('Short')).not.toHaveAttribute('aria-describedby')
      expect(screen.queryByRole('tooltip')).toBeNull()
    })
  })

  it('gives the chevron of a disabled parent no title', () => {
    render(<TreeView aria-label="Files" items={[{ id: 'locked', label: 'Locked', disabled: true, children: [{ id: 'inner', label: 'Inner' }] }, { id: 'open', label: 'Open', children: [{ id: 'x', label: 'X' }] }]} />)
    expect(item('Locked').querySelector('[data-slot=tree-chevron]')).not.toHaveAttribute('title')
    expect(item('Open').querySelector('[data-slot=tree-chevron]')).toHaveAttribute('title', 'Expand')
  })
})

describe('TreeView name and state for assistive tech', () => {
  it('is a tree named by aria-label, and a parent reports expanded and its level', () => {
    render(<TreeView aria-label="Folders" items={documents} defaultExpanded={['docs']} />)
    expect(screen.getByRole('tree', { name: 'Folders' })).toBeInTheDocument()
    expect(item('Documents')).toHaveAttribute('aria-expanded', 'true')
    expect(item('2025')).toHaveAttribute('aria-level', '2')
    expect(item('Images')).not.toHaveAttribute('aria-expanded')
  })
})

describe('TreeView consumer ref and handlers', () => {
  async function arrowDown(props: Partial<Pick<ComponentProps<'div'>, 'ref' | 'onKeyDown' | 'onFocus'>>) {
    const user = userEvent.setup()
    render(<TreeView aria-label="Folders" items={documents} {...props} />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
  }

  it('sets a consumer ref and keeps arrow-key navigation', async () => {
    const ref = createRef<HTMLDivElement>()
    await arrowDown({ ref })
    expect(ref.current).toBe(screen.getByRole('tree', { name: 'Folders' }))
    expect(item('Images')).toHaveFocus()
  })

  it('calls a consumer callback ref', async () => {
    const ref = vi.fn()
    await arrowDown({ ref })
    expect(ref).toHaveBeenCalledWith(screen.getByRole('tree', { name: 'Folders' }))
    expect(item('Images')).toHaveFocus()
  })

  it('runs a stable callback ref once across renders, and its cleanup on unmount', async () => {
    const cleanup = vi.fn()
    const ref = vi.fn(() => cleanup)
    const user = userEvent.setup()
    const { unmount } = render(<TreeView aria-label="Folders" items={documents} ref={ref} />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(item('Images')).toHaveFocus()
    expect(ref).toHaveBeenCalledOnce()
    expect(cleanup).not.toHaveBeenCalled()
    unmount()
    expect(cleanup).toHaveBeenCalledOnce()
  })

  it('calls a consumer onKeyDown and keeps arrow-key navigation', async () => {
    const onKeyDown = vi.fn()
    await arrowDown({ onKeyDown })
    expect(onKeyDown).toHaveBeenCalledOnce()
    expect(item('Images')).toHaveFocus()
  })

  it('leaves a key alone when the consumer onKeyDown prevents it', async () => {
    await arrowDown({ onKeyDown: (event) => event.preventDefault() })
    expect(item('Documents')).toHaveFocus()
  })

  it('calls a consumer onFocus and keeps the focused item as the Tab stop', () => {
    const onFocus = vi.fn()
    render(<TreeView aria-label="Folders" items={documents} onFocus={onFocus} />)
    act(() => item('Images').focus())
    expect(onFocus).toHaveBeenCalled()
    expect(item('Images')).toHaveAttribute('tabindex', '0')
    expect(item('Documents')).toHaveAttribute('tabindex', '-1')
  })
})
