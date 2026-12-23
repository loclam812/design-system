import { lazy, type ComponentType } from 'react'
import type { Demo } from './types'

const components = import.meta.glob<{ default: ComponentType }>(['../demos/*/*.tsx', '!../demos/*/*.test.tsx'])
const sources = import.meta.glob<string>(['../demos/*/*.tsx', '!../demos/*/*.test.tsx'], { query: '?raw', import: 'default' })

/** Builds the demo list of `src/demos/<slug>/<file>.tsx` files; components and sources load on demand, per component page. */
export function demosOf(slug: string, items: [file: string, title: string, options?: Pick<Demo, 'frame' | 'codeOnly'>][]): Demo[] {
  return items.map(([file, title, options]) => {
    const path = `../demos/${slug}/${file}.tsx`
    const load = components[path]
    const loadSource = sources[path]
    if (!load || !loadSource) throw new Error(`Missing demo file src/demos/${slug}/${file}.tsx`)
    return { title, Component: lazy(load), loadSource, ...options }
  })
}
