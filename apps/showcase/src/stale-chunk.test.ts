import { afterEach, describe, expect, it, vi } from 'vitest'
import { reloadOnStaleChunk } from './stale-chunk'

describe('reloadOnStaleChunk', () => {
  afterEach(() => sessionStorage.clear())

  it('reloads once when a lazy chunk from an older deploy fails to load', () => {
    const reload = vi.fn()
    const stop = reloadOnStaleChunk(reload, () => 1_000)
    const event = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(event)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
    stop()
  })

  it('does not loop: a second failure right after the reload surfaces the error', () => {
    const reload = vi.fn()
    let now = 1_000
    const stop = reloadOnStaleChunk(reload, () => now)
    window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }))
    now += 2_000
    const second = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(second)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(second.defaultPrevented).toBe(false)
    stop()
  })
})
