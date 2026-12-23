import { type Ref, type RefCallback, type RefObject, useCallback } from 'react'

/** One ref callback for an element the component reads itself and the consumer may also ask for. */
export function useMergedRef<T>(own: RefObject<T | null>, given: Ref<T> | undefined): RefCallback<T> {
  return useCallback((node: T | null) => {
    own.current = node
    if (typeof given === 'function') return given(node)
    if (given) given.current = node
  }, [own, given])
}
