import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import PictureGrid from './grid'
import Problems from './problems'

function at(address: string) {
  const router = createMemoryRouter([{ path: '/', element: <PictureGrid /> }], { initialEntries: [address] })
  render(<RouterProvider router={router} />)
  return router
}
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const tile = (of: number) => screen.getByRole('link', { name: new RegExp(`, ${of} of 240$`) })
const wait = () => act(() => vi.advanceTimersByTime(800))

afterEach(() => vi.useRealTimers())

it('brings 24 more, moves focus to the first new tile, and keeps the tiles and Retry when that fails', () => {
  vi.useFakeTimers()
  at('/')
  expect(screen.getAllByRole('link')).toHaveLength(24)
  fireEvent.click(button('Show more'))
  expect(button('Show more')).toHaveAttribute('aria-busy', 'true')
  wait()
  expect(screen.getAllByRole('link')).toHaveLength(48)
  expect(tile(25)).toHaveFocus()
  button('Show more').focus()
  fireEvent.click(button('Show more'))
  wait()
  expect(screen.getByRole('status')).toHaveTextContent('Could not load more')
  expect(screen.getAllByRole('link')).toHaveLength(48)
  expect(button('Retry')).toHaveFocus()
  fireEvent.click(button('Retry'))
  wait()
  expect(screen.getAllByRole('link')).toHaveLength(72)
})

it('opens on a tile, replaces the address on a step, and one Back closes with focus on the tile that opened it', async () => {
  const user = userEvent.setup()
  const router = at('/')
  await user.click(tile(2))
  expect(router.state.location.search).toBe('?picture=2')
  expect(screen.getByRole('dialog', { name: 'Hills at night, 2 of 240' })).toBeInTheDocument()
  await user.keyboard('{ArrowRight}{ArrowRight}')
  expect(router.state.location.search).toBe('?picture=4')
  await act(() => router.navigate(-1))
  expect(router.state.location.search).toBe('')
  expect(screen.queryByRole('dialog')).toBeNull()
  await vi.waitFor(() => expect(tile(2)).toHaveFocus())
})

it('opens from an address past the grid, leaves the grid at 24 and focuses the nearest tile', async () => {
  vi.useFakeTimers()
  const router = at('/?picture=141')
  expect(screen.getByRole('dialog', { name: 'Picture 141 of 240' })).toBeInTheDocument()
  wait()
  expect(screen.getByRole('dialog', { name: /, 141 of 240$/ })).toBeInTheDocument()
  fireEvent.click(button('Close'))
  await act(() => vi.advanceTimersByTimeAsync(10))
  expect(router.state.location.search).toBe('')
  expect(screen.getAllByRole('link')).toHaveLength(24)
  expect(tile(24)).toHaveFocus()
})

it.each(['abc', '1.5', ''])('reads the address ?picture=%s as a removed picture', (param) => {
  vi.useFakeTimers()
  at(`/?picture=${param}`)
  wait()
  expect(screen.getByRole('dialog', { name: 'Picture' })).toBeInTheDocument()
  expect(screen.getAllByText('No longer available').length).toBeGreaterThan(0)
  expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
})

it('brings the next 24 into the grid on a step past the last tile', async () => {
  vi.useFakeTimers()
  at('/?picture=24')
  fireEvent.click(button('Next'))
  expect(screen.getByRole('dialog', { name: 'Picture 25 of 240' })).toBeInTheDocument()
  wait()
  fireEvent.click(button('Close'))
  await act(() => vi.advanceTimersByTimeAsync(10))
  expect(screen.getAllByRole('link')).toHaveLength(48)
})

it('puts the empty state in the grid’s place, with focus, when the only picture was removed', async () => {
  const user = userEvent.setup()
  render(<Problems />)
  await user.click(button('Open picture: The only picture'))
  await user.click(button('Delete'))
  expect(screen.getAllByText('No longer available').length).toBeGreaterThan(0)
  await user.click(button('Close'))
  expect(await screen.findByRole('heading', { name: 'No pictures' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'No pictures' }).closest('[tabindex="-1"]')).toHaveFocus()
})
