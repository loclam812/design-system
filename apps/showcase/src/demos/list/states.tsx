import { List, ListItem } from 'design-system'

export default function States() {
  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-surface"><List aria-label="Loading" loading>{null}</List></div>
      <div className="rounded-lg border border-border bg-surface">
        <List aria-label="Files" onShowMore={() => {}}>
          <ListItem id="a" title="Contract.pdf" description="Signed Nov 12" trailing="2 MB" />
          <ListItem id="b" title="Invoice INV-2041.pdf" description="Paid" trailing="140 KB" />
        </List>
      </div>
    </div>
  )
}
