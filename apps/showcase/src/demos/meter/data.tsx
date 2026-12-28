import { Button, Card, CardContent, CardHeader, CardTitle, Meter, SegmentedControl, SegmentedControlItem } from 'baseplate-ui'
import { useRef, useState } from 'react'

export default function Data() {
  const [state, setState] = useState('loading')
  const loading = state === 'loading'
  const title = useRef<HTMLHeadingElement>(null)
  // Retry removes itself, so focus moves to the card's title instead of falling to the page.
  const retry = () => {
    title.current?.focus()
    setState('loading')
  }
  return (
    <div className="grid w-full max-w-sm gap-4">
      <SegmentedControl aria-label="Request" className="flex-wrap" value={state} onValueChange={setState}>
        <SegmentedControlItem value="loading">Loading</SegmentedControlItem>
        <SegmentedControlItem value="loaded">Loaded</SegmentedControlItem>
        <SegmentedControlItem value="partial">Partial</SegmentedControlItem>
        <SegmentedControlItem value="failed">Failed</SegmentedControlItem>
      </SegmentedControl>
      <Card>
        <CardHeader><CardTitle ref={title} tabIndex={-1}>Bookings by time of day</CardTitle></CardHeader>
        <CardContent className="grid gap-4">
          {loading && <span role="status" className="sr-only">Loading</span>}
          {state === 'failed' ? (
            <div className="flex flex-wrap items-center gap-3">
              <p role="status" className="text-body">Could not load the bookings.</p>
              <Button variant="outline" size="sm" onClick={retry}>Retry</Button>
            </div>
          ) : (
            <>
              <Meter label="Morning" loading={loading} value={29} max={64} detail="29 of 64" />
              <Meter label="Afternoon" loading={loading} value={state === 'partial' ? null : 37} max={64} detail="37 of 64" reason={state === 'partial' ? 'Could not load' : undefined} />
              {state === 'partial' && <Button variant="outline" size="sm" className="justify-self-start" onClick={retry}>Retry</Button>}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
