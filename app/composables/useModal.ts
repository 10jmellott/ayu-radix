import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'
import { tabbableElements } from './focusable'

// Open modals, oldest first. Only the last one reacts to the keyboard.
const openModals: { returnFocusTo: HTMLElement | null }[] = []
let pageOverflow = ''

/** True while any modal overlay (dialog or uncontained drawer) is open on the stack. */
export function hasOpenModal(): boolean {
  return openModals.length > 0
}

function lockScroll() {
  const { style } = document.documentElement
  pageOverflow = style.overflow
  style.overflow = 'hidden'
}

/** The entry of `stops`, listed in the direction of travel, that comes after `el`. */
function stopAfter(el: HTMLElement, stops: HTMLElement[], backwards: boolean) {
  const index = stops.indexOf(el)
  if (index !== -1) return stops[index + 1]
  // `el` was focused by a script and isn't a stop itself, so go by its place in the document
  const side = backwards ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING
  return stops.find((stop) => el.compareDocumentPosition(stop) & side)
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
    if (event.shiftKey) stops.reverse()
    const active = document.activeElement as HTMLElement | null
    const isInside = active !== panel.value && panel.value.contains(active)
    const next = active && isInside ? stopAfter(active, stops, event.shiftKey) : undefined
    // Leave steps inside the panel to the browser, which also handles stops within a date input
    // or iframe. Positive tabindex values are ordered across the whole page, so it could leave.
    if (next && stops.every((stop) => stop.tabIndex === 0)) return
    event.preventDefault()
    ;(next ?? stops[0] ?? panel.value).focus()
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
