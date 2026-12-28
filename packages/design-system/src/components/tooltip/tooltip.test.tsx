import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip.js'
import { PortalContainer } from '../../lib/portal-container.js'

describe('Tooltip', () => {
  it('shows on keyboard focus and hides on Escape', async () => {
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Help</TooltipTrigger>
          <TooltipContent>More information</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
    await userEvent.tab()
    expect(await screen.findByRole('tooltip')).toHaveTextContent('More information')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })

  it('uses inverted colours and the caption size', async () => {
    render(
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger>Help</TooltipTrigger>
          <TooltipContent>Tip</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    const content = document.querySelector('[data-slot="tooltip-content"]')
    expect(content).toHaveClass('bg-fg', 'text-bg', 'text-caption', 'rounded-sm')
  })
})

describe('Tooltip description', () => {
  it('describes its trigger while open', async () => {
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger>Help</TooltipTrigger>
          <TooltipContent>More information</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    )
    await userEvent.tab()
    await screen.findByRole('tooltip')
    expect(screen.getByRole('button', { name: 'Help' })).toHaveAccessibleDescription('More information')
  })
})

describe('Tooltip container', () => {
  const tip = (container?: HTMLElement) => (
    <TooltipProvider>
      <Tooltip open>
        <TooltipTrigger>Help</TooltipTrigger>
        <TooltipContent container={container}>Full screen</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )

  it('shows inside the given element', () => {
    const box = document.body.appendChild(document.createElement('div'))
    const { unmount } = render(tip(box))
    expect(box).toContainElement(screen.getByRole('tooltip'))
    unmount()
    box.remove()
  })

  it('shows in the body without one, inside a PortalContainer too', () => {
    const box = document.body.appendChild(document.createElement('div'))
    const { unmount } = render(<PortalContainer container={box}>{tip()}</PortalContainer>)
    expect(document.body).toContainElement(screen.getByRole('tooltip'))
    expect(box).not.toContainElement(screen.getByRole('tooltip'))
    unmount()
    box.remove()
  })
})
