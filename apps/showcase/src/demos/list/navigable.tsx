import { List, ListItem } from 'design-system'
import { Inbox, Star, Undo2 } from 'lucide-react'

export default function Navigable() {
  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-surface">
      <List aria-label="To review">
        <ListItem id="returns" href="#returns" leading={<Undo2 />} title="Returns" description="Waiting for a refund decision" trailing="7" />
        <ListItem id="reviews" href="#reviews" leading={<Star />} title="Reviews to answer" description="Older than two days" trailing="2" />
        <ListItem id="tickets" href="#tickets" leading={<Inbox />} title="Unassigned tickets" description="No owner yet" trailing="4" />
        <ListItem id="refund" href="#refund" leading={<Undo2 />} title="Refund asked for after the return window, with a photo of the damaged box" description="A long title takes a second line" trailing="1" />
      </List>
    </div>
  )
}
