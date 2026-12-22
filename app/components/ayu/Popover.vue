<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import AyuIcon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    icon?: string
    title?: string
    align?: 'left' | 'right'
  }>(),
  {
    icon: undefined,
    title: undefined,
    align: 'left',
  }
)

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const uid = useId()

// Smallest gap to keep between the panel and the viewport edge
const VIEWPORT_MARGIN = 8

const side = ref<'left' | 'right'>(props.align)
const panelLeft = ref<string | undefined>(undefined)
let resizeObserver: ResizeObserver | null = null

/** Keep the panel on screen: prefer `align`, then the opposite edge, then clamp to the viewport. */
function updatePlacement() {
  if (!rootRef.value || !panelRef.value) return
  const root = rootRef.value.getBoundingClientRect()
  // offsetWidth ignores the scale in the enter animation
  const width = panelRef.value.offsetWidth
  const maxLeft = document.documentElement.clientWidth - VIEWPORT_MARGIN - width
  const lefts = { left: root.left, right: root.right - width }
  const fits = (edge: 'left' | 'right') => lefts[edge] >= VIEWPORT_MARGIN && lefts[edge] <= maxLeft

  const opposite = props.align === 'left' ? 'right' : 'left'
  side.value = !fits(props.align) && fits(opposite) ? opposite : props.align
  panelLeft.value = fits(side.value)
    ? undefined
    : `${Math.max(VIEWPORT_MARGIN, Math.min(lefts[side.value], maxLeft)) - root.left}px`
}

function stopTracking() {
  resizeObserver?.disconnect()
  resizeObserver = null
  window.removeEventListener('resize', updatePlacement)
}

// Runs after the panel renders but before paint, so it never flashes in the wrong spot
watch(
  [open, () => props.align],
  () => {
    stopTracking()
    if (!open.value || !panelRef.value) return
    updatePlacement()
    window.addEventListener('resize', updatePlacement)
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updatePlacement)
      resizeObserver.observe(panelRef.value)
    }
  },
  { flush: 'post' }
)

function close() {
  if (!open.value) return
  // The panel unmounts on close, so hand focus back rather than dropping it on <body>
  const hadFocus = rootRef.value?.contains(document.activeElement)
  open.value = false
  if (hadFocus) triggerRef.value?.focus()
}

function onDocumentClick(event: MouseEvent) {
  if (open.value && rootRef.value && !rootRef.value.contains(event.target as Node)) {
    open.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  stopTracking()
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="rootRef" class="ayu-popover">
    <button
      ref="triggerRef"
      type="button"
      class="ayu-popover__trigger"
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-controls="`ayu-pop-${uid}`"
      @click="open = !open"
    >
      <AyuIcon v-if="icon" :name="icon" size="sm" />
      <span class="ayu-text-label-md">{{ label }}</span>
    </button>

    <div
      v-if="open"
      ref="panelRef"
      :id="`ayu-pop-${uid}`"
      role="dialog"
      class="ayu-popover__panel ayu-anim-popover"
      :class="`ayu-popover__panel--${side}`"
      :style="panelLeft === undefined ? undefined : { left: panelLeft, right: 'auto' }"
    >
      <div v-if="title" class="ayu-popover__header">
        <span class="ayu-text-label-lg ayu-strong">{{ title }}</span>
        <button
          type="button"
          class="ayu-popover__close"
          aria-label="Close popover"
          @click="close"
        >
          <AyuIcon name="close" size="sm" />
        </button>
      </div>
      <slot :close="close" />
    </div>
  </div>
</template>

<style scoped>
.ayu-popover {
  position: relative;
  display: inline-flex;
}

.ayu-popover__trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo), border-color var(--duration-hover) var(--ease-out-expo), color var(--duration-hover) var(--ease-out-expo);
}

.ayu-popover__trigger:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
}

.ayu-popover__panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  z-index: var(--z-popover);
  min-width: 240px;
  max-width: calc(100vw - 2 * var(--space-2));
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--bg-overlay);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ayu-popover__panel--left { left: 0; }
.ayu-popover__panel--right { right: 0; }

.ayu-popover__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.ayu-popover__close {
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: var(--radius-control);
  padding: var(--space-1);
  display: inline-flex;
  cursor: pointer;
}

.ayu-popover__close:hover {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}
</style>
