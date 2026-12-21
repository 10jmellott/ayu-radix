<script setup lang="ts">
import { ref, useId } from 'vue'

withDefaults(
  defineProps<{
    content: string
    placement?: 'top' | 'bottom'
  }>(),
  {
    placement: 'top',
  }
)

const visible = ref(false)
const uid = useId()

function show() {
  visible.value = true
}

function hide() {
  visible.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') hide()
}
</script>

<template>
  <span
    class="ayu-tooltip-wrap"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
    @keydown="onKeydown"
  >
    <span :aria-describedby="visible ? `ayu-tt-${uid}` : undefined" class="ayu-tooltip-trigger">
      <slot />
    </span>
    <span
      v-if="visible"
      :id="`ayu-tt-${uid}`"
      role="tooltip"
      class="ayu-tooltip ayu-anim-tooltip ayu-text-body-sm"
      :class="`ayu-tooltip--${placement}`"
    >
      {{ content }}
    </span>
  </span>
</template>

<style scoped>
.ayu-tooltip-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.ayu-tooltip-trigger {
  display: inline-flex;
}

.ayu-tooltip {
  position: absolute;
  left: 50%;
  /* `translate` composes with the enter animation's `transform: scale()`;
     a `transform: translateX(-50%)` here would be overridden by the keyframes. */
  translate: -50% 0;
  z-index: var(--z-tooltip);
  white-space: nowrap;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-badge);
  background-color: var(--tooltip-bg);
  color: var(--tooltip-text);
  box-shadow: var(--shadow-2);
  pointer-events: none;
}

.ayu-tooltip--top {
  bottom: calc(100% + var(--space-2));
}

.ayu-tooltip--bottom {
  top: calc(100% + var(--space-2));
}
</style>
