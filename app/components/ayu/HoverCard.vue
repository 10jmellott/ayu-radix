<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import '~/assets/css/primitives/overlay.css'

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
      role="dialog"
      class="ayu-hovercard__panel ayu-overlay ayu-anim-popover"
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
  left: 0;
  top: calc(100% + var(--space-2));
  z-index: var(--z-modal);
  width: 272px;
}
</style>
