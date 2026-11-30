import { render, screen } from '@testing-library/react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  PortalContainer,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '../index.js'

describe('PortalContainer', () => {
  const overlays = [
    ['Edit visit', <Dialog open><DialogContent><DialogTitle>Edit visit</DialogTitle><DialogDescription>Change the time.</DialogDescription></DialogContent></Dialog>],
    ['Cancel visit?', <AlertDialog open><AlertDialogContent><AlertDialogTitle>Cancel visit?</AlertDialogTitle><AlertDialogDescription>The slot is released.</AlertDialogDescription></AlertDialogContent></AlertDialog>],
    ['Ana Weber', <Sheet open><SheetContent><SheetTitle>Ana Weber</SheetTitle><SheetDescription>Patient record</SheetDescription></SheetContent></Sheet>],
  ] as const

  it.each(overlays)('renders "%s" inside the given element', (title, overlay) => {
    const frame = document.createElement('div')
    document.body.append(frame)
    const { unmount } = render(<PortalContainer container={frame}>{overlay}</PortalContainer>)
    expect(frame).toContainElement(screen.getByText(title))
    unmount()
    frame.remove()
  })

  it('falls back to document.body without a provider', () => {
    const { container } = render(overlays[0][1])
    const title = screen.getByText('Edit visit')
    expect(document.body).toContainElement(title)
    expect(container).not.toContainElement(title)
  })
})
