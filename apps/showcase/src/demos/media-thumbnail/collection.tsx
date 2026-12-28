import { Button, EmptyState, MediaThumbnail, SegmentedControl, SegmentedControlItem, Skeleton } from 'baseplate-ui'
import { Film } from 'lucide-react'
import { useState } from 'react'

export default function Collection() {
  const [state, setState] = useState('loading')
  return (
    <div className="grid w-full max-w-md gap-4">
      <SegmentedControl aria-label="Request" value={state} onValueChange={setState}>
        <SegmentedControlItem value="loading">Loading</SegmentedControlItem>
        <SegmentedControlItem value="loaded">Loaded</SegmentedControlItem>
        <SegmentedControlItem value="failed">Failed</SegmentedControlItem>
        <SegmentedControlItem value="none">None</SegmentedControlItem>
      </SegmentedControl>
      {state === 'loading' && (
        <div className="grid grid-cols-2 gap-4">
          <span role="status" className="sr-only">Loading</span>
          {[0, 1].map((tile) => (
            <div key={tile} className="grid gap-1.5">
              <Skeleton className="aspect-video h-auto" />
              <Skeleton className="w-2/3" />
            </div>
          ))}
        </div>
      )}
      {state === 'loaded' && (
        <div className="grid grid-cols-2 gap-4">
          <MediaThumbnail src="/media/bench.svg" play text="26 s" title="Setting up the reader" label="Play video: Setting up the reader, 26 seconds" href="#reader" />
          <MediaThumbnail src="/media/paper.svg" play text="8 min 46 s" title="Cleaning" label="Play video: Cleaning, 8 minutes 46 seconds" href="#cleaning" />
        </div>
      )}
      {state === 'failed' && (
        <div className="grid justify-items-start gap-2">
          <p role="status" className="text-body">Could not load the clips.</p>
          <Button variant="outline" size="sm" onClick={() => setState('loading')}>Retry</Button>
        </div>
      )}
      {state === 'none' && <EmptyState icon={<Film />} title="No clips yet" description="Clips appear here once they are added" />}
    </div>
  )
}
