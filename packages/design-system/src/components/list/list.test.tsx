import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps, createRef, type MouseEvent, type ReactNode, useEffect, useState } from 'react'
import { DropdownMenuItem } from '../dropdown-menu/dropdown-menu.js'
import { List, ListItem } from './list.js'
import { MediaThumbnail } from '../media-thumbnail/media-thumbnail.js'
import { DirectionProvider } from '../../lib/direction.js'

const apps = ['Slack', 'Google Drive', 'Stripe']

function Apps() {
  const [connected, setConnected] = useState(apps)
  return (
    <>
      <List aria-label="Connected apps" empty={<p>No apps connected</p>}>
        {connected.map((app) => (
          <ListItem
            key={app}
            id={app}
            title={app}
            description="Connected"
            actionsLabel={`Actions for ${app}`}
            actions={<DropdownMenuItem onSelect={() => setConnected((all) => all.filter((item) => item !== app))}>Disconnect</DropdownMenuItem>}
          />
        ))}
      </List>
      <button type="button" onClick={() => setConnected((all) => all.slice(1))}>Remove first</button>
    </>
  )
}

describe('List', () => {
  it('shows display items as a list that takes no focus', () => {
    render(<List aria-label="Files"><ListItem id="a" title="Contract.pdf" description="2 MB" /><ListItem id="b" title="Invoice.pdf" /></List>)
    const items = within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(document.querySelector('[data-slot=list] [tabindex]')).toBeNull()
  })

  it('is one Tab stop of links that the arrow keys, Home and End move between', async () => {
    const user = userEvent.setup()
    render(
      <List aria-label="To review">
        <ListItem id="returns" title="Returns" href="#returns" trailing="7" />
        <ListItem id="reviews" title="Reviews to answer" href="#reviews" trailing="2" />
        <ListItem id="refunds" title="Refunds" href="#refunds" trailing="1" />
      </List>,
    )
    await user.tab()
    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveFocus()
    expect(links[0]).toHaveAttribute('href', '#returns')
    await user.keyboard('{ArrowDown}')
    expect(links[1]).toHaveFocus()
    await user.keyboard('{End}')
    expect(links[2]).toHaveFocus()
    await user.keyboard('{Home}')
    expect(links[0]).toHaveFocus()
    await user.tab()
    expect(document.body).toHaveFocus()
  })

  it('moves into the item’s actions with → and back with ←', async () => {
    const user = userEvent.setup()
    render(<Apps />)
    await user.tab()
    const firstRow = document.querySelector('[data-slot=list-row]')
    expect(firstRow).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Actions for Slack' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(firstRow).toHaveFocus()
    await user.keyboard('{ArrowRight}{Enter}')
    expect(await screen.findByRole('menuitem', { name: 'Disconnect' })).toBeInTheDocument()
  })

  it('selects several items by click and Space, with a checkbox look', async () => {
    const user = userEvent.setup()
    const onSelectedChange = vi.fn()
    render(
      <List aria-label="Notify" selectionMode="multiple" defaultSelected={['anna']} onSelectedChange={onSelectedChange}>
        <ListItem id="anna" title="Anna Hahn" />
        <ListItem id="chidi" title="Chidi Okafor" />
      </List>,
    )
    expect(screen.getByRole('listbox', { name: 'Notify' })).toHaveAttribute('aria-multiselectable', 'true')
    await user.click(screen.getByRole('option', { name: /Chidi Okafor/ }))
    expect(onSelectedChange).toHaveBeenLastCalledWith(['anna', 'chidi'])
    await user.keyboard('{ArrowUp} ')
    expect(onSelectedChange).toHaveBeenLastCalledWith(['chidi'])
    expect(screen.getByRole('option', { name: /Chidi Okafor/ }).querySelector('[data-slot=list-check]')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Anna Hahn/ }).querySelector('[data-slot=list-check]')).toBeNull()
  })

  it('keeps one item in single mode, starts focus on it, and selects with Enter', async () => {
    const user = userEvent.setup()
    render(
      <List aria-label="Repeat" selectionMode="single" defaultSelected={['monthly']}>
        <ListItem id="weekly" title="Weekly" />
        <ListItem id="monthly" title="Monthly" />
      </List>,
    )
    await user.tab()
    expect(screen.getByRole('option', { name: /Monthly/ })).toHaveFocus()
    await user.keyboard('{ArrowUp}{Enter}')
    expect(screen.getByRole('option', { name: /Weekly/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('option', { name: /Monthly/ })).toHaveAttribute('aria-selected', 'false')
  })

  it('skips a disabled item', async () => {
    const user = userEvent.setup()
    render(
      <List aria-label="Repeat" selectionMode="single">
        <ListItem id="a" title="Daily" />
        <ListItem id="b" title="Hourly" disabled />
        <ListItem id="c" title="Weekly" />
      </List>,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: /Weekly/ })).toHaveFocus()
  })

  it('fades a removed item out before it leaves', async () => {
    const user = userEvent.setup()
    render(<Apps />)
    await user.click(screen.getByRole('button', { name: 'Remove first' }))
    const leaving = document.querySelector('[data-item-id=Slack]')
    expect(leaving).toHaveClass('animate-float-out')
    expect(leaving).toHaveAttribute('aria-hidden', 'true')
    await act(() => new Promise((resolve) => setTimeout(resolve, 250)))
    expect(document.querySelector('[data-item-id=Slack]')).toBeNull()
  })

  it('moves focus to the next item, not the previous, when a middle item is removed', async () => {
    const user = userEvent.setup()
    function Middle() {
      const [items, setItems] = useState(['Slack', 'Google Drive', 'Stripe'])
      return (
        <>
          <List aria-label="Apps">{items.map((app) => <ListItem key={app} id={app} title={app} href={`#${app}`} />)}</List>
          <button type="button" onClick={() => setItems((all) => all.filter((app) => app !== 'Google Drive'))}>Remove Drive</button>
        </>
      )
    }
    render(<Middle />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('link', { name: 'Google Drive' })).toHaveFocus()
    await act(() => {
      screen.getByRole('button', { name: 'Remove Drive' }).click()
    })
    expect(screen.getByRole('link', { name: 'Stripe' })).toHaveFocus()
  })

  it('moves focus to the next item after removing one from its ⋯ menu', async () => {
    const user = userEvent.setup()
    render(<Apps />)
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowRight}{Enter}')
    await user.click(await screen.findByRole('menuitem', { name: 'Disconnect' }))
    await waitFor(() => expect(document.querySelector('[data-item-id=Stripe] [data-slot=list-row]')).toHaveFocus())
  })

  it('renders a router link as the row with asChild, with the same content and keys as an href row', async () => {
    const user = userEvent.setup()
    const go = vi.fn((event: MouseEvent) => event.preventDefault())
    const RouterLink = ({ to, ...props }: ComponentProps<'a'> & { to: string }) => <a href={to} onClick={go} {...props} />
    render(
      <List aria-label="Questions">
        <ListItem id="a" asChild title="What is a closure?" description="JavaScript" trailing="Easy"><RouterLink to="/question/a" /></ListItem>
        <ListItem id="b" asChild title="What is hoisting?"><RouterLink to="/question/b" /></ListItem>
        <ListItem id="c" asChild disabled title="Locked"><RouterLink to="/question/c" /></ListItem>
      </List>,
    )
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(2)
    expect(links[0]).toHaveTextContent('What is a closure?JavaScriptEasy')
    expect(links[0]).toHaveAttribute('href', '/question/a')
    await user.tab()
    expect(links[0]).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(links[1]).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(go).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Locked')).toBeInTheDocument()
  })

  it('marks rows that open something with an arrow, hidden from assistive tech, and no other rows', () => {
    render(
      <List aria-label="Mixed">
        <ListItem id="link" title="Opens" href="#a" trailing="7" />
        <ListItem id="router" title="Opens too" asChild><a href="#b" /></ListItem>
        <ListItem id="menu" title="Has a menu" href="#c" actions={<DropdownMenuItem>Remove</DropdownMenuItem>} />
        <ListItem id="off" title="Locked" href="#d" disabled />
        <ListItem id="plain" title="Plain" />
      </List>,
    )
    const arrows = [...document.querySelectorAll('[data-slot=list-arrow]')]
    expect(arrows.map((arrow) => arrow.closest('[data-item-id]')?.getAttribute('data-item-id'))).toEqual(['link', 'router'])
    expect(arrows.every((arrow) => arrow.getAttribute('aria-hidden') === 'true')).toBe(true)
    expect(arrows[0]).toHaveClass('rtl:rotate-180')
    expect(screen.getByRole('link', { name: 'Opens7' })).toBeInTheDocument()
  })

  it('lets a long description take a second line', () => {
    render(<List aria-label="Sessions"><ListItem id="a" title="Written test" description="23 multiple choice, 3 coding" /></List>)
    expect(screen.getByText('23 multiple choice, 3 coding')).toHaveClass('line-clamp-2')
  })

  it('keeps the trailing content in the title column, so it lines up under the title on narrow screens', () => {
    render(<List aria-label="To review"><ListItem id="a" title="Returns" leading={<svg data-testid="icon" />} trailing="7" /></List>)
    const column = screen.getByText('7').parentElement
    expect(column).toContainElement(screen.getByText('Returns'))
    expect(column).not.toContainElement(document.querySelector('[data-testid=icon]') as HTMLElement | null)
    expect(column).toHaveClass('@max-[480px]:flex-col')
  })

  it('lets a long title take a second line instead of cutting it at one', () => {
    render(<List aria-label="Questions"><ListItem id="a" title="A long question" description="JavaScript" /></List>)
    expect(screen.getByText('A long question')).toHaveClass('line-clamp-2')
    expect(screen.getByText('A long question')).not.toHaveClass('truncate')
  })

  it('still moves focus to the next item when the page is too slow to close the menu before the removed item is gone', async () => {
    const user = userEvent.setup()
    function SlowPage() {
      const [connected, setConnected] = useState(apps)
      useEffect(() => {
        const until = performance.now() + 300
        while (connected.length < apps.length && performance.now() < until);
      }, [connected])
      return (
        <List aria-label="Connected apps">
          {connected.map((app) => (
            <ListItem key={app} id={app} title={app} actions={<DropdownMenuItem onSelect={() => setConnected((all) => all.filter((item) => item !== app))}>Disconnect</DropdownMenuItem>} />
          ))}
        </List>
      )
    }
    render(<SlowPage />)
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowRight}{Enter}')
    await user.click(await screen.findByRole('menuitem', { name: 'Disconnect' }))
    await waitFor(() => expect(screen.queryByText('Google Drive')).not.toBeInTheDocument())
    await waitFor(() => expect(document.querySelector('[data-item-id=Stripe] [data-slot=list-row]')).toHaveFocus())
  })

  it('moves focus to the empty state after removing the last item from its ⋯ menu', async () => {
    const user = userEvent.setup()
    function LastOne() {
      const [connected, setConnected] = useState(true)
      return (
        <List aria-label="Apps" empty={<p>No apps connected</p>}>
          {connected && <ListItem id="slack" title="Slack" actions={<DropdownMenuItem onSelect={() => setConnected(false)}>Disconnect</DropdownMenuItem>} />}
        </List>
      )
    }
    render(<LastOne />)
    await user.tab()
    await user.keyboard('{ArrowRight}{Enter}')
    await user.click(await screen.findByRole('menuitem', { name: 'Disconnect' }))
    await waitFor(() => expect(screen.getByText('No apps connected').closest('[data-slot=list-empty]')).toHaveFocus())
  })

  it('moves focus to the empty state when the last focused item is removed', async () => {
    const user = userEvent.setup()
    function One() {
      const [items, setItems] = useState(['Slack'])
      return (
        <>
          <List aria-label="Apps" empty={<p>No apps connected</p>}>
            {items.map((app) => <ListItem key={app} id={app} title={app} href={`#${app}`} />)}
          </List>
          <button type="button" onClick={() => setItems([])}>Remove all</button>
        </>
      )
    }
    render(<One />)
    await user.tab()
    await act(() => {
      screen.getByRole('button', { name: 'Remove all' }).click()
    })
    expect(screen.getByText('No apps connected').closest('[data-slot=list-empty]')).toHaveFocus()
  })

  it('moves focus to the next item when the focused one is removed', async () => {
    const user = userEvent.setup()
    render(<Apps />)
    await user.tab()
    expect(document.querySelector('[data-item-id=Slack] [data-slot=list-row]')).toHaveFocus()
    await act(() => {
      screen.getByRole('button', { name: 'Remove first' }).click()
    })
    expect(document.querySelector('[data-item-id="Google Drive"] [data-slot=list-row]')).toHaveFocus()
  })

  it('has loading, empty and Show more', async () => {
    const user = userEvent.setup()
    const onShowMore = vi.fn()
    const { rerender } = render(<List aria-label="Apps" loading>{null}</List>)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    rerender(<List aria-label="Apps" empty={<p>No apps connected</p>}>{null}</List>)
    expect(screen.getByText('No apps connected')).toBeInTheDocument()
    rerender(<List aria-label="Apps" onShowMore={onShowMore}><ListItem id="a" title="Slack" /></List>)
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    expect(onShowMore).toHaveBeenCalledOnce()
    rerender(<List aria-label="Apps" onShowMore={onShowMore} showingMore><ListItem id="a" title="Slack" /></List>)
    expect(screen.getByRole('button', { name: /Show more/ })).toHaveAttribute('aria-busy', 'true')
  })

})

