import { render, screen } from '@testing-library/react'
import { AppShell, AuthLayout, EmbeddedScreen } from '../index.js'

describe('EmbeddedScreen', () => {
  const screens = [
    ['AppShell', <AppShell nav={null} appBar={null}>Content</AppShell>],
    ['AuthLayout', <AuthLayout brand="Acme" headline="Hello" description="Welcome">Content</AuthLayout>],
  ] as const

  it.each(screens)('leaves the page its only main landmark around an embedded %s', (_name, layout) => {
    render(<main data-testid="page"><EmbeddedScreen>{layout}</EmbeddedScreen></main>)
    expect(screen.getByRole('main')).toBe(screen.getByTestId('page'))
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it.each(screens)('keeps the main landmark of %s on its own page', (_name, layout) => {
    render(layout)
    expect(screen.getByRole('main')).toHaveTextContent('Content')
  })
})
