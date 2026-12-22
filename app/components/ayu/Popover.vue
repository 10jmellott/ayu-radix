<script setup lang="ts">
import { ref, useId } from 'vue'
import AyuIcon from './Icon.vue'
import { useDismiss } from '~/composables/useDismiss'
import { useOverlayPlacement } from '~/composables/useOverlayPlacement'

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

const { side, shift } = useOverlayPlacement(panelRef, { prefer: () => props.align })

function close() {
  // The panel unmounts on close, so hand focus back rather than dropping it on <body>
  const hadFocus = rootRef.value?.contains(document.activeElement)
  open.value = false
  if (hadFocus) triggerRef.value?.focus()
}

useDismiss(() => open.value, {
  root: rootRef,
  // Focus is already moving to whatever was clicked, so don't pull it back
  onOutsideClick: () => { open.value = false },
  onEscape: close,
})
</script>

<template>
  <div ref="rootRef" class="ayu-popover">
    <button
      ref="triggerRef"
      type="button"
      class="ayu-popover__trigger ayu-trigger"
      aria-haspopup="dialog"
      :aria-expanded="open"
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
      class="ayu-popover__panel ayu-overlay ayu-anim-popover"
      :class="`ayu-popover__panel--${side}`"
      :style="shift"
    >
      <div v-if="title" class="ayu-popover__header">
        <span class="ayu-text-label-lg ayu-strong">{{ title }}</span>
        <button
          type="button"
          class="ayu-popover__close ayu-icon-action"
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
  gap: var(--space-2);
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-3);
}

.ayu-popover__panel {
  top: calc(100% + var(--space-2));
  z-index: var(--z-popover);
  min-width: 240px;
  padding: var(--space-3);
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
</style>
