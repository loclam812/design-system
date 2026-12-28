import { Card, CardContent, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger, MediaThumbnail } from 'baseplate-ui'

export default function Tiles() {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="grid grid-cols-2 gap-4">
        <div className="grid content-start gap-1">
          <Dialog>
            <DialogTrigger asChild>
              <MediaThumbnail src="/media/bench.svg" play text="26 s" title="Setting up the reader" label="Play video: Setting up the reader, 26 seconds" />
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>Setting up the reader</DialogTitle>
              <DialogDescription>The product puts its player here.</DialogDescription>
            </DialogContent>
          </Dialog>
          <p className="text-small text-fg-muted">Added today</p>
        </div>
        <div className="grid content-start gap-1">
          <MediaThumbnail src="/media/paper.svg" play text="8 min 46 s" title="Cleaning" label="Play video: Cleaning, 8 minutes 46 seconds" href="#cleaning" />
          <p className="text-small text-fg-muted">Added Nov 12</p>
        </div>
        <MediaThumbnail src="/media/bench.svg" title="A long title about replacing the paper roll and checking the last printed receipt" label="Open picture: A long title about replacing the paper roll and checking the last printed receipt" href="#roll" />
        <MediaThumbnail src="/media/paper.svg" play text="1 Std. 12 Min. 8 Sek." title="Die ganze Schulung" label="Video abspielen: Die ganze Schulung, 1 Stunde 12 Minuten 8 Sekunden" href="#schulung" />
      </CardContent>
    </Card>
  )
}
