import { Button, EmptyState, Lightbox, type LightboxPicture, MediaThumbnail } from 'baseplate-ui'
import { ImageOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function Problems() {
  const [index, setIndex] = useState<number>()
  const [fetched, setFetched] = useState<'failed' | 'waiting' | 'done'>('failed')
  const [single, setSingle] = useState<number>()
  const [deleted, setDeleted] = useState(false)
  const [empty, setEmpty] = useState(false)
  const emptyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (fetched !== 'waiting') return
    const timer = setTimeout(() => setFetched('done'), 1500)
    return () => clearTimeout(timer)
  }, [fetched])
  useEffect(() => {
    if (empty) emptyRef.current?.focus()
  }, [empty])

  const late: LightboxPicture | undefined =
    fetched === 'failed' ? { status: 'failed' } : fetched === 'done' ? { src: '/media/square.svg', title: 'Fetched at last' } : undefined
  const trash = (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7" />
    </svg>
  )

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setIndex(0)}>A file that does not load</Button>
        <Button variant="secondary" onClick={() => setIndex(1)}>Data that failed to come</Button>
      </div>
      <Lightbox
        pictures={[{ src: '/media/missing.png', title: 'The broken one' }, late]}
        total={2}
        index={index}
        onIndexChange={setIndex}
        onRetry={() => setFetched('waiting')}
      />
      {empty ? (
        <div ref={emptyRef} tabIndex={-1}>
          <EmptyState icon={<ImageOff />} title="No pictures" description="Pictures appear here once they are added" />
        </div>
      ) : (
        <div className="w-40">
          <MediaThumbnail shape="1/1" src="/media/square.svg" title="The only picture" label="Open picture: The only picture" onClick={() => setSingle(0)} />
        </div>
      )}
      <Lightbox
        pictures={[deleted ? { status: 'removed' } : { src: '/media/square.svg', width: 800, height: 800, title: 'The only picture', actions: [{ label: 'Delete', icon: trash, onSelect: () => setDeleted(true) }] }]}
        index={single}
        onIndexChange={setSingle}
        onCloseAutoFocus={(event) => {
          if (!deleted) return
          event.preventDefault()
          setEmpty(true)
        }}
      />
    </div>
  )
}
