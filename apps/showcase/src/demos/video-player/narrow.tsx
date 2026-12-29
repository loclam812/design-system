import { Card, CardContent, VideoPlayer } from 'baseplate-ui'

const sources = [
  { src: '/media/long.webm', type: 'video/webm' },
  { src: '/media/long.mp4', type: 'video/mp4' },
]
const markers = [
  { title: 'Unpacking', start: 0 },
  { title: 'Lesegerät einschalten und mit der Kasse am Empfang verbinden', start: 20, end: 45 },
]
const captions = [{ src: '/media/clip.en.vtt', lang: 'en', label: 'English' }]

export default function Narrow() {
  return (
    <Card className="w-80 max-w-full">
      <CardContent>
        <VideoPlayer title="In a narrow card" src={sources} markers={markers} captions={captions} />
      </CardContent>
    </Card>
  )
}
