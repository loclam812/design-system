import { Button, VideoPlayer, type VideoPlayerMarker } from 'baseplate-ui'
import { useRef, useState } from 'react'

const sources = [
  { src: '/media/clip.webm', type: 'video/webm' },
  { src: '/media/clip.mp4', type: 'video/mp4' },
]
const moments: VideoPlayerMarker[] = [{ title: 'Unpacking', start: 0 }, { title: 'Reader on', start: 4 }]

export default function Waiting() {
  const video = useRef<HTMLVideoElement>(null)
  const [markers, setMarkers] = useState<'loading' | 'failed' | undefined>('loading')
  return (
    <div className="grid w-full max-w-xl gap-3">
      <VideoPlayer
        title="Waiting"
        src={sources}
        videoRef={video}
        markers={markers ? undefined : moments}
        markersStatus={markers}
        onRetryMarkers={() => {
          setMarkers('loading')
          setTimeout(() => setMarkers(undefined), 1000)
        }}
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => setMarkers('failed')}>Fail the moments</Button>
        <Button variant="outline" size="sm" onClick={() => video.current?.dispatchEvent(new Event('waiting'))}>Run out of data</Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            // Stands in for a network that drops, which a static page cannot cause.
            Object.defineProperty(video.current!, 'error', { configurable: true, value: { code: 2 } })
            video.current!.dispatchEvent(new Event('error'))
          }}
        >
          Lose the connection
        </Button>
      </div>
    </div>
  )
}
