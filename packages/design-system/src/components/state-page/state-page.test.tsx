import { render, screen } from '@testing-library/react'
import { Lock } from 'lucide-react'
import { StatePage } from './state-page.js'

describe('StatePage', () => {
  it('renders the title at the given heading level', () => {
    render(<StatePage title="Page not found" headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Page not found' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
  })

  it('lets the page focus its heading', () => {
    render(<StatePage title="Page not found" />)
    const heading = screen.getByRole('heading', { name: 'Page not found' })
    heading.focus()
    expect(heading).toHaveFocus()
  })

  it('renders the code, title, description and actions', () => {
    render(
      <StatePage code="404" title="Page not found" description="The page was moved or never existed." actions={<a href="/">Go home</a>} />,
    )
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByText('The page was moved or never existed.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go home' })).toBeInTheDocument()
  })

  it('renders an icon instead of a code and hides it from assistive tech', () => {
    const { container } = render(<StatePage icon={<Lock />} title="No access" />)
    expect(container.querySelector('[data-slot="state-page-icon"]')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByText('403')).not.toBeInTheDocument()
  })
})
