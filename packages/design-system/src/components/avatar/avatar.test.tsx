import { render, screen } from '@testing-library/react'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from './avatar.js'

describe('Avatar', () => {
  it('shows the fallback initials when the image cannot load', () => {
    render(<Avatar><AvatarImage src="/missing.png" alt="" /><AvatarFallback>AM</AvatarFallback></Avatar>)
    expect(screen.getByText('AM')).toBeInTheDocument()
  })

  it('applies size and tone', () => {
    render(<Avatar size="lg" tone="success" data-testid="a"><AvatarFallback>AM</AvatarFallback></Avatar>)
    expect(screen.getByTestId('a')).toHaveClass('size-12')
    expect(screen.getByTestId('a')).toHaveClass('bg-success-soft')
  })

  it('shows 2 initials at most', () => {
    render(<Avatar><AvatarFallback>Anna Maria Meyer</AvatarFallback></Avatar>)
    expect(screen.getByText('AM')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Anna Maria Meyer')).toHaveClass('sr-only')
  })

  it('keeps a decomposed accent and an emoji whole in the initials', () => {
    render(<><Avatar><AvatarFallback>{'Anh'.replace('A', 'A\u0301')}</AvatarFallback></Avatar><Avatar><AvatarFallback>{'\u{1F600}\u{1F600}\u{1F600}'}</AvatarFallback></Avatar></>)
    expect(screen.getByText('\u00C1n')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('\u{1F600}\u{1F600}')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('AvatarGroup', () => {
  const names = ['AM', 'BK', 'CL', 'DN', 'EO']

  it('shows at most 3 avatars and a count of the rest', () => {
    render(
      <AvatarGroup max={3}>
        {names.map((n) => <Avatar key={n}><AvatarFallback>{n}</AvatarFallback></Avatar>)}
      </AvatarGroup>,
    )
    expect(screen.getByText('CL')).toBeInTheDocument()
    expect(screen.queryByText('DN')).toBeNull()
    expect(screen.getByText('+2')).toBeInTheDocument()
  })

  it('sizes the count chip like the avatars', () => {
    render(
      <AvatarGroup max={1} size="lg">
        {names.map((n) => <Avatar key={n} size="lg"><AvatarFallback>{n}</AvatarFallback></Avatar>)}
      </AvatarGroup>,
    )
    expect(screen.getByText('+4').parentElement).toHaveClass('size-12')
  })

  it('shows no count when everything fits', () => {
    render(<AvatarGroup><Avatar><AvatarFallback>AM</AvatarFallback></Avatar></AvatarGroup>)
    expect(screen.queryByText(/^\+/)).toBeNull()
  })
})

describe('AvatarGroup labels', () => {
  it('announces the hidden count from a German label', () => {
    render(
      <AvatarGroup max={1} labels={{ more: (count) => `${count} weitere` }}>
        <Avatar><AvatarFallback>AM</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>BK</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>CL</AvatarFallback></Avatar>
      </AvatarGroup>,
    )
    expect(screen.getByText('2 weitere')).toBeInTheDocument()
  })
})
