import { createContext, type ComponentPropsWithoutRef, type ReactNode, useContext } from 'react'

const EmbeddedContext = createContext(false)

/**
 * Rules:
 * - Wrap a whole screen (AppShell, AuthLayout) shown inside a page that has its own `main`: a preview, a template gallery, a docs page. Its content column is then a `div`.
 * - A page has one `main`, so an app that renders its own screens never needs this.
 */
export function EmbeddedScreen({ children }: { children: ReactNode }) {
  return <EmbeddedContext value>{children}</EmbeddedContext>
}

/** Whether the screen sits inside EmbeddedScreen, on a page with its own `main`. */
export const useEmbedded = () => useContext(EmbeddedContext)

/** The `main` landmark of a full-page layout, or a `div` inside EmbeddedScreen. */
export function MainLandmark(props: ComponentPropsWithoutRef<'main'>) {
  const Tag = useEmbedded() ? 'div' : 'main'
  return <Tag {...props} />
}
