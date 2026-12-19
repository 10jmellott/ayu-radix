<script setup lang="ts">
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

function onKeydown(e: KeyboardEvent) {
  if (props.variant !== 'interactive') return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    emit('activate')
  }
}

function onClick() {
  if (props.variant === 'interactive') {
    emit('activate')
  }
}
</script>

<template>
  <article
    class="ayu-card"
    :class="[`ayu-card--${variant}`, `ayu-card--pad-${padding}`]"
    :role="variant === 'interactive' ? 'button' : undefined"
    :tabindex="variant === 'interactive' ? 0 : undefined"
    @click="onClick"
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
    transform var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-card:hover,
.ayu-card:focus-within {
  z-index: 15;
}

.ayu-card--elevated {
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
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  box-shadow: var(--shadow-1);
  cursor: pointer;
}

.ayu-card--interactive:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-2);
}

.ayu-card--interactive:active {
  transform: translateY(0);
}

.ayu-card--pad-none { padding: 0; }
.ayu-card--pad-sm { padding: var(--space-3); }
.ayu-card--pad-md { padding: var(--space-5); }
.ayu-card--pad-lg { padding: var(--space-6); }
</style>
