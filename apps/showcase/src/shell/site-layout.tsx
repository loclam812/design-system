import { Toaster, TooltipProvider } from 'baseplate-ui'
import { useEffect, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

function NavigationBar({ loading }: { loading: boolean }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!loading) return setVisible(false)
    const timer = setTimeout(() => setVisible(true), 150)
    return () => clearTimeout(timer)
  }, [loading])
  if (!visible) return null
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-50 h-0.5 bg-primary motion-safe:animate-pulse">
      <span className="sr-only">Loading page</span>
    </div>
  )
}

export function SiteLayout() {
  const { pathname } = useLocation()
  const loading = useNavigation().state === 'loading'
  return (
    <TooltipProvider>
      <div className="site-backdrop flex min-h-screen flex-col overflow-x-clip">
        <a
          href="#main"
          className="sr-only rounded-md bg-surface focus:not-sr-only focus:px-3 focus:py-2 focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:ring-2 focus:ring-ring focus:shadow-[0_0_0_7px_var(--glow)]"
        >
          Skip to content
        </a>
        <NavigationBar loading={loading} />
        <SiteHeader />
        <main id="main" aria-busy={loading} className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
        <SiteFooter />
      </div>
      <Toaster />
      <ScrollRestoration />
    </TooltipProvider>
  )
}
