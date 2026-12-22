import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

export type OverlaySide = 'left' | 'right'

export interface OverlayPlacementOptions {
  /** Side to use whenever it fits. Defaults to `left`. */
  prefer?: () => OverlaySide
  /**
   * `edge` lines the panel up with that edge of its anchor (dropdowns, popovers).
   * `beside` puts the panel next to that side of its anchor (submenus).
   */
  mode?: 'edge' | 'beside'
}

/** Smallest gap to keep between a panel and the viewport edge */
const VIEWPORT_MARGIN = 8
/** Matches the `--space-1` gap between a menu and its submenu */
const BESIDE_GAP = 4

/**
 * Keeps an absolutely positioned panel inside the viewport horizontally: the preferred
 * side first, then the opposite side, then a shift that clamps it to the viewport.
 * The panel's parent element is its anchor and must be its containing block.
 */
export function useOverlayPlacement(
  panelRef: Ref<HTMLElement | null>,
  { prefer = () => 'left', mode = 'edge' }: OverlayPlacementOptions = {}
) {
  const side = ref<OverlaySide>(prefer())
  /** Inline `left`/`right` override, set only when neither side fits */
  const shift = ref<{ left: string; right: string } | undefined>(undefined)
  let resizeObserver: ResizeObserver | null = null

  function update() {
    const panel = panelRef.value
    const anchor = panel?.parentElement?.getBoundingClientRect()
    if (!panel || !anchor) return

    // offsetWidth ignores the scale in the enter animation
    const width = panel.offsetWidth
    const maxLeft = document.documentElement.clientWidth - VIEWPORT_MARGIN - width
    const lefts = mode === 'edge'
      ? { left: anchor.left, right: anchor.right - width }
      : { left: anchor.left - BESIDE_GAP - width, right: anchor.right + BESIDE_GAP }
    const fits = (candidate: OverlaySide) => lefts[candidate] >= VIEWPORT_MARGIN && lefts[candidate] <= maxLeft

    const preferred = prefer()
    const opposite = preferred === 'left' ? 'right' : 'left'
    side.value = !fits(preferred) && fits(opposite) ? opposite : preferred
    shift.value = fits(side.value)
      ? undefined
      : {
          left: `${Math.max(VIEWPORT_MARGIN, Math.min(lefts[side.value], maxLeft)) - anchor.left}px`,
          right: 'auto',
        }
  }

  function stop() {
    resizeObserver?.disconnect()
    resizeObserver = null
    window.removeEventListener('resize', update)
  }

  // Runs after the panel renders but before paint, so it never flashes in the wrong spot
  watch(
    [panelRef, prefer],
    () => {
      stop()
      if (!panelRef.value) return
      update()
      window.addEventListener('resize', update)
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(update)
        resizeObserver.observe(panelRef.value)
      }
    },
    { flush: 'post' }
  )

  onBeforeUnmount(stop)

  return { side, shift }
}
