import { DropdownMenuItem, List, ListItem, MediaThumbnail } from 'baseplate-ui'

export default function Clips() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="rounded-lg border border-border bg-surface">
        <List aria-label="Shared clips">
          <ListItem id="reader" href="#reader" leading={<MediaThumbnail src="/media/bench.svg" play text="8 min 46 s" />} title="Setting up the reader" description="Video · 8 min 46 s" />
          <ListItem id="roll" href="#roll" leading={<MediaThumbnail src="/media/paper.svg" />} title="The paper roll" description="Picture" />
          <ListItem id="till" leading={<MediaThumbnail status="processing" />} title="Opening the till" description="Still being made" />
          <ListItem
            id="refunds"
            leading={<MediaThumbnail status="failed" />}
            title="Refunds"
            description="Could not be made: file damaged"
            actionsLabel="Actions for Refunds"
            actions={<DropdownMenuItem>Retry</DropdownMenuItem>}
          />
          <ListItem id="tour" leading={<MediaThumbnail status="removed" />} title="Last year’s tour" description="No longer available" />
        </List>
      </div>
      <div className="rounded-lg border border-border bg-surface">
        <List aria-label="Clips being loaded" loading loadingThumbnail="16/9">{null}</List>
      </div>
    </div>
  )
}
