import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { prefersMotion } from './motion'

export type Tenant = 'default' | 'clinic' | 'warm'
export type Mode = 'light' | 'dark' | 'auto'
export type Dir = 'ltr' | 'rtl'

export const tenants: readonly Tenant[] = ['default', 'clinic', 'warm']
export const modes: readonly Mode[] = ['light', 'dark', 'auto']
export const dirs: readonly Dir[] = ['ltr', 'rtl']

const TENANT_KEY = 'ds-tenant'
const MODE_KEY = 'ds-mode'
const DIR_KEY = 'ds-dir'

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return allowed.find((item) => item === value) ?? fallback
  } catch {
    return fallback
  }
}

function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage can be blocked (private mode); the choice then lasts for this visit only.
  }
}

export function applyTheme(tenant: Tenant, mode: Mode, dir: Dir = 'ltr') {
  const root = document.documentElement
  if (tenant === 'default') delete root.dataset.tenant
  else root.dataset.tenant = tenant
  if (mode === 'auto') delete root.dataset.mode
  else root.dataset.mode = mode
  root.dir = dir
}

const listeners = new Set<() => void>()
let state = { tenant: readStored(TENANT_KEY, tenants, 'default'), mode: readStored(MODE_KEY, modes, 'auto'), dir: readStored(DIR_KEY, dirs, 'ltr') }

function update(next: Partial<typeof state>) {
  state = { ...state, ...next }
  applyTheme(state.tenant, state.mode, state.dir)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

const getSnapshot = () => state

export function initSiteTheme() {
  applyTheme(state.tenant, state.mode, state.dir)
}

export function resetSiteTheme() {
  state = { tenant: readStored(TENANT_KEY, tenants, 'default'), mode: readStored(MODE_KEY, modes, 'auto'), dir: readStored(DIR_KEY, dirs, 'ltr') }
  applyTheme(state.tenant, state.mode, state.dir)
  listeners.forEach((listener) => listener())
}

export type Origin = { x: number; y: number }

function animateChange(change: () => void, origin?: Origin) {
  const root = document.documentElement
  if (!document.startViewTransition || !prefersMotion()) return change()
  if (origin) {
    root.style.setProperty('--vt-x', `${origin.x}px`)
    root.style.setProperty('--vt-y', `${origin.y}px`)
    root.style.setProperty('--vt-r', `${Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y))}px`)
  }
  root.dataset.vt = origin ? 'reveal' : 'fade'
  document.startViewTransition(() => flushSync(change)).finished.finally(() => delete root.dataset.vt)
}

function setTenant(tenant: Tenant) {
  writeStored(TENANT_KEY, tenant)
  animateChange(() => update({ tenant }))
}

function setMode(mode: Mode, origin?: Origin) {
  writeStored(MODE_KEY, mode)
  animateChange(() => update({ mode }), origin)
}

function setDir(dir: Dir) {
  writeStored(DIR_KEY, dir)
  update({ dir })
}

export function useSiteTheme() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot)
  return { tenant: snapshot.tenant, mode: snapshot.mode, dir: snapshot.dir, setTenant, setMode, setDir }
}
