import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from 'baseplate-ui'
import { useEffect, useState } from 'react'

export default function FullScreen() {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [full, setFull] = useState(false)
  const [speed, setSpeed] = useState('1')

  useEffect(() => {
    const changed = () => setFull(box !== null && document.fullscreenElement === box)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [box])

  return (
    <div ref={setBox} className="flex w-80 max-w-full flex-wrap items-center justify-center gap-2 rounded-md border border-border bg-surface p-6 text-fg">
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="outline">Playback speed</Button></DropdownMenuTrigger>
        <DropdownMenuContent container={full ? box : undefined}>
          <DropdownMenuLabel>Speed</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={speed} onValueChange={setSpeed}>
            <DropdownMenuRadioItem value="0.5">0.5×</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="1">Normal</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="1.5">1.5×</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="2">2×</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button variant="ghost" onClick={() => void (full ? document.exitFullscreen() : box?.requestFullscreen?.())}>
        {full ? 'Leave full screen' : 'Full screen'}
      </Button>
    </div>
  )
}
