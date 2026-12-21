<script setup lang="ts">
import { rovingFocus } from '~/composables/rovingFocus'

withDefaults(
  defineProps<{
    ariaLabel?: string
  }>(),
  {
    ariaLabel: 'Formatting toolbar',
  }
)

function onKeydown(event: KeyboardEvent) {
  rovingFocus(event, event.currentTarget as HTMLElement, 'button:not(:disabled), a[href]', 'x')
}
</script>

<template>
  <div
    role="toolbar"
    :aria-label="ariaLabel"
    class="ayu-toolbar"
    @keydown="onKeydown"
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
