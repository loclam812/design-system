import { toast } from 'baseplate-ui'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { SystemCard } from './system-card'

afterEach(() => vi.restoreAllMocks())

async function typeAndConfirm(text: string) {
  const user = userEvent.setup()
  const booked = vi.spyOn(toast, 'success')
  render(<SystemCard />)
  const field = screen.getByRole('textbox', { name: 'Date' })
  await user.clear(field)
  if (text) await user.type(field, text)
  await user.click(screen.getByRole('button', { name: 'Confirm booking' }))
  return { field, booked }
}

it('books the typed day', async () => {
  const { field, booked } = await typeAndConfirm('15/06/2099')
  expect(field).toHaveValue('15/06/2099')
  await vi.waitFor(() => expect(booked).toHaveBeenCalledWith('Appointment booked', { description: expect.stringContaining('June 15') }), { timeout: 2000 })
})

it.each([
  ['', 'Enter the date.'],
  ['31/06/2099', /^Enter a date like \d\d\/\d\d\/\d{4}\.$/],
  ['01/01/2020', 'Choose today or a later day.'],
])('does not book "%s": it keeps the text and says why', async (text, words) => {
  const { field, booked } = await typeAndConfirm(text)
  expect(screen.getByText(words)).toBeInTheDocument()
  expect(field).toHaveValue(text)
  expect(field).toHaveAttribute('aria-invalid', 'true')
  expect(field).toHaveFocus()
  await new Promise((resolve) => setTimeout(resolve, 700))
  expect(booked).not.toHaveBeenCalled()
})

it('tells the format under the field', () => {
  render(<SystemCard />)
  expect(screen.getByRole('textbox', { name: 'Date' })).toHaveAccessibleDescription(/Day\/Month\/Year, e\.g\. \d\d\/\d\d\/\d{4}/)
})
