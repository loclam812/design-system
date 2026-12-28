import { Button, MediaThumbnail } from 'baseplate-ui'
import { useRef, useState } from 'react'

export default function States() {
  const [status, setStatus] = useState<'failed' | 'processing'>('failed')
  const retried = useRef<HTMLElement>(null)
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      <MediaThumbnail status="processing" title="Setting up the reader" />
      <div className="grid content-start gap-1">
        <MediaThumbnail ref={retried} status={status} title="Opening the till" />
        {status === 'failed' && (
          <>
            <p className="text-small text-fg-muted">File damaged</p>
            <Button
              variant="outline"
              size="sm"
              className="justify-self-start"
              onClick={() => {
                retried.current?.focus()
                setStatus('processing')
              }}
            >
              Retry
            </Button>
          </>
        )}
      </div>
      <MediaThumbnail status="removed" src="/media/bench.svg" title="Last year’s tour" />
      <MediaThumbnail play text="26 s" title="No still picture" label="Play video: No still picture, 26 seconds" href="#no-picture" />
      <MediaThumbnail src="/media/missing.png" title="A picture that does not load" label="Open picture: A picture that does not load" href="#broken" />
      <div className="grid w-16 content-start gap-2">
        <MediaThumbnail status="processing" />
        <MediaThumbnail status="failed" />
        <MediaThumbnail status="removed" />
        <MediaThumbnail play text="26 s" label="Play video: A small clip, 26 seconds" href="#small" />
        <MediaThumbnail label="Open picture: A small picture" href="#small-picture" />
      </div>
    </div>
  )
}
