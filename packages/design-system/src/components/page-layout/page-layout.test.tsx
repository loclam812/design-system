import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { PageHeader } from '../page/page.js'
import { FormLayout, ListLayout } from './page-layout.js'

describe('ListLayout', () => {
  it('renders header, toolbar, content and footer in that order', () => {
    const { container } = render(
      <ListLayout
        header={<PageHeader title="Appointments" />}
        toolbar={<input aria-label="Search" />}
        summary="3 of 12 appointments"
        pagination={<nav aria-label="Pagination" />}
      >
        <p>Table</p>
      </ListLayout>,
    )
    const slots = [...container.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot'))
    expect(slots.filter((s) => s?.startsWith('list-layout'))).toEqual(['list-layout', 'list-layout-toolbar', 'list-layout-footer'])
    expect(screen.getByRole('heading', { name: 'Appointments' })).toBeInTheDocument()
    expect(screen.getByText('3 of 12 appointments')).toBeInTheDocument()
    const order = [screen.getByRole('heading'), screen.getByLabelText('Search'), screen.getByText('Table'), screen.getByRole('navigation')]
    for (let i = 1; i < order.length; i++) {
      expect(order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('leaves out the toolbar and footer when they are empty', () => {
    const { container } = render(<ListLayout header={<PageHeader title="Patients" />}>rows</ListLayout>)
    expect(container.querySelector('[data-slot=list-layout-toolbar]')).toBeNull()
    expect(container.querySelector('[data-slot=list-layout-footer]')).toBeNull()
  })
})

describe('FormLayout', () => {
  it('wraps sections and actions in one form that submits from the action bar', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <FormLayout
        header={<PageHeader title="New appointment" />}
        status="No changes yet"
        actions={<button type="submit">Book</button>}
        onSubmit={onSubmit}
      >
        <p>Sections</p>
      </FormLayout>,
    )
    expect(screen.getByRole('group', { name: 'Form actions' })).toHaveTextContent('No changes yet')
    await user.click(screen.getByRole('button', { name: 'Book' }))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('turns off native validation and forwards the ref to the form', () => {
    const ref = createRef<HTMLFormElement>()
    render(<FormLayout ref={ref} header={<PageHeader title="Edit" />} actions={null}>fields</FormLayout>)
    expect(ref.current).toBeInstanceOf(HTMLFormElement)
    expect(ref.current).toHaveAttribute('novalidate')
  })
})
