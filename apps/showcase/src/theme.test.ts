import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { resetSiteTheme, useSiteTheme } from './theme'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  delete document.documentElement.dataset.tenant
  delete document.documentElement.dataset.mode
  resetSiteTheme()
})

describe('useSiteTheme', () => {
  it('sets data-tenant on <html> and persists it', () => {
    const { result } = renderHook(() => useSiteTheme())
    act(() => result.current.setTenant('clinic'))
    expect(document.documentElement.dataset.tenant).toBe('clinic')
    expect(localStorage.getItem('ds-tenant')).toBe('clinic')
    expect(result.current.tenant).toBe('clinic')
  })

  it('removes data-mode for auto and sets it for dark', () => {
    const { result } = renderHook(() => useSiteTheme())
    act(() => result.current.setMode('dark'))
    expect(document.documentElement.dataset.mode).toBe('dark')
    act(() => result.current.setMode('auto'))
    expect(document.documentElement.dataset.mode).toBeUndefined()
  })

  it('restores the stored choice on a fresh mount', () => {
    localStorage.setItem('ds-tenant', 'warm')
    localStorage.setItem('ds-mode', 'dark')
    resetSiteTheme()
    const { result } = renderHook(() => useSiteTheme())
    expect(result.current).toMatchObject({ tenant: 'warm', mode: 'dark' })
    expect(document.documentElement.dataset.tenant).toBe('warm')
  })

  it('falls back to defaults when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    resetSiteTheme()
    const { result } = renderHook(() => useSiteTheme())
    expect(result.current).toMatchObject({ tenant: 'default', mode: 'auto' })
    act(() => result.current.setTenant('warm'))
    expect(document.documentElement.dataset.tenant).toBe('warm')
  })

  it('keeps the theme when a second consumer mounts and storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const first = renderHook(() => useSiteTheme())
    act(() => first.result.current.setTenant('warm'))
    const second = renderHook(() => useSiteTheme())
    expect(second.result.current.tenant).toBe('warm')
    expect(document.documentElement.dataset.tenant).toBe('warm')
  })
})
