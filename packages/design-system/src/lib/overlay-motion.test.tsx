import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/alert-dialog/alert-dialog.js'
import { Combobox } from '../components/combobox/combobox.js'
import { CommandPalette } from '../components/command-palette/command-palette.js'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../components/dialog/dialog.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../components/dropdown-menu/dropdown-menu.js'
import { Popover, PopoverContent, PopoverTrigger } from '../components/popover/popover.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/select/select.js'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '../components/sheet/sheet.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../components/tooltip/tooltip.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture ??= () => false
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const enterAndExit = (element: Element | null, enter: string, exit: string) => {
  expect(element).toHaveClass(`data-[state=open]:animate-${enter}`, `data-[state=closed]:animate-${exit}`)
}
const floats = (element: Element | null) => {
  enterAndExit(element, 'float-in', 'float-out')
  expect(element).toHaveClass('data-[side=bottom]:[--float-y:-4px]', 'data-[side=top]:[--float-y:4px]')
}
const scrimFades = (slot: string) => enterAndExit(document.querySelector(`[data-slot=${slot}]`), 'fade-in', 'fade-out')

describe('overlay motion', () => {
  it('fades and scales Dialog, AlertDialog and CommandPalette in and out, over a fading scrim', () => {
    const { unmount } = render(
      <Dialog open>
        <DialogContent><DialogTitle>Edit</DialogTitle><DialogDescription>Details</DialogDescription></DialogContent>
      </Dialog>,
    )
    enterAndExit(document.querySelector('[data-slot=dialog-content]'), 'dialog-in', 'dialog-out')
    scrimFades('dialog-overlay')
    unmount()
    render(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete?</AlertDialogTitle><AlertDialogDescription>Gone for good.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>,
    )
    enterAndExit(document.querySelector('[data-slot=alert-dialog-content]'), 'dialog-in', 'dialog-out')
    scrimFades('alert-dialog-overlay')
  })

  it('fades the command palette in and out', () => {
    render(<CommandPalette open onOpenChange={() => {}} shortcut={false}>{null}</CommandPalette>)
    enterAndExit(document.querySelector('[data-slot=command-palette]'), 'dialog-in', 'dialog-out')
    scrimFades('command-palette-overlay')
  })

  it('slides the Sheet from its side, over a fading scrim', () => {
    const { unmount } = render(
      <Sheet open>
        <SheetContent><SheetTitle>Filters</SheetTitle><SheetDescription>Narrow the list</SheetDescription></SheetContent>
      </Sheet>,
    )
    enterAndExit(document.querySelector('[data-slot=sheet-content]'), 'sheet-in-right', 'sheet-out-right')
    scrimFades('sheet-overlay')
    unmount()
    render(
      <Sheet open>
        <SheetContent side="left"><SheetTitle>Menu</SheetTitle><SheetDescription>Sections</SheetDescription></SheetContent>
      </Sheet>,
    )
    enterAndExit(document.querySelector('[data-slot=sheet-content]'), 'sheet-in-left', 'sheet-out-left')
  })

  it('slides Popover, DropdownMenu, Select and Tooltip from the side they open on', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <TooltipProvider>
        <Popover open><PopoverTrigger>Info</PopoverTrigger><PopoverContent>Details</PopoverContent></Popover>
        <DropdownMenu open><DropdownMenuTrigger>Actions</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Edit</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
        <Tooltip open><TooltipTrigger>Help</TooltipTrigger><TooltipContent>Opens the guide</TooltipContent></Tooltip>
      </TooltipProvider>,
    )
    floats(document.querySelector('[data-slot=popover-content]'))
    floats(document.querySelector('[data-slot=dropdown-menu-content]'))
    const tooltip = document.querySelector('[data-slot=tooltip-content]')
    expect(tooltip).toHaveClass('data-[state=delayed-open]:animate-float-in', 'data-[state=instant-open]:animate-float-in', 'data-[side=bottom]:[--float-y:-4px]', 'data-[side=top]:[--float-y:4px]')
    // A tooltip that fades out is still the top layer, and takes the Escape meant for the Dialog under it.
    expect(tooltip).not.toHaveClass('data-[state=closed]:animate-float-out')
    unmount()
    render(
      <Select>
        <SelectTrigger aria-label="Status"><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent><SelectItem value="open">Open</SelectItem></SelectContent>
      </Select>,
    )
    await user.click(screen.getByRole('combobox', { name: 'Status' }))
    floats(document.querySelector('[data-slot=select-content]'))
  })

  it('gives the pickers built on Popover the same motion', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Owner" options={[{ value: 'ana', label: 'Ana' }]} />)
    await user.click(screen.getByRole('combobox', { name: /Owner/ }))
    floats(document.querySelector('[data-slot=popover-content]'))
  })

  it('closes every overlay faster than it opens', () => {
    const theme = readFileSync(join(process.cwd(), 'src/styles/theme.css'), 'utf8')
    const ms = (name: string) => Number(theme.match(new RegExp(`--animate-${name}:[^;]*var\\(--duration-(\\d+)\\)`))?.[1])
    for (const [enter, exit] of [['fade-in', 'fade-out'], ['dialog-in', 'dialog-out'], ['float-in', 'float-out'], ['sheet-in-right', 'sheet-out-right'], ['sheet-in-left', 'sheet-out-left']]) {
      expect(ms(exit!), exit).toBeLessThan(ms(enter!))
      expect(theme).toMatch(new RegExp(`--animate-${exit}:[^;]*var\\(--ease-exit\\)`))
    }
  })
})
