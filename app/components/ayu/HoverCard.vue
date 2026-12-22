<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useOverlayPlacement } from '~/composables/useOverlayPlacement'

const props = withDefaults(
  defineProps<{
    openDelay?: number
    closeDelay?: number
  }>(),
  {
    openDelay: 80,
    closeDelay: 150,
  }
)

const open = ref(false)
const panelRef = ref<HTMLElement | null>(null)
const { side, shift } = useOverlayPlacement(panelRef)
let timer: ReturnType<typeof setTimeout> | null = null

function clearTimer() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
}

function scheduleOpen() {
  clearTimer()
  timer = setTimeout(() => {
    open.value = true
  }, props.openDelay)
}

function scheduleClose() {
  clearTimer()
  timer = setTimeout(() => {
    open.value = false
  }, props.closeDelay)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    clearTimer()
    open.value = false
  }
}

onBeforeUnmount(clearTimer)
</script>

<template>
  <span
    class="ayu-hovercard"
    @mouseenter="scheduleOpen"
    @mouseleave="scheduleClose"
    @focusin="scheduleOpen"
    @focusout="scheduleClose"
    @keydown="onKeydown"
  >
    <slot name="trigger" />
    <div
      v-if="open"
      ref="panelRef"
      role="dialog"
      class="ayu-hovercard__panel ayu-anim-popover"
      :class="`ayu-hovercard__panel--${side}`"
      :style="shift"
      @mouseenter="scheduleOpen"
      @mouseleave="scheduleClose"
    >
      <slot />
    </div>
  </span>
</template>

<style scoped>
.ayu-hovercard {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.ayu-hovercard__panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  z-index: var(--z-modal);
  width: 272px;
  max-width: calc(100vw - 2 * var(--space-2));
  padding: var(--space-3);
  border-radius: var(--radius-panel);
  background-color: var(--bg-overlay);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: var(--shadow-4);
}

.ayu-hovercard__panel--left { left: 0; }
.ayu-hovercard__panel--right { right: 0; }
</style>
