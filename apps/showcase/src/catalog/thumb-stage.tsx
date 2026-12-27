import { EmbeddedScreen } from 'baseplate-ui'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

const PADDING = 32

/** Fixed-height preview stage: content larger than the stage is scaled down to fit, never clipped. */
export function ThumbStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const stageEl = stage.current
    const contentEl = content.current
    if (!stageEl || !contentEl) return
    const fit = () => {
      contentEl.style.zoom = '1'
      const { offsetWidth: width, offsetHeight: height } = contentEl
      const scale = width && height ? Math.min(1, (stageEl.clientWidth - PADDING) / width, (stageEl.clientHeight - PADDING) / height) : 1
      contentEl.style.zoom = String(scale > 0 ? scale : 1)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(stageEl)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={stage}
      inert
      aria-hidden="true"
      className="flex h-48 items-center-safe justify-center-safe overflow-hidden border-b border-border bg-surface-2 p-4"
    >
      <div ref={content} className="w-max"><EmbeddedScreen>{children}</EmbeddedScreen></div>
    </div>
  )
}
