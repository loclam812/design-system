import { EmbeddedScreen, PortalContainer, SegmentedControl, SegmentedControlItem, Tabs, TabsContent, TabsList, TabsTrigger } from 'design-system'
import { type ComponentType, useState } from 'react'
import { CodeBlock } from '../code/code-block'

const viewports = { desktop: '100%', tablet: 768, phone: 390 } as const
type Viewport = keyof typeof viewports

interface ScreenPreviewProps {
  title: string
  Screen: ComponentType<{ state?: string }>
  files: { name: string; source: string }[]
  states?: { value: string; label: string }[]
  note?: string
}

export function ScreenPreview({ title, Screen, files, states, note }: ScreenPreviewProps) {
  const [viewport, setViewport] = useState<Viewport>('desktop')
  const [state, setState] = useState(states?.[0]?.value ?? '')
  const [frame, setFrame] = useState<HTMLDivElement | null>(null)

  return (
    <Tabs defaultValue="preview">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">View code</TabsTrigger>
        </TabsList>
        <div className="flex flex-wrap items-center gap-3">
          {states && (
            <SegmentedControl aria-label="Demo state" value={state} onValueChange={setState}>
              {states.map((option) => (
                <SegmentedControlItem key={option.value} value={option.value}>
                  {option.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          )}
          <SegmentedControl aria-label="Viewport width" value={viewport} onValueChange={(v) => setViewport(v as Viewport)}>
            <SegmentedControlItem value="desktop">Desktop</SegmentedControlItem>
            <SegmentedControlItem value="tablet">Tablet</SegmentedControlItem>
            <SegmentedControlItem value="phone">Phone</SegmentedControlItem>
          </SegmentedControl>
        </div>
      </div>
      <TabsContent value="preview">
        {note && <p className="pb-3 text-small text-fg-muted">{note}</p>}
        <section aria-label={`${title} preview`} className="overflow-x-auto rounded-xl border border-border bg-surface-2 p-3 sm:p-5">
          <div
            ref={setFrame}
            className="@container relative mx-auto h-[720px] shrink-0 overflow-hidden rounded-lg border border-border bg-bg text-fg shadow-sm [contain:layout]"
            style={{ width: viewports[viewport] }}
            data-testid="viewport"
          >
            <div className="h-full overflow-auto">
              <PortalContainer container={frame}>
                <EmbeddedScreen>
                  <Screen key={state} state={state || undefined} />
                </EmbeddedScreen>
              </PortalContainer>
            </div>
          </div>
        </section>
      </TabsContent>
      <TabsContent value="code">
        <Tabs defaultValue={files[0]?.name}>
          <TabsList aria-label="Source files">
            {files.map((file) => (
              <TabsTrigger key={file.name} value={file.name}>
                {file.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {files.map((file) => (
            <TabsContent key={file.name} value={file.name}>
              <CodeBlock code={file.source} lang="tsx" />
            </TabsContent>
          ))}
        </Tabs>
      </TabsContent>
    </Tabs>
  )
}
