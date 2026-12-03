import { DirectionProvider } from 'design-system'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { routes } from './routes'
import { initSiteTheme, useSiteTheme } from './theme'

const router = createBrowserRouter(routes)
initSiteTheme()

export function App() {
  const { dir } = useSiteTheme()
  return (
    <DirectionProvider dir={dir}>
      <RouterProvider router={router} />
    </DirectionProvider>
  )
}
