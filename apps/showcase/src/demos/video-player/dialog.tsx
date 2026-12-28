import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, VideoPlayer } from 'baseplate-ui'

const sources = [
  { src: '/media/clip.webm', type: 'video/webm' },
  { src: '/media/clip.mp4', type: 'video/mp4' },
]
const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Reader on', start: 4 },
]

export default function InDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary">Watch the clip</Button></DialogTrigger>
      <DialogContent size="xl" aria-describedby={undefined}>
        <DialogHeader><DialogTitle>Setting up the reader</DialogTitle></DialogHeader>
        <VideoPlayer title="Clip" src={sources} poster="/media/clip.jpg" markers={markers} autoPlay />
      </DialogContent>
    </Dialog>
  )
}
