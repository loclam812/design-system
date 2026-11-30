import { createBrowserRouter, RouterProvider } from 'react-router'
import { routes } from './routes'
import { initSiteTheme } from './theme'

const router = createBrowserRouter(routes)
initSiteTheme()

export function App() {
  return <RouterProvider router={router} />
}
