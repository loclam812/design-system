import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { PageHeader } from '../page/page.js'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs/tabs.js'
import { DashboardLayout, DetailLayout, FormLayout, ListLayout, PageColumns, SettingsLayout } from './page-layout.js'

describe('ListLayout', () => {
  it('drops its padding with flush, like the other page layouts', () => {
    render(<ListLayout header={<h1>Orders</h1>} flush data-testid="layout">rows</ListLayout>)
    expect(screen.getByTestId('layout')).not.toHaveClass('p-6')
    expect(screen.getByTestId('layout')).not.toHaveAttribute('flush')
  })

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

  it('scrolls the sections above the action bar, which stays outside the scrolling area', () => {
    render(<FormLayout header={<PageHeader title="Edit" />} actions={<button type="submit">Save</button>}>fields</FormLayout>)
    const form = document.querySelector('[data-slot=form-layout]')!
    const body = form.querySelector('[data-slot=form-layout-body]')!
    expect(form).toHaveClass('h-full', 'flex-col')
    expect(body).toHaveClass('flex-1', 'overflow-y-auto')
    expect(body).toHaveTextContent('fields')
    expect(body.contains(screen.getByRole('group', { name: 'Form actions' }))).toBe(false)
  })

  it('puts a flow stepper between the header and the sections, inside the scrolling body', () => {
    render(
      <FormLayout header={<PageHeader title="New patient" />} stepper={<nav aria-label="Steps" />} actions={null}>
        <p>Step fields</p>
      </FormLayout>,
    )
    const body = document.querySelector('[data-slot=form-layout-body]')!
    const order = [screen.getByRole('heading', { name: 'New patient' }), screen.getByRole('navigation', { name: 'Steps' }), screen.getByText('Step fields')]
    expect(order.every((node) => body.contains(node))).toBe(true)
    expect(order[0]!.compareDocumentPosition(order[1]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(order[1]!.compareDocumentPosition(order[2]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

const inOrder = (nodes: Element[]) => {
  for (let i = 1; i < nodes.length; i++) {
    expect(nodes[i - 1]!.compareDocumentPosition(nodes[i]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  }
}

describe('DetailLayout', () => {
  it('puts the alerts between the header and the content, so safety notes are never behind a tab', () => {
    render(
      <DetailLayout header={<PageHeader title="Ana Weber" />} alerts={<><div role="alert">Allergies</div><div role="alert">Overdue</div></>}>
        <p>Tabs</p>
      </DetailLayout>,
    )
    const [allergies, overdue] = screen.getAllByRole('alert')
    inOrder([screen.getByRole('heading', { name: 'Ana Weber' }), allergies!, overdue!, screen.getByText('Tabs')])
    expect(allergies!.parentElement).toHaveAttribute('data-slot', 'detail-layout-alerts')
    expect(allergies!.parentElement).toHaveClass('grid', 'gap-4')
  })

  it('collapses the alerts slot when every alert is conditional and none renders', () => {
    const { container } = render(<DetailLayout header={<PageHeader title="Order 1042" />} alerts={<>{false}{null}</>}>content</DetailLayout>)
    const slot = container.querySelector('[data-slot=detail-layout-alerts]')
    expect(slot).toBeInTheDocument()
    expect(slot!.matches(':empty')).toBe(true)
    expect(slot).toHaveClass('empty:hidden')
  })

  it('leaves out the alerts slot when there is no alert', () => {
    const { container } = render(<DetailLayout header={<PageHeader title="Order 1042" />}>content</DetailLayout>)
    expect(container.querySelector('[data-slot=detail-layout]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot=detail-layout-alerts]')).toBeNull()
  })
})

describe('PageColumns', () => {
  it('splits main and side 3/5 and 2/5 from 768px and keeps the side last when stacked', () => {
    const { container } = render(<PageColumns aside={<p>Summary</p>}><p>Vitals</p></PageColumns>)
    expect(container.firstChild).toHaveClass('grid', 'items-start', 'gap-6', '@3xl:grid-cols-5')
    const main = container.querySelector('[data-slot=page-columns-main]')
    const side = container.querySelector('[data-slot=page-columns-side]')
    expect(main).toHaveClass('min-w-0', '@3xl:col-span-3')
    expect(side).toHaveClass('min-w-0', '@3xl:col-span-2')
    expect(main).toHaveTextContent('Vitals')
    expect(side).toHaveTextContent('Summary')
    inOrder([main!, side!])
  })
})

describe('SettingsLayout', () => {
  it('stacks the sections 24px apart up to 768px, with no form and no action bar', () => {
    const { container } = render(
      <SettingsLayout header={<PageHeader title="Settings" />}>
        <p>Notifications</p>
        <p>Scheduling</p>
      </SettingsLayout>,
    )
    expect(container.querySelector('form')).toBeNull()
    expect(screen.queryByRole('group', { name: 'Form actions' })).toBeNull()
    const sections = container.querySelector('[data-slot=settings-layout-sections]')
    expect(sections).toHaveClass('grid', 'max-w-3xl', 'gap-6')
    inOrder([screen.getByRole('heading', { name: 'Settings' }), sections!])
  })

  it('stacks the sections of the active tab only, leaving inactive and nested panels alone', () => {
    const { container } = render(
      <SettingsLayout header={<PageHeader title="Settings" />}>
        <Tabs defaultValue="a">
          <TabsList><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList>
          <TabsContent value="a" data-testid="active">
            <Tabs defaultValue="x">
              <TabsList><TabsTrigger value="x">X</TabsTrigger></TabsList>
              <TabsContent value="x" data-testid="nested">nested</TabsContent>
            </Tabs>
          </TabsContent>
          <TabsContent value="b" forceMount data-testid="inactive">b</TabsContent>
        </Tabs>
      </SettingsLayout>,
    )
    const sections = container.querySelector<HTMLElement>('[data-slot=settings-layout-sections]')!
    const styled = (utility: string) => {
      const variant = [...sections.classList].find((c) => c.startsWith('[&') && c.endsWith(`]:${utility}`))
      expect(variant, utility).toBeDefined()
      const selector = `:scope${variant!.slice(2, -(utility.length + 2)).replaceAll('_', ' ')}`
      return [...sections.querySelectorAll(selector)].map((el) => el.getAttribute('data-testid'))
    }
    expect(styled('grid')).toEqual(['active'])
    expect(styled('gap-6')).not.toContain('nested')
  })
})

describe('DashboardLayout', () => {
  it('renders the header, then the figures, then the widgets', () => {
    render(
      <DashboardLayout header={<PageHeader title="Today" />} stats={<p>Figures</p>}>
        <p>Widgets</p>
      </DashboardLayout>,
    )
    inOrder([screen.getByRole('heading', { name: 'Today' }), screen.getByText('Figures'), screen.getByText('Widgets')])
    expect(screen.getByText('Figures').parentElement).toHaveAttribute('data-slot', 'dashboard-layout-stats')
  })

  it('leaves out the figures slot when there are none', () => {
    const { container } = render(<DashboardLayout header={<PageHeader title="Today" />}>widgets</DashboardLayout>)
    expect(container.querySelector('[data-slot=dashboard-layout]')).toBeInTheDocument()
    expect(container.querySelector('[data-slot=dashboard-layout-stats]')).toBeNull()
  })
})

describe('FormLayout accessibility', () => {
  it('is a form landmark only when the caller names it', () => {
    const { rerender } = render(<FormLayout header={<PageHeader title="Edit" />} actions={null}>fields</FormLayout>)
    expect(screen.queryByRole('form')).toBeNull()
    rerender(<FormLayout aria-label="Edit patient" header={<PageHeader title="Edit" />} actions={null}>fields</FormLayout>)
    expect(screen.getByRole('form', { name: 'Edit patient' })).toBeInTheDocument()
  })
})
