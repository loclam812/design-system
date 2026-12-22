import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../button/button.js'
import { Page, PageHeader, PageHeaderMeta } from './page.js'

describe('Page', () => {
  it('pads its content, and drops the padding with flush', () => {
    render(<><Page data-testid="padded" /><Page data-testid="flush" flush /></>)
    expect(screen.getByTestId('padded')).toHaveClass('p-6', '@max-[640px]:p-4')
    expect(screen.getByTestId('flush')).toHaveClass('gap-6')
    expect(screen.getByTestId('flush')).not.toHaveClass('p-6')
    expect(screen.getByTestId('flush')).not.toHaveClass('@max-[640px]:p-4')
  })
})

describe('PageHeader', () => {
  it('lets the page focus its heading', () => {
    render(<PageHeader title="Patients" />)
    const heading = screen.getByRole('heading', { name: 'Patients' })
    heading.focus()
    expect(heading).toHaveFocus()
  })

  it('renders the title at the given heading level', () => {
    render(<PageHeader title="Patients" headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Patients' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('renders the title as the page h1 with description and actions', () => {
    render(
      <PageHeader title="Patients" description="All registered patients" actions={<Button>New patient</Button>} />,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Patients' })).toBeInTheDocument()
    expect(screen.getByText('All registered patients')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New patient' })).toBeInTheDocument()
  })

  it('renders breadcrumb, leading and meta slots', () => {
    render(
      <PageHeader
        breadcrumb={<nav aria-label="Breadcrumb">Patients / Ana</nav>}
        leading={<span data-testid="avatar" />}
        title="Ana Weber"
        meta={<PageHeaderMeta>Patient ID 4471</PageHeaderMeta>}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByTestId('avatar')).toBeInTheDocument()
    expect(screen.getByText('Patient ID 4471')).toBeInTheDocument()
  })

  it('shows secondary actions as buttons and folds them into a menu', async () => {
    const user = userEvent.setup()
    const onExport = vi.fn()
    render(<PageHeader title="Patients" secondaryActions={[{ label: 'Export', onSelect: onExport }]} />)
    expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'More actions' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Export' }))
    expect(onExport).toHaveBeenCalledOnce()
  })

  it('omits the overflow menu when there are no secondary actions', () => {
    render(<PageHeader title="Patients" />)
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument()
  })
})

describe('PageHeader on narrow containers', () => {
  it('lets the actions row take the full width and the primary action grow', () => {
    render(<PageHeader title="Appointments" actions={<Button>New appointment</Button>} secondaryActions={[{ label: 'Export', onSelect: () => {} }]} />)
    const row = screen.getByRole('button', { name: 'New appointment' }).parentElement
    expect(row).toHaveAttribute('data-slot', 'page-header-actions')
    expect(row).toHaveClass('@max-[480px]:w-full', '@max-[480px]:[&>:last-child]:flex-1')
  })
})

describe('Page', () => {
  it('renders its children with the page slot', () => {
    render(<Page>content</Page>)
    expect(screen.getByText('content')).toHaveAttribute('data-slot', 'page')
  })

  it('pins one column so a wide child such as a Table scrolls inside its wrapper instead of widening the page', () => {
    render(<Page>content</Page>)
    expect(screen.getByText('content')).toHaveClass('grid', 'min-w-0', 'grid-cols-1')
  })
})

describe('PageHeader labels', () => {
  it('names the overflow button from German labels', () => {
    render(<PageHeader title="Patienten" secondaryActions={[{ label: 'Exportieren', onSelect: () => {} }]} labels={{ moreActions: 'Weitere Aktionen' }} />)
    expect(screen.getByRole('button', { name: 'Weitere Aktionen', hidden: true })).toBeInTheDocument()
  })
})
