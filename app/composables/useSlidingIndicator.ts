import { onBeforeUnmount, onMounted, reactive, type Ref } from 'vue'

/**
 * Tracks the box of the active item inside `container`, for a highlight that slides
 * between items (Tabs, ToggleGroup). Re-measures when the container resizes or web fonts
 * load; call `refresh` after any other change that can move the active item.
 */
export function useSlidingIndicator(
  container: Ref<HTMLElement | null>,
  getActiveItem: () => HTMLElement | null | undefined,
  onLayout?: () => void
) {
  const box = reactive({ left: 0, top: 0, width: 0, height: 0, visible: false })
  let resizeObserver: ResizeObserver | null = null

  function measure() {
    const item = getActiveItem()
    // Keep the last position when hiding, so the highlight fades out in place
    box.visible = Boolean(item?.offsetWidth)
    if (!item || !box.visible) return
    box.left = item.offsetLeft
    box.top = item.offsetTop
    box.width = item.offsetWidth
    box.height = item.offsetHeight
  }

  function refresh() {
    measure()
    onLayout?.()
  }

  onMounted(() => {
    refresh()
    if (typeof ResizeObserver !== 'undefined' && container.value) {
      resizeObserver = new ResizeObserver(refresh)
      resizeObserver.observe(container.value)
    }
    void document.fonts?.ready.then(() => {
      if (container.value) refresh()
    })
  })

  onBeforeUnmount(() => resizeObserver?.disconnect())

  return { box, measure, refresh }
}
