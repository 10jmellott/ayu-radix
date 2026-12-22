import type { ComponentPublicInstance } from 'vue'

const STEPS = {
  horizontal: { ArrowRight: 1, ArrowLeft: -1 },
  vertical: { ArrowDown: 1, ArrowUp: -1 },
  both: { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 },
} as const

/** Direction an arrow key moves along `axis`: 1, -1, or 0 for any other key. */
export function arrowStep(key: string, axis: keyof typeof STEPS): number {
  return (STEPS[axis] as Record<string, number>)[key] ?? 0
}

/** Index `step` places from `index`, wrapping at both ends. */
export function wrapIndex(index: number, step: number, total: number): number {
  return (index + step + total) % total
}

/** Elements of a `v-for` list by index. Bind with `:ref="(el) => setItem(el, index)"`. */
export function useItemRefs<T extends HTMLElement>() {
  // Nothing renders from these, so they don't need to be reactive
  const items: T[] = []

  function setItem(el: Element | ComponentPublicInstance | null, index: number) {
    // Vue passes null when an item unmounts, which can be after a shifted sibling has
    // already taken its index. Stale entries past the end are never read.
    if (el) items[index] = el as T
  }

  function focusItem(index: number) {
    items[index]?.focus()
  }

  return { items, setItem, focusItem }
}