describe('List in right-to-left', () => {
  it('moves into the actions with ← and back with →', async () => {
    const user = userEvent.setup()
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <List aria-label="Apps">
            <ListItem id="slack" title="Slack" actionsLabel="Actions for Slack" actions={<DropdownMenuItem>Disconnect</DropdownMenuItem>} />
          </List>
        </div>
      </DirectionProvider>,
    )
    await user.tab()
    const row = document.querySelector('[data-slot=list-row]')
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('button', { name: 'Actions for Slack' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(row).toHaveFocus()
  })
})

describe('List pointer focus', () => {
  it('returns to the clicked item after Tab away and Shift+Tab back', async () => {
    const user = userEvent.setup()
    render(
      <>
        <List aria-label="To review">
          <ListItem id="returns" title="Returns" href="#returns" />
          <ListItem id="reviews" title="Reviews to answer" href="#reviews" />
          <ListItem id="refunds" title="Refunds" href="#refunds" />
        </List>
        <button type="button">After</button>
      </>,
    )
    await user.click(screen.getByRole('link', { name: 'Refunds' }))
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('link', { name: 'Refunds' })).toHaveFocus()
  })
})

describe('List named by a heading', () => {
  it('gives aria-labelledby to the listbox, not the wrapper', () => {
    render(<><h2 id="h">Plans</h2><List aria-labelledby="h" selectionMode="single"><ListItem id="a" title="Starter" /></List></>)
    expect(screen.getByRole('listbox', { name: 'Plans' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot=list]')).not.toHaveAttribute('aria-labelledby')
  })
})

describe('List Show more focus', () => {
  function Paged({ link = true, last = true, empty = false }: { link?: boolean; last?: boolean; empty?: boolean }) {
    const [ids, setIds] = useState(['One'])
    const [done, setDone] = useState(false)
    const more = () => {
      if (!empty) setIds((all) => [...all, `Item ${all.length + 1}`])
      setDone(last)
    }
    return (
      <List aria-label="Files" onShowMore={done ? undefined : more}>
        {ids.map((id) => <ListItem key={id} id={id} title={id} href={link ? `#${id}` : undefined} />)}
      </List>
    )
  }

  it('moves focus to the first new item when the button leaves', async () => {
    const user = userEvent.setup()
    render(<Paged />)
    screen.getByRole('button', { name: 'Show more' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Item 2' })).toHaveFocus()
  })

  it('moves focus to the first new row of a static list', async () => {
    const user = userEvent.setup()
    render(<Paged link={false} />)
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    expect(screen.getAllByRole('listitem')[1]).toHaveFocus()
  })

  it('keeps focus in the list when the last page is empty', async () => {
    const user = userEvent.setup()
    render(<Paged empty />)
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    expect(screen.getByRole('link', { name: 'One' })).toHaveFocus()
  })

  it('does not take focus from a control the person moved to while the page loaded', async () => {
    const user = userEvent.setup()
    const view = (ids: string[], done = false) => (
      <>
        <button type="button">Elsewhere</button>
        <List aria-label="Files" onShowMore={done ? undefined : () => {}}>{ids.map((id) => <ListItem key={id} id={id} title={id} href={`#${id}`} />)}</List>
      </>
    )
    const { rerender } = render(view(['One']))
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    rerender(view(['One', 'Two'], true))
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })
})

describe('List focus recovery edges', () => {
  const view = (ids: string[], done = false, disabled: string[] = []) => (
    <div tabIndex={-1} role="dialog" aria-label="Panel">
      <List aria-label="Files" selectionMode="single" onShowMore={done ? undefined : () => {}}>
        {ids.map((id) => <ListItem key={id} id={id} title={id} disabled={disabled.includes(id)} />)}
      </List>
    </div>
  )

  it('recovers focus that a dialog moved to itself when the button left', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view(['One']))
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    screen.getByRole('dialog').focus()
    rerender(view(['One', 'Two'], true))
    expect(screen.getByRole('option', { name: 'Two' })).toHaveFocus()
  })

  it('does not pull focus off a row the person moved to while the page loaded', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view(['One']))
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    screen.getByRole('option', { name: 'One' }).focus()
    rerender(view(['One', 'Two'], true))
    expect(screen.getByRole('option', { name: 'One' })).toHaveFocus()
  })

  it('goes to the last enabled item when the new page is all disabled', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view(['One']))
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    rerender(view(['One', 'Two'], true, ['Two']))
    expect(screen.getByRole('option', { name: 'One' })).toHaveFocus()
    expect(screen.getByRole('option', { name: 'Two' })).not.toHaveAttribute('tabindex')
  })

  it('keeps a disabled option that had to take focus out of the arrow keys', async () => {
    const user = userEvent.setup()
    const { rerender } = render(view(['One'], false, ['One']))
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    rerender(view(['One', 'Two'], true, ['One', 'Two']))
    rerender(view(['One', 'Two', 'Three'], true, ['One', 'Two']))
    screen.getByRole('option', { name: 'Three' }).focus()
    await user.keyboard('{Home}')
    expect(screen.getByRole('option', { name: 'Three' })).toHaveFocus()
  })

  it('still picks with Space when the consumer passes a ref', async () => {
    const user = userEvent.setup()
    render(<List ref={() => {}} aria-label="People" selectionMode="multiple"><ListItem id="a" title="Lena" /></List>)
    await user.tab()
    await user.keyboard(' ')
    expect(screen.getByRole('option', { name: 'Lena' })).toHaveAttribute('aria-selected', 'true')
  })

  it('shows the focus ring on a static row that takes focus', async () => {
    const user = userEvent.setup()
    const files = (ids: string[], done = false) => (
      <List aria-label="Files" onShowMore={done ? undefined : () => {}}>{ids.map((id) => <ListItem key={id} id={id} title={id} />)}</List>
    )
    const { rerender } = render(files(['One']))
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    rerender(files(['One', 'Two'], true))
    expect(screen.getAllByRole('listitem')[1]).toHaveFocus()
    expect(screen.getAllByRole('listitem')[1]).toHaveClass('focus-visible:ring-2')
  })
})

