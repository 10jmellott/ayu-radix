<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'elevated' | 'panel' | 'interactive'
    padding?: 'none' | 'sm' | 'md' | 'lg'
  }>(),
  {
    variant: 'elevated',
    padding: 'md',
  }
)

const emit = defineEmits<{
  activate: []
}>()

const interactive = computed(() => props.variant === 'interactive')

function activate() {
  if (interactive.value) emit('activate')
}

function onKeydown(event: KeyboardEvent) {
  if (!interactive.value || (event.key !== 'Enter' && event.key !== ' ')) return
  event.preventDefault()
  activate()
}
</script>

<template>
  <article
    class="ayu-card"
    :class="[`ayu-card--${variant}`, `ayu-card--pad-${padding}`]"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    @click="activate"
    @keydown="onKeydown"
  >
    <slot />
  </article>
</template>

<style scoped>
.ayu-card {
  position: relative;
  z-index: 1;
  border-radius: var(--radius-card);
  border: var(--border-width-thin) solid var(--border-default);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

/* Not limited to hover devices: iOS never focuses a tapped button, so :hover is what lifts
   the card whose popover is open */
.ayu-card:hover,
.ayu-card:focus-within {
  z-index: 15;
}

.ayu-card--elevated,
.ayu-card--interactive {
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  box-shadow: var(--shadow-1);
}

.ayu-card--panel {
  background-color: var(--surface-panel-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border-color: var(--border-subtle);
}

.ayu-card--interactive {
  cursor: pointer;
}

@media (hover: hover) {
  .ayu-card--interactive:hover {
    background-color: var(--bg-hover);
    border-color: var(--border-hover);
    box-shadow: var(--shadow-2);
  }
}

.ayu-card--pad-none { padding: 0; }
.ayu-card--pad-sm { padding: var(--space-3); }
.ayu-card--pad-md { padding: var(--space-5); }
.ayu-card--pad-lg { padding: var(--space-6); }
</style>
