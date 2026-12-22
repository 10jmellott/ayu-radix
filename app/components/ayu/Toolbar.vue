<script setup lang="ts">
import { ref } from 'vue'
import { arrowStep, wrapIndex } from '~/composables/useRovingFocus'

withDefaults(
  defineProps<{
    ariaLabel?: string
  }>(),
  {
    ariaLabel: 'Formatting toolbar',
  }
)

const toolbarRef = ref<HTMLElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  const step = arrowStep(event.key, 'horizontal')
  const root = toolbarRef.value
  if (!step || !root) return
  const focusables = Array.from(
    root.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')
  )
  const idx = focusables.indexOf(document.activeElement as HTMLElement)
  if (idx === -1) return
  event.preventDefault()
  // The toolbar owns Left/Right across all its items; without this (in the capture
  // phase) a nested ToggleGroup would also move focus and skip an item.
  event.stopPropagation()
  focusables[wrapIndex(idx, step, focusables.length)]?.focus()
}
</script>

<template>
  <div
    ref="toolbarRef"
    role="toolbar"
    :aria-label="ariaLabel"
    class="ayu-toolbar"
    @keydown.capture="onKeydown"
  >
    <slot />
  </div>
</template>

<style scoped>
.ayu-toolbar {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
}
</style>
