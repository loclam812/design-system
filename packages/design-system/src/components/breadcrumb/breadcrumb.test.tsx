import { render, screen } from '@testing-library/react'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage } from './breadcrumb.js'

function Example() {
  return (
    <Breadcrumb>
      <BreadcrumbItem><BreadcrumbLink href="/patients">Patients</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbItem><BreadcrumbPage>Anna Meyer</BreadcrumbPage></BreadcrumbItem>
    </Breadcrumb>
  )
}

describe('Breadcrumb', () => {
  it('gives a link at least 24px of height to hit', () => {
    render(<Example />)
    expect(screen.getByRole('link', { name: 'Patients' })).toHaveClass('before:absolute', 'before:h-6')
  })

  it('is a labelled nav with an ordered list', () => {
    render(<Example />)
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(nav.querySelector('ol')).not.toBeNull()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('marks the current page and does not make it a link', () => {
    render(<Example />)
    const page = screen.getByText('Anna Meyer')
    expect(page).toHaveAttribute('aria-current', 'page')
    expect(screen.queryByRole('link', { name: 'Anna Meyer' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Patients' })).toHaveAttribute('href', '/patients')
  })

  it('renders a router link through asChild', () => {
    render(<Breadcrumb><BreadcrumbItem><BreadcrumbLink asChild><button type="button">Home</button></BreadcrumbLink></BreadcrumbItem></Breadcrumb>)
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('data-slot', 'breadcrumb-link')
  })

  it('draws the separator from CSS in border-strong', () => {
    render(<Example />)
    expect(screen.getAllByRole('listitem')[1]).toHaveClass('not-first:before:text-border-strong')
  })
})

describe('Breadcrumb labels', () => {
  it('names the nav from German labels', () => {
    render(<Breadcrumb labels={{ breadcrumb: 'Brotkrümelnavigation' }}><BreadcrumbItem><BreadcrumbPage>Anna</BreadcrumbPage></BreadcrumbItem></Breadcrumb>)
    expect(screen.getByRole('navigation', { name: 'Brotkrümelnavigation' })).toBeInTheDocument()
  })
})
