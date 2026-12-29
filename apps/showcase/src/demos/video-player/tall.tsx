import { VideoPlayer } from 'baseplate-ui'

const sources = [
  { src: '/media/tall.webm', type: 'video/webm' },
  { src: '/media/tall.mp4', type: 'video/mp4' },
]
const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Reader on', start: 3 },
]

export default function Tall() {
  return (
    <div className="w-240 max-w-full">
      <VideoPlayer title="A clip from a phone" shape="9/16" src={sources} poster="/media/tall.jpg" markers={markers} />
    </div>
  )
}
