<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import AyuIcon from './Icon.vue'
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
      :style="shift"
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
