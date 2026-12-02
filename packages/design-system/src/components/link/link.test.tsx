import { render, screen } from '@testing-library/react'
import { Link } from './link.js'

describe('Link', () => {
  it('renders a real link; standalone links underline on hover only', () => {
    render(<Link href="/orders">Open the orders</Link>)
    const link = screen.getByRole('link', { name: 'Open the orders' })
    expect(link).toHaveAttribute('href', '/orders')
    expect(link).toHaveClass('hover:underline')
    expect(link).not.toHaveClass('underline')
    expect(link).not.toHaveClass('visited:text-primary-press')
  })

  it('underlines an inline link at rest and gives it a visited colour', () => {
    render(<p>Read the <Link href="/refunds" inline>refund policy</Link>.</p>)
    expect(screen.getByRole('link', { name: 'refund policy' })).toHaveClass('underline', 'visited:text-primary-press')
  })

  it('marks a link that opens a new tab, for sight and for screen readers, and protects the opener', () => {
    render(<Link href="https://help.example.com" target="_blank">Help centre</Link>)
    const link = screen.getByRole('link', { name: /^Help centre ?\(opens in a new tab\)$/ })
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('takes the new-tab note from labels, and keeps a rel the product set', () => {
    render(<Link href="https://help.example.com" target="_blank" rel="noopener" labels={{ newTab: '(neuer Tab)' }}>Hilfe</Link>)
    const link = screen.getByRole('link', { name: /^Hilfe ?\(neuer Tab\)$/ })
    expect(link).toHaveAttribute('rel', 'noopener')
  })

  it('renders a router link through asChild', () => {
    render(<Link asChild><a href="/customers/c-4471" data-router="">Ana Weber</a></Link>)
    const link = screen.getByRole('link', { name: 'Ana Weber' })
    expect(link).toHaveAttribute('data-router')
    expect(link).toHaveAttribute('data-slot', 'link')
  })
})
