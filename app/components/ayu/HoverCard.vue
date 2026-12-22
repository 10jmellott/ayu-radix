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
  if (timer) clearTimeout(timer)
  timer = null
}

function schedule(value: boolean, delay: number) {
  clearTimer()
  timer = setTimeout(() => {
    open.value = value
  }, delay)
}

const scheduleOpen = () => schedule(true, props.openDelay)
const scheduleClose = () => schedule(false, props.closeDelay)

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
      class="ayu-hovercard__panel ayu-overlay ayu-anim-popover"
      :class="`ayu-hovercard__panel--${side}`"
      :style="shift"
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
  top: calc(100% + var(--space-2));
  z-index: var(--z-modal);
  width: 272px;
  padding: var(--space-3);
}

.ayu-hovercard__panel--left { left: 0; }
.ayu-hovercard__panel--right { right: 0; }
</style>
