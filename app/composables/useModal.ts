import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'
import { tabbableElements } from './focusable'

// Open modals, oldest first. Only the last one reacts to the keyboard.
const openModals: symbol[] = []
let pageOverflow = ''

function lockScroll() {
  const { style } = document.documentElement
  pageOverflow = style.overflow
  style.overflow = 'hidden'
}

/**
 * Behavior of a modal panel while `isOpen()` is true: focus moves into `panel`, Tab stays
 * inside it, the page behind can't scroll, and focus returns to where it was on close.
 */
export function useModal(
  isOpen: () => boolean,
  panel: Ref<HTMLElement | null>,
  onEscape: (event: KeyboardEvent) => void
) {
  const id = Symbol('modal')
  let returnFocusTo: HTMLElement | null = null

  function onKeydown(event: KeyboardEvent) {
    if (openModals.at(-1) !== id) return
    if (event.key === 'Escape') onEscape(event)
    else if (event.key === 'Tab') keepFocusInside(event)
  }

  function keepFocusInside(event: KeyboardEvent) {
    if (!panel.value) return
    const stops = tabbableElements(panel.value)
    const active = document.activeElement
    const isInside = active !== panel.value && panel.value.contains(active)
    const edge = event.shiftKey ? stops[0] : stops.at(-1)
    // Between the first and last stop the browser's own order is right
    if (isInside && active !== edge) return
    event.preventDefault()
    const target = event.shiftKey ? stops.at(-1) : stops[0]
    ;(target ?? panel.value).focus()
  }

  async function open() {
    returnFocusTo = document.activeElement as HTMLElement | null
    if (!openModals.length) lockScroll()
    openModals.push(id)
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    panel.value?.focus()
  }

  function close() {
    const index = openModals.indexOf(id)
    if (index === -1) return
    openModals.splice(index, 1)
    if (!openModals.length) document.documentElement.style.overflow = pageOverflow
    document.removeEventListener('keydown', onKeydown)
    returnFocusTo?.focus()
    returnFocusTo = null
  }

  watch(
    isOpen,
    (value) => {
      if (typeof document === 'undefined') return
      if (value) void open()
      else close()
    },
    { immediate: true }
  )

  // Also covers a dialog that unmounts while it's open
  onBeforeUnmount(close)
}
