import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from 'baseplate-ui'
import { Maximize, Minimize } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function FullScreen() {
  const [box, setBox] = useState<HTMLDivElement | null>(null)
  const [full, setFull] = useState(false)
  const name = full ? 'Leave full screen' : 'Full screen'
  const Icon = full ? Minimize : Maximize

  useEffect(() => {
    const changed = () => setFull(box !== null && document.fullscreenElement === box)
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [box])

  return (
    <div ref={setBox} className="flex w-80 max-w-full flex-wrap items-center justify-center rounded-md border border-border bg-surface p-10 text-fg">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" iconOnly aria-label={name} onClick={() => void (full ? document.exitFullscreen() : box?.requestFullscreen?.())}>
              <Icon aria-hidden />
            </Button>
          </TooltipTrigger>
          <TooltipContent container={full ? box : undefined}>{name}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}