describe('List with a ref from its parent', () => {
  it.each([['an undefined ref', undefined], ['a ref object', createRef<HTMLDivElement>()]])('keeps its arrow keys with %s', async (_case, ref) => {
    const user = userEvent.setup()
    render(
      <List ref={ref} aria-label="Queues">
        <ListItem id="returns" title="Returns" href="#returns" />
        <ListItem id="refunds" title="Refunds" href="#refunds" />
      </List>,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(screen.getAllByRole('link')[1]).toHaveFocus()
    if (ref) expect(ref.current).toHaveAttribute('data-slot', 'list')
  })
})

describe('List with thumbnails', () => {
  const thumb = <MediaThumbnail src="a.jpg" play text="26 s" />

  it('leaves the thumbnail’s mark out of the size and colour it gives leading icons', () => {
    render(<List aria-label="Clips"><ListItem id="a" title="Cleaning" leading={thumb} /></List>)
    const leading = document.querySelector('[data-slot=list-leading]')
    expect(leading).toHaveClass('[&_svg:not([data-slot=media-thumbnail]_svg)]:size-4', '[&_svg:not([data-slot=media-thumbnail]_svg)]:text-fg-muted')
    expect(leading).not.toHaveClass('[&_svg]:size-4')
  })

  it.each([['16/9', 'aspect-video'], ['1/1', 'aspect-square']] as const)('draws loading rows like %s thumbnails', (shape, shapeClass) => {
    render(<List aria-label="Clips" loading loadingThumbnail={shape}>{null}</List>)
    const first = document.querySelector('[data-slot=skeleton]')
    expect(first).toHaveClass('w-16', shapeClass)
    expect(first).not.toHaveClass('rounded-full')
  })

  it('keeps the round loading mark without loadingThumbnail', () => {
    render(<List aria-label="Apps" loading>{null}</List>)
    expect(document.querySelector('[data-slot=skeleton]')).toHaveClass('size-7', 'rounded-full')
  })

  type Row = { link?: boolean; menu?: boolean; leading?: ReactNode }
  const rows = ({ link = true, menu = false, leading = thumb }: Row) => (
    <List aria-label="Clips">
      <ListItem id="a" title="First" href="#a" leading={thumb} />
      <ListItem
        id="b"
        title="Second"
        leading={leading}
        href={link ? '#b' : undefined}
        actionsLabel="Actions for Second"
        actions={menu ? <DropdownMenuItem>Retry</DropdownMenuItem> : undefined}
      />
    </List>
  )
  const second = () => document.querySelector('[data-item-id=b]') as HTMLElement

  it('keeps focus on a row that loses its link', () => {
    const { rerender } = render(rows({}))
    screen.getByRole('link', { name: 'Second' }).focus()
    rerender(rows({ link: false }))
    expect(second()).toHaveFocus()
  })

  it('moves focus to the row when its ⋯ button leaves', () => {
    const { rerender } = render(rows({ menu: true }))
    screen.getByRole('button', { name: 'Actions for Second' }).focus()
    rerender(rows({ menu: false }))
    expect(screen.getByRole('link', { name: 'Second' })).toHaveFocus()
  })

  it('keeps focus on a row that loses its link from its own ⋯ menu', async () => {
    const user = userEvent.setup()
    function Remove() {
      const [gone, setGone] = useState(false)
      return (
        <List aria-label="Clips">
          <ListItem id="b" title="Second" leading={thumb} href={gone ? undefined : '#b'} actions={gone ? undefined : <DropdownMenuItem onSelect={() => setGone(true)}>Delete</DropdownMenuItem>} />
        </List>
      )
    }
    render(<Remove />)
    await user.tab()
    await user.keyboard('{ArrowRight}{Enter}')
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(second()).toHaveFocus()
  })

  function Retried() {
    const [busy, setBusy] = useState(false)
    return (
      <>
        <p>Page text</p>
        <List aria-label="Clips">
          <ListItem id="b" title="Second" leading={thumb} actionsLabel="Actions for Second" actions={busy ? undefined : <DropdownMenuItem onSelect={() => setBusy(true)}>Retry</DropdownMenuItem>} />
        </List>
      </>
    )
  }

  it('keeps focus on a row whose ⋯ menu is the first thing a pointer touches', async () => {
    const user = userEvent.setup()
    render(<Retried />)
    await user.click(screen.getByRole('button', { name: 'Actions for Second' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Retry' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(second()).toHaveFocus()
  })

  it('does not pull focus back to a row the person has left', async () => {
    const user = userEvent.setup()
    const { rerender } = render(rows({}))
    screen.getByRole('link', { name: 'Second' }).focus()
    await user.click(document.body)
    expect(document.body).toHaveFocus()
    rerender(rows({ link: false }))
    expect(document.body).toHaveFocus()
  })

  it('keeps focus on a row with no thumbnail too', () => {
    const { rerender } = render(rows({ leading: <svg /> }))
    screen.getByRole('link', { name: 'Second' }).focus()
    rerender(rows({ leading: <svg />, link: false }))
    expect(second()).toHaveFocus()
  })
})
