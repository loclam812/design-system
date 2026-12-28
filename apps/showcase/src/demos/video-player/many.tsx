import { VideoPlayer } from 'baseplate-ui'

const sources = [
  { src: '/media/long.webm', type: 'video/webm' },
  { src: '/media/long.mp4', type: 'video/mp4' },
]
const markers = [
  { title: 'Switch the reader on and connect it to the till at the front desk', start: 1 },
  { title: 'Lesegerät einschalten und verbinden', start: 3 },
  ...Array.from({ length: 34 }, (_, i) => ({ title: `Check ${i + 1}`, start: 5 + i * 2, end: i % 9 === 0 ? 12 + i * 2 : undefined })),
]

export default function Many() {
  return (
    <div className="w-240 max-w-full">
      <VideoPlayer title="A long recording" src={sources} markers={markers} />
    </div>
  )
}
