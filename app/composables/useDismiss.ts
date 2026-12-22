import { onBeforeUnmount, watch, type Ref } from 'vue'

export interface DismissOptions {
  /** Clicks inside this element never count as outside clicks */
  root?: Ref<HTMLElement | null>
  onOutsideClick?: () => void
  onEscape?: (event: KeyboardEvent) => void
}

/**
 * Closes an overlay on an outside click or Escape. The document listeners exist only
 * while `isOpen()` is true, so a page full of closed menus adds none.
 */
export function useDismiss(
  isOpen: () => boolean,
  { root, onOutsideClick, onEscape }: DismissOptions
) {
  function onClick(event: MouseEvent) {
    // composedPath() is fixed at dispatch, so a click still counts as inside when its
    // handler re-renders and detaches the target (such as an icon swapped on toggle)
    if (root?.value && !event.composedPath().includes(root.value)) onOutsideClick?.()
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') onEscape?.(event)
  }

  function stop() {
    document.removeEventListener('click', onClick)
    document.removeEventListener('keydown', onKeydown)
  }

  watch(
    isOpen,
    (open) => {
      if (typeof document === 'undefined') return
      stop()
      if (!open) return
      if (onOutsideClick) document.addEventListener('click', onClick)
      if (onEscape) document.addEventListener('keydown', onKeydown)
    },
    { immediate: true }
  )

  onBeforeUnmount(stop)
}
