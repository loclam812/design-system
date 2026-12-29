import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuShortcut, DropdownMenuTrigger,
} from './dropdown-menu.js'
import { PortalContainer } from '../../lib/portal-container.js'

function Example({ onEdit = () => {}, onCancel = () => {} }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Appointment</DropdownMenuLabel>
        <DropdownMenuItem onSelect={onEdit}>Edit<DropdownMenuShortcut>E</DropdownMenuShortcut></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger" onSelect={onCancel}>Cancel appointment</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

describe('DropdownMenu', () => {
  it('opens with Enter, moves with the arrow keys and selects with Enter', async () => {
    const onEdit = vi.fn()
    render(<Example onEdit={onEdit} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(await screen.findByRole('menu')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: /Edit/ })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Cancel appointment' })).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}{Enter}')
    expect(onEdit).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('styles the danger item red and still selects it', async () => {
    const onCancel = vi.fn()
    render(<Example onCancel={onCancel} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const item = await screen.findByRole('menuitem', { name: 'Cancel appointment' })
    expect(item).toHaveClass('text-danger')
    await userEvent.click(item)
    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    render(<Example />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await screen.findByRole('menu')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus()
  })

  it('keeps the radio dot at 8px, not the 16px icon size', async () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="a">
            <DropdownMenuRadioItem value="a">A</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    const item = await screen.findByRole('menuitemradio', { name: 'A' })
    expect(item.className).toContain('[&_svg:not([class*=size-])]:size-4')
    expect(item.querySelector('svg')).toHaveClass('size-2')
  })

  it('toggles a checkbox item', async () => {
    const onChange = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked={false} onCheckedChange={onChange}>Phone</DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Phone' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})

describe('DropdownMenu container', () => {
  const menu = (container?: HTMLElement) => (
    <DropdownMenu open>
      <DropdownMenuTrigger>Speed</DropdownMenuTrigger>
      <DropdownMenuContent container={container}>
        <DropdownMenuItem>Normal</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  it('opens inside the given element', () => {
    const box = document.body.appendChild(document.createElement('div'))
    const { unmount } = render(menu(box))
    expect(box).toContainElement(screen.getByRole('menu'))
    unmount()
    box.remove()
  })

  it('opens in the body without one, inside a PortalContainer too', () => {
    const box = document.body.appendChild(document.createElement('div'))
    const { unmount } = render(<PortalContainer container={box}>{menu()}</PortalContainer>)
    expect(document.body).toContainElement(screen.getByRole('menu'))
    expect(box).not.toContainElement(screen.getByRole('menu'))
    unmount()
    box.remove()
  })
})
