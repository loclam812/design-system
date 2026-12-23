import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../dropdown-menu/dropdown-menu.js'
import { AlertDialogAction } from '../alert-dialog/alert-dialog.js'
import { Button, ButtonGroup, buttonVariants, type ButtonNativeProps } from './button.js'

describe('Button', () => {
  it('keeps an icon in a link on the line of its text', () => {
    render(<Button variant="link">Back to results</Button>)
    expect(screen.getByRole('button')).toHaveClass('has-[>svg]:inline-flex', 'has-[>svg]:items-center', 'has-[>svg]:gap-1')
  })

  it('gives only the primary variant the gradient', () => {
    render(<><Button>Primary</Button><Button variant="danger">Danger</Button><Button variant="secondary">Secondary</Button></>)
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass('bg-linear-to-b', 'from-primary-hi', 'to-primary-hover')
    expect(screen.getByRole('button', { name: 'Danger' })).not.toHaveClass('bg-linear-to-b')
    expect(screen.getByRole('button', { name: 'Secondary' })).not.toHaveClass('bg-linear-to-b')
  })

  it.each(['primary', 'secondary', 'outline', 'ghost', 'danger'] as const)('presses down 1px when active: %s', (variant) => {
    expect(buttonVariants({ variant })).toContain('not-disabled:not-aria-busy:active:translate-y-px')
  })

  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
  })

  it('keeps an explicit submit type', () => {
    render(<Button type="submit">Save</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('marks itself aria-disabled and busy while loading, keeps focus and ignores repeated clicks', async () => {
    const onClick = vi.fn()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    const { rerender } = render(<form onSubmit={onSubmit}><Button type="submit" onClick={onClick}>Save</Button></form>)
    const button = screen.getByRole('button', { name: 'Save' })
    button.focus()
    rerender(<form onSubmit={onSubmit}><Button type="submit" loading onClick={onClick}>Save</Button></form>)
    expect(button).not.toBeDisabled()
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveFocus()
    await userEvent.click(button)
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('keeps its label in the accessible name and adds no width while loading', () => {
    render(<Button loading>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.querySelector('[data-slot=spinner]')).toHaveClass('absolute')
  })

  it('shows the spinner only after its delay, so a fast load does not flash it', () => {
    vi.useFakeTimers()
    render(<Button loading>Save</Button>)
    const spinner = screen.getByRole('button', { name: 'Save' }).querySelector('[data-slot=spinner]')!
    expect(spinner).not.toHaveAttribute('data-shown')
    act(() => { vi.advanceTimersByTime(300) })
    expect(spinner).toHaveAttribute('data-shown', 'true')
    vi.useRealTimers()
  })

  it('does not open the menu it triggers while loading', async () => {
    const user = userEvent.setup()
    render(<DropdownMenu><DropdownMenuTrigger asChild><Button loading>Actions</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Edit</DropdownMenuItem></DropdownMenuContent></DropdownMenu>)
    const button = screen.getByRole('button', { name: 'Actions' })
    await user.click(button)
    await user.keyboard('{Enter}')
    await user.keyboard('{ArrowDown}')
    expect(screen.queryByRole('menu')).toBeNull()
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('stays natively disabled when disabled', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).not.toHaveAttribute('aria-disabled')
  })

  it('renders its child element with button styles when asChild is set', () => {
    render(<Button asChild><a href="/patients">Patients</a></Button>)
    const link = screen.getByRole('link', { name: 'Patients' })
    expect(link).toHaveAttribute('data-slot', 'button')
    expect(link).not.toHaveAttribute('type')
  })

  it('keeps the click, pointer and key handlers of a link rendered with asChild', async () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    const onPointerDown = vi.fn()
    const onKeyDown = vi.fn()
    render(<Button asChild onClick={onClick} onPointerDown={onPointerDown} onKeyDown={onKeyDown}><a href="#patients">Patients</a></Button>)
    const link = screen.getByRole('link', { name: 'Patients' })
    await userEvent.click(link)
    await userEvent.keyboard('a')
    expect(onClick).toHaveBeenCalledOnce()
    expect(onPointerDown).toHaveBeenCalledOnce()
    expect(onKeyDown).toHaveBeenCalledOnce()
  })

  it('rejects disabled and loading together with asChild at the type level', () => {
    // @ts-expect-error a link is never disabled
    void <Button asChild disabled><a href="/x">Go</a></Button>
    // @ts-expect-error a link is never loading
    void <Button asChild loading><a href="/x">Go</a></Button>
    void <AlertDialogAction disabled>Delete</AlertDialogAction>
    const Wrapper = (props: Omit<ButtonNativeProps, 'onClick'>) => <Button onClick={() => {}} {...props} />
    void <Wrapper disabled>Wrapped</Wrapper>
    render(<Button asChild={false} disabled>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('renders the link variant as primary text that flows with a sentence', () => {
    render(<p>New here? <Button variant="link" size="sm">Create an account</Button></p>)
    const link = screen.getByRole('button', { name: 'Create an account' })
    expect(link).toHaveClass('inline', 'whitespace-normal', 'text-primary', 'not-disabled:not-aria-busy:hover:underline', 'disabled:text-fg-muted', 'aria-busy:text-fg-muted')
    for (const sizeClass of ['h-control-sm', 'px-2.5', 'text-small', 'not-disabled:not-aria-busy:active:translate-y-px']) expect(link).not.toHaveClass(sizeClass)
    render(<Button variant="link" size="lg" iconOnly aria-label="Help">?</Button>)
    const iconLink = screen.getByRole('button', { name: 'Help' })
    for (const sizeClass of ['h-control-lg', 'w-control-lg']) expect(iconLink).not.toHaveClass(sizeClass)
    expect(link).toHaveAttribute('type', 'button')
  })

  it('gives the link variant a 24px hit area and never a spinner', () => {
    render(<><Button variant="link" disabled>Forgot password?</Button><Button variant="link" loading>Send link</Button></>)
    const link = screen.getByRole('button', { name: 'Forgot password?' })
    expect(link).toHaveClass('before:h-6')
    expect(link).toBeDisabled()
    const sending = screen.getByRole('button', { name: 'Send link' })
    expect(sending).toHaveAttribute('aria-disabled', 'true')
    expect(sending).toHaveAttribute('aria-busy', 'true')
    expect(sending.querySelector('[data-slot=spinner]')).toBeNull()
  })

  it('applies the variant classes', () => {
    render(<Button variant="danger">Delete</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-danger')
  })
})

describe('ButtonGroup', () => {
  it('exposes a labelled group', () => {
    render(<ButtonGroup aria-label="Calendar navigation"><Button>Today</Button></ButtonGroup>)
    expect(screen.getByRole('group', { name: 'Calendar navigation' })).toBeInTheDocument()
  })
})
