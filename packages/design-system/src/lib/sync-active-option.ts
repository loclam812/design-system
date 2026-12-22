/**
 * Ref for a cmdk `Command`. While filtering, cmdk 1.1.1 reads the highlighted item before React has moved
 * `aria-selected`, so its input keeps `aria-activedescendant` on the previous item, or on none, and a screen reader
 * names an option that Enter will not pick. This points the input at the item that is highlighted in the DOM.
 */
export function syncActiveOption(root: HTMLElement | null) {
  if (!root) return
  const sync = () => {
    const input = root.querySelector('[cmdk-input]')
    const active = root.querySelector('[cmdk-item][aria-selected="true"]')?.id
    if (!input || input.getAttribute('aria-activedescendant') === (active ?? null)) return
    if (active) input.setAttribute('aria-activedescendant', active)
    else input.removeAttribute('aria-activedescendant')
  }
  const observer = new MutationObserver(sync)
  observer.observe(root, { subtree: true, childList: true, attributeFilter: ['aria-selected', 'aria-activedescendant'] })
  sync()
  return () => observer.disconnect()
}
