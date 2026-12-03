/** Overlays `labels` on `defaults`, ignoring entries that are explicitly `undefined`. */
export function mergeLabels<T extends object>(defaults: T, labels?: Partial<T>): T {
  return { ...defaults, ...Object.fromEntries(Object.entries(labels ?? {}).filter(([, value]) => value !== undefined)) }
}
