import { render, screen } from '@testing-library/react'
import { AuthHeader, AuthLayout } from './auth-layout.js'

describe('AuthLayout', () => {
  it('fills the height it is given, brand panel included', () => {
    render(<AuthLayout brand="Praxis Mitte" headline="H" description="D">x</AuthLayout>)
    const layout = document.querySelector('[data-slot="auth-layout"]')!
    expect(layout).toHaveClass('grid', 'min-h-full')
    expect(layout.firstElementChild!.className).not.toContain('min-h-[inherit]')
  })

  it('shows the brand, headline, description and footer in a labelled brand panel', () => {
    render(
      <AuthLayout brand="Praxis Mitte" headline="A calmer front desk." description="One quiet place." footer="Hosted in Germany.">
        <form aria-label="Sign in" />
      </AuthLayout>,
    )
    const panel = screen.getByRole('complementary', { name: 'Praxis Mitte' })
    expect(panel).toHaveTextContent('Praxis Mitte')
    expect(screen.getByText('A calmer front desk.')).toBeInTheDocument()
    expect(panel).toHaveTextContent('One quiet place.')
    expect(panel).toHaveTextContent('Hosted in Germany.')
  })

  it('renders children in the form column and collapses the brand panel below 760px', () => {
    render(
      <AuthLayout brand="Praxis Mitte" headline="H" description="D">
        <form aria-label="Sign in" />
      </AuthLayout>,
    )
    expect(screen.getByRole('form', { name: 'Sign in' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot="auth-layout"]')).toHaveClass('@container')
    expect(screen.getByRole('complementary', { name: 'Praxis Mitte', hidden: true })).toHaveClass('@max-[760px]:hidden')
  })

  it('puts the form column in the main landmark', () => {
    render(
      <AuthLayout brand="Praxis Mitte" headline="H" description="D">
        <form aria-label="Sign in" />
      </AuthLayout>,
    )
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('form', { name: 'Sign in' }))
  })

  it('omits the footer when not given', () => {
    render(<AuthLayout brand="Praxis Mitte" headline="H" description="D">x</AuthLayout>)
    expect(document.querySelector('[data-slot="auth-layout-footer"]')).toBeNull()
  })
})

describe('AuthLayout slots', () => {
  it('names the brand panel by the brand text when a logo is given', () => {
    render(
      <AuthLayout logo={<svg data-testid="logo" />} brand="Praxis Mitte" headline="H" description="D" stat={{ value: '2,418', label: 'appointments booked this week' }}>
        x
      </AuthLayout>,
    )
    expect(screen.getByRole('complementary', { name: 'Praxis Mitte' })).toContainElement(screen.getByTestId('logo'))
    const stat = document.querySelector('[data-slot="auth-layout-stat"]')!
    expect(stat).toHaveTextContent('2,418appointments booked this week')
  })

  it('renders valid markup: no paragraph inside a paragraph, headline is not a heading', () => {
    render(<AuthLayout brand="B" headline="Headline" description={<p>Nested paragraph</p>}>x</AuthLayout>)
    expect(document.querySelector('p p')).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Headline' })).toBeNull()
  })
})

describe('AuthHeader', () => {
  it('renders an h1 with an optional description', () => {
    render(<AuthHeader title="Sign in" description="Welcome back." />)
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByText('Welcome back.')).toBeInTheDocument()
  })

  it('uses the given heading level and skips an absent description', () => {
    const { container } = render(<AuthHeader title="Register" headingLevel={2} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Register' })).toBeInTheDocument()
    expect(container.querySelector('p')).toBeNull()
  })
})
