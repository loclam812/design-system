import { VideoPlayer } from 'baseplate-ui'

const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Reader on', start: 4 },
]

export default function Unavailable() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <VideoPlayer title="Opening the till" src="/media/missing.webm" markers={markers} errorReason="The file is not there." />
      <VideoPlayer title="An old format" src="/media/bench.svg" canRetry={false} />
      <VideoPlayer title="Closing the day" status="processing" />
      <VideoPlayer title="Counting the drawer" status="failed" />
      <VideoPlayer title="Last year’s tour" status="removed" poster="/media/clip.jpg" />
    </div>
  )
}
