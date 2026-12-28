import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from 'baseplate-ui'

export default function Wide() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">Open recording</Button></DialogTrigger>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>Recording</DialogTitle>
          <DialogDescription>A wide dialog keeps the picture large with a list beside it.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 min-[900px]:flex-row">
          <div className="aspect-video w-full min-w-0 rounded-md bg-surface-3 min-[900px]:flex-1 min-[900px]:self-start" />
          <ul className="grid shrink-0 content-start gap-2 text-body min-[900px]:w-70">
            <li>0:00 Introduction</li>
            <li>1:12 First step</li>
            <li>2:40 Second step</li>
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}
