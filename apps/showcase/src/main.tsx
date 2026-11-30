import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import { reloadOnStaleChunk } from './stale-chunk'
import './styles.css'

reloadOnStaleChunk()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
