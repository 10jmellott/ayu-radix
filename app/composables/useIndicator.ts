import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type WatchSource } from 'vue'

/**
 * Sliding selection indicator (Tabs underline, ToggleGroup thumb). Bind the returned
 * `root` to the container; the indicator tracks the first `selector` match inside it via
 * offsetLeft/offsetWidth (plus offsetTop/offsetHeight when `fill`), re-measuring when
 * `sources` change, the container resizes, or web fonts finish loading.
 */
export function useIndicator(selector: string, sources: WatchSource[], fill = false) {
  const root = ref<HTMLElement | null>(null)
  const box = ref({ x: 0, y: 0, w: 0, h: 0 })
  const visible = ref(false)
  let observer: ResizeObserver | undefined
  let mounted = false

  function update() {
    const el = root.value?.querySelector<HTMLElement>(selector)
    visible.value = Boolean(el?.offsetWidth)
    if (el && visible.value) {
      box.value = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }
    }
  }

  const schedule = () => void nextTick(update)
  watch(sources, schedule, { deep: true })

  onMounted(() => {
    mounted = true
    schedule()
    if (typeof ResizeObserver !== 'undefined' && root.value) {
      observer = new ResizeObserver(update)
      observer.observe(root.value)
    }
    void document.fonts?.ready?.then(() => mounted && update())
  })

  onBeforeUnmount(() => {
    mounted = false
    observer?.disconnect()
  })

  const style = computed(() => {
    const { x, y, w, h } = box.value
    return {
      transform: fill ? `translate(${x}px, ${y}px)` : `translateX(${x}px)`,
      width: `${w}px`,
      ...(fill ? { height: `${h}px` } : {}),
      opacity: visible.value ? '1' : '0',
    }
  })

  return { root, style, visible }
}
