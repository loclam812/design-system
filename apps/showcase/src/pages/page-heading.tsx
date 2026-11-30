import { type ReactNode, useEffect } from 'react'

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · Design System` : 'Design System'
  }, [title])
}

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  usePageTitle(title)
  return (
    <header className="grid max-w-2xl gap-3">
      <h1 className="font-display text-display font-bold tracking-tight sm:text-[40px] sm:leading-[48px]">{title}</h1>
      {children && <p className="text-[16px] leading-7 text-fg-muted">{children}</p>}
    </header>
  )
}
