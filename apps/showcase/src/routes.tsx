import type { RouteObject } from 'react-router'
import { SiteLayout } from './shell/site-layout'

function LoadingFallback() {
  return (
    <div role="status" className="py-24 text-center text-sm text-muted-foreground">
      Loading…
    </div>
  )
}

export const routes: RouteObject[] = [
  {
    element: <SiteLayout />,
    children: [
      {
        HydrateFallback: LoadingFallback,
        children: [
          { path: '/', lazy: async () => ({ Component: (await import('./pages/home')).HomePage }) },
          { path: '/components', lazy: async () => ({ Component: (await import('./pages/components-index')).ComponentsIndexPage }) },
          { path: '/components/:slug', lazy: async () => ({ Component: (await import('./pages/component-page')).ComponentPage }) },
          { path: '/examples', lazy: async () => ({ Component: (await import('./pages/examples-index')).ExamplesIndexPage }) },
          { path: '/examples/:slug', lazy: async () => ({ Component: (await import('./pages/example-page')).ExamplePage }) },
          { path: '/layouts', lazy: async () => ({ Component: (await import('./pages/layouts-index')).LayoutsIndexPage }) },
          { path: '/layouts/:slug', lazy: async () => ({ Component: (await import('./pages/layout-page')).LayoutPage }) },
          { path: '/foundations', lazy: async () => ({ Component: (await import('./pages/foundations')).FoundationsPage }) },
          { path: '/get-started', lazy: async () => ({ Component: (await import('./pages/get-started')).GetStartedPage }) },
          { path: '*', lazy: async () => ({ Component: (await import('./pages/not-found')).NotFound }) },
        ],
      },
    ],
  },
]
