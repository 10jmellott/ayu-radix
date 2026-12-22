import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'
import { tabbableElements } from './focusable'

// Open modals, oldest first. Only the last one reacts to the keyboard.
const openModals: { returnFocusTo: HTMLElement | null }[] = []
let pageOverflow = ''

function lockScroll() {
  const { style } = document.documentElement
  pageOverflow = style.overflow
  style.overflow = 'hidden'
}

/** Whether Tab (or Shift+Tab, with `backwards`) from `el` reaches another of `stops`. */
function hasStopAfter(el: HTMLElement, stops: HTMLElement[], backwards: boolean) {
  const index = stops.indexOf(el)
  if (index !== -1) return index !== (backwards ? 0 : stops.length - 1)
  // `el` was focused by a script and isn't a stop itself, so go by its place in the document
  const side = backwards ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING
  return stops.some((stop) => el.compareDocumentPosition(stop) & side)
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
  const self: (typeof openModals)[number] = { returnFocusTo: null }

  function onKeydown(event: KeyboardEvent) {
    if (openModals.at(-1) !== self) return
    if (event.key === 'Escape') onEscape(event)
    else if (event.key === 'Tab') keepFocusInside(event)
  }

  function keepFocusInside(event: KeyboardEvent) {
    if (!panel.value) return
    const stops = tabbableElements(panel.value)
    const active = document.activeElement as HTMLElement | null
    const isInside = active !== panel.value && panel.value.contains(active)
    // While another stop follows inside the panel, the browser's own order is right
    if (active && isInside && hasStopAfter(active, stops, event.shiftKey)) return
    event.preventDefault()
    const target = event.shiftKey ? stops.at(-1) : stops[0]
    ;(target ?? panel.value).focus()
  }

  async function open() {
    self.returnFocusTo = document.activeElement as HTMLElement | null
    if (!openModals.length) lockScroll()
    openModals.push(self)
    document.addEventListener('keydown', onKeydown)
    await nextTick()
    panel.value?.focus()
  }

  function close() {
    const index = openModals.indexOf(self)
    if (index === -1) return
    openModals.splice(index, 1)
    const above = openModals[index]
    if (!openModals.length) document.documentElement.style.overflow = pageOverflow
    document.removeEventListener('keydown', onKeydown)
    if (!above) self.returnFocusTo?.focus()
    // The modal above keeps focus. If it was opened from this one, its opener is going away.
    else if (panel.value?.contains(above.returnFocusTo)) above.returnFocusTo = self.returnFocusTo
    self.returnFocusTo = null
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
