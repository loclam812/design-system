import { List, ListItem } from 'baseplate-ui'

export default function DisabledSelected() {
  return (
    <div className="w-full max-w-xs rounded-lg border border-border bg-surface">
      <List aria-label="Locked billing cycle" selectionMode="single" defaultSelected={['yearly']}>
        <ListItem id="yearly" title="Yearly" description="Fixed until your contract ends" disabled />
        <ListItem id="two-years" title="Every two years" description="Not on your plan" disabled />
      </List>
    </div>
  )
}
