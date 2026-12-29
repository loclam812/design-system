import {
  Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Lightbox, type LightboxPicture, MediaThumbnail, VideoPlayer,
} from 'baseplate-ui'
import { useRef, useState } from 'react'

function Mark({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d={d} />
    </svg>
  )
}

export default function TicketPictures() {
  const [index, setIndex] = useState<number>()
  const [shared, setShared] = useState<string>()
  const tiles = useRef<(HTMLElement | null)[]>([])
  const opened = useRef(0)

  const picture = (file: string, title: string, width: number, height: number): LightboxPicture => ({
    src: `/media/${file}.svg?ticket`,
    thumbnail: `/media/${file}.svg`,
    width,
    height,
    title,
    actions: [
      { label: 'Download', icon: <Mark d="M12 4v11m-5-5 5 5 5-5M5 20h14" />, href: `/media/${file}.svg`, download: true },
      { label: 'Share', icon: <Mark d="M4 12v8h16v-8M12 15V3m-5 5 5-5 5 5" />, onSelect: () => setShared(title) },
    ],
  })
  const tickets = [
    { still: '/media/shelf.svg', picture: { ...picture('shelf', 'Der Kartenleser nach der zweiten Reinigung, mit eingelegter Belegrolle und geschlossener Abdeckung', 1600, 900), text: 'Die Anzeige bleibt grün, solange das Gerät bereit ist. Sie wird gelb, während der Testbeleg gedruckt wird, und rot, wenn das Papier aufgebraucht ist. Bitte prüfen Sie vor der ersten Zahlung des Tages das Kabel an der Rückseite und starten Sie das Gerät danach neu.' } },
    { still: '/media/hills.svg', picture: picture('hills', 'Hills at night', 360, 640) },
    { still: '/media/clip.jpg', video: true, picture: { title: 'The fault, filmed', video: <VideoPlayer title="The fault, filmed" src="/media/tall.webm" poster="/media/tall.jpg" shape="9/16" /> } },
    { still: '/media/pano.svg', picture: picture('pano', 'The view from the counter', 2400, 480) },
    { still: '/media/small.svg', picture: picture('small', 'A button, close up', 160, 120) },
    { still: '/media/clip.jpg', video: true, picture: { title: 'Still being made', video: <VideoPlayer title="Still being made" status="processing" /> } },
  ]

  return (
    <div className="@container grid w-3xl max-w-full gap-3">
      <p className="text-body font-medium">Sent by the customer</p>
      <div className="grid grid-cols-2 gap-3 @min-[480px]:grid-cols-3">
        {tickets.map(({ still, video, picture }, i) => (
          <MediaThumbnail
            key={picture.title}
            ref={(node) => void (tiles.current[i] = node)}
            shape="1/1"
            src={still}
            play={video}
            label={`Open from the ticket: ${picture.title}`}
            onClick={() => {
              opened.current = i
              setIndex(i)
            }}
          />
        ))}
      </div>
      <Lightbox
        pictures={tickets.map((ticket) => ticket.picture)}
        index={index}
        onIndexChange={setIndex}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          tiles.current[opened.current]?.focus()
        }}
      />
      <Dialog open={shared !== undefined} onOpenChange={(open) => !open && setShared(undefined)}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Share the picture</DialogTitle>
            <DialogDescription>{shared}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setShared(undefined)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
