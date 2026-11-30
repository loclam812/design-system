import type { ComponentType, ReactNode } from 'react'

export const groups = ['Form', 'Overlay', 'Navigation', 'Display', 'Layout'] as const
export type Group = (typeof groups)[number]

export type Demo = {
  title: string
  Component: ComponentType
  loadSource: () => Promise<string>
  /** Preview inside a resizable viewport-like box (layout components). */
  frame?: boolean
  /** Show the source only; the demo is not rendered. */
  codeOnly?: boolean
}

export type Control =
  | { name: string; label: string; kind: 'options'; options: string[] }
  | { name: string; label: string; kind: 'boolean' }
  | { name: string; label: string; kind: 'range'; min: number; max: number; step?: number }

export type ControlValues = Record<string, string | boolean | number>

export type Playground = {
  controls: Control[]
  defaults: ControlValues
  render: (values: ControlValues) => ReactNode
  code: (values: ControlValues) => string
}

export type CatalogEntry = {
  slug: string
  name: string
  group: Group
  summary: string
  exports: string[]
  demos: Demo[]
  Thumbnail: ComponentType
  /** Keys of rules.json to show; defaults to [name]. */
  ruleKeys?: string[]
  playground?: Playground
}
