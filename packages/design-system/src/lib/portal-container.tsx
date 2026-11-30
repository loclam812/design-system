import { createContext, type ReactNode, useContext } from 'react'

const PortalContainerContext = createContext<HTMLElement | null>(null)

/**
 * Rules:
 * - Dialogs, alert dialogs and sheets inside render into `container` instead of `document.body`.
 * - Give the container `contain: layout` (or a transform) so their fixed scrim and panel fill the container, not the window.
 * - Use it for previews and embedded frames; an app normally needs none.
 */
export function PortalContainer({ container, children }: { container: HTMLElement | null; children: ReactNode }) {
  return <PortalContainerContext.Provider value={container}>{children}</PortalContainerContext.Provider>
}

export function usePortalContainer() {
  return useContext(PortalContainerContext) ?? undefined
}
