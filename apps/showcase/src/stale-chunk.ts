const KEY = 'ds-stale-chunk-reload'
const WINDOW_MS = 10_000

function readStamp() {
  try {
    return Number(sessionStorage.getItem(KEY)) || 0
  } catch {
    return 0
  }
}

function writeStamp(value: number) {
  try {
    sessionStorage.setItem(KEY, String(value))
  } catch {
    // Without storage the guard cannot persist across the reload; the reload still happens once per page load.
  }
}

/** After a deploy, a tab opened earlier asks for hashed chunks that no longer exist; reload once to pick up the new build. */
export function reloadOnStaleChunk(reload: () => void = () => location.reload(), now: () => number = Date.now) {
  const onPreloadError = (event: Event) => {
    const last = readStamp()
    if (last && now() - last < WINDOW_MS) return
    event.preventDefault()
    writeStamp(now())
    reload()
  }
  window.addEventListener('vite:preloadError', onPreloadError)
  return () => window.removeEventListener('vite:preloadError', onPreloadError)
}
