import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode, Suspense, use, useEffect, useState } from 'react'
import { Command, type CommandProps } from './command.js'
import { matchScore } from './match.js'

const reveal = vi.fn()
beforeEach(() => {
  reveal.mockClear()
  Element.prototype.scrollIntoView = function (this: Element) {
    reveal(this.closest('[hidden]') ? 'hidden' : this.textContent)
  }
})

function Searched({ children, ...props }: Partial<CommandProps>) {
  const [search, setSearch] = useState('')
  return (
    <Command label="Find" search={search} filter={(value, typed, keywords) => Math.max(...[value, ...keywords].map((text) => matchScore(text, typed)))} {...props}>
      <Command.Input onValueChange={setSearch} />
      <Command.List label="Find">{children}</Command.List>
    </Command>
  )
}
const Row = ({ name, onSelect, keep }: { name: string; onSelect?: () => void; keep?: boolean }) => <Command.Item value={name} onSelect={onSelect} keep={keep}>{name}</Command.Item>
const names = () => screen.queryAllByRole('option').map((option) => option.textContent)
const highlighted = () => screen.queryAllByRole('option', { selected: true }).map((option) => option.textContent)
const search = () => screen.getByRole('combobox')

describe('Command', () => {
  it('keeps what the product put in the list mounted while people search', async () => {
    const mounted = vi.fn()
    function Recent() {
      const [all, setAll] = useState(false)
      useEffect(mounted, [])
      return <>{['Alpha', ...(all ? ['Atlas'] : [])].map((name) => <Row key={name} name={name} />)}<button type="button" onClick={() => setAll(true)}>Show all</button></>
    }
    render(<Searched><Command.Group heading="Recent"><Recent /></Command.Group></Searched>)
    await userEvent.click(screen.getByRole('button', { name: 'Show all' }))
    await userEvent.type(search(), 'at')
    expect(names()).toEqual(['Atlas'])
    await userEvent.clear(search())
    expect(names()).toEqual(['Alpha', 'Atlas'])
    expect(mounted).toHaveBeenCalledTimes(1)
  })

  it('sorts the rows among themselves, leaves everything else in its place, and undoes it without a search', async () => {
    render(
      <StrictMode>
        <Searched>
          <Row name="Our loose" />
          <Command.Group heading="Pages"><Row name="Our offers" /><div><Row name="Orders" /></div><p>More pages</p></Command.Group>
        </Searched>
      </StrictMode>,
    )
    await userEvent.type(search(), 'or')
    expect(screen.getByRole('listbox')).toHaveTextContent('Our loosePagesOrdersOur offersMore pages')
    await userEvent.clear(search())
    expect(screen.getByRole('listbox')).toHaveTextContent('Our loosePagesOur offersOrdersMore pages')
  })

  it('shows the same order for the same search, whatever was typed before', async () => {
    render(<Searched><Row name="Open invoices report" /><Row name="Orders" /></Searched>)
    await userEvent.type(search(), 'o')
    expect(names()).toEqual(['Open invoices report', 'Orders'])
    await userEvent.type(search(), 'r')
    expect(names()).toEqual(['Orders', 'Open invoices report'])
    await userEvent.type(search(), '{Backspace}')
    expect(names()).toEqual(['Open invoices report', 'Orders'])
  })

  it('never names or runs a row that React has hidden while new ones load', async () => {
    const run = vi.fn()
    const answers: Record<string, Promise<string[]>> = { a: Promise.resolve(['Xavier']), b: new Promise(() => {}) }
    const Rows = ({ of }: { of: string }) => use(answers[of]!).map((name) => <Row key={name} name={name} onSelect={run} keep />)
    const list = (of: string) => <Searched><Suspense fallback="Searching"><Rows of={of} /></Suspense></Searched>
    const { rerender } = render(null)
    await act(async () => rerender(list('a')))
    expect(highlighted()).toEqual(['Xavier'])
    rerender(list('b'))
    expect(screen.getByText('Searching')).toBeInTheDocument()
    expect(search()).not.toHaveAttribute('aria-activedescendant')
    fireEvent.keyDown(search(), { key: 'Enter' })
    expect(run).not.toHaveBeenCalled()
  })

  it('moves the highlight to a row that is tapped, without a pointer that moved there first', () => {
    const picked = vi.fn()
    render(<Searched>{['A', 'B', 'C'].map((name) => <Row key={name} name={name} onSelect={() => picked(name)} />)}</Searched>)
    fireEvent.click(screen.getByRole('option', { name: 'C' }))
    expect(highlighted()).toEqual(['C'])
    fireEvent.keyDown(search(), { key: 'Enter' })
    expect(picked.mock.calls).toEqual([['C'], ['C']])
  })

  it('scrolls to the highlighted row once its group shows, and to the next one when it goes away', async () => {
    const list = (records: string[]) => (
      <Searched>
        <Command.Group heading="Pages"><Row name="Stock" /></Command.Group>
        <Command.Group heading="Records" keep>{records.map((name) => <Row key={name} name={name} keep />)}</Command.Group>
      </Searched>
    )
    const { rerender } = render(list(['r1', 'r2']))
    await userEvent.type(search(), 'x')
    reveal.mockClear()
    await userEvent.clear(search())
    expect(highlighted()).toEqual(['Stock'])
    expect(reveal).toHaveBeenLastCalledWith('Stock')
    await userEvent.type(search(), '{End}')
    reveal.mockClear()
    rerender(list(['r1']))
    expect(highlighted()).toEqual(['Stock'])
    expect(reveal).toHaveBeenLastCalledWith('Stock')
  })

  it('follows a row whose value changes in place', async () => {
    function Results() {
      const [page, setPage] = useState('a')
      return <>{[1, 2].map((at) => <Row key={at} name={`${page}${at}`} />)}<button type="button" onClick={() => setPage('b')}>Next</button></>
    }
    render(<Searched><Results /></Searched>)
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(highlighted()).toEqual(['b1'])
  })

  it('reaches a row with an empty value', () => {
    render(<Searched>{['x', '', 'a'].map((value) => <Command.Item key={value} value={value}>{value || 'None'}</Command.Item>)}</Searched>)
    fireEvent.keyDown(search(), { key: 'ArrowDown' })
    expect(highlighted()).toEqual(['None'])
    fireEvent.keyDown(search(), { key: 'ArrowDown' })
    expect(highlighted()).toEqual(['a'])
  })

  it('picks once for an Enter that is held', () => {
    const run = vi.fn()
    render(<Searched><Row name="A" onSelect={run} /></Searched>)
    fireEvent.keyDown(search(), { key: 'Enter', repeat: true })
    expect(run).not.toHaveBeenCalled()
    fireEvent.keyDown(search(), { key: 'Enter' })
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('takes the focus back to the search after a press on a row, and passes the press on', async () => {
    const pressed = vi.fn()
    render(
      <Searched><Command.Item value="A" onMouseDown={pressed}>A</Command.Item><button type="button">Clear</button></Searched>,
    )
    screen.getByRole('button', { name: 'Clear' }).focus()
    await userEvent.click(screen.getByRole('option', { name: 'A' }))
    expect(search()).toHaveFocus()
    expect(pressed).toHaveBeenCalledTimes(1)
  })
})
