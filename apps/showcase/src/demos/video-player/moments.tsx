import { VideoPlayer } from 'baseplate-ui'

const sources = [
  { src: '/media/clip.webm', type: 'video/webm' },
  { src: '/media/clip.mp4', type: 'video/mp4' },
]
const captions = [
  { src: '/media/clip.en.vtt', lang: 'en', label: 'English' },
  { src: '/media/clip.de.vtt', lang: 'de', label: 'Deutsch' },
]
const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Reader on', start: 2 },
  { title: 'Pairing', start: 4, end: 8 },
  { title: 'Green light', start: 6 },
  { title: 'Back on the stand', start: 9 },
]

export default function Moments() {
  return (
    <div className="w-240 max-w-full">
      <VideoPlayer title="Setting up the reader" src={sources} poster="/media/clip.jpg" captions={captions} markers={markers} />
    </div>
  )
}
