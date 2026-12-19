<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: 'sm' | 'md'
  }>(),
  {
    size: 'sm',
  }
)
</script>

<template>
  <kbd class="ayu-kbd" :class="`ayu-kbd--${size}`">
    <slot />
  </kbd>
</template>

<style scoped>
.ayu-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-code);
  font-weight: var(--font-weight-medium);
  color: var(--text-strong);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  border-bottom-width: var(--border-width-strong);
  border-radius: var(--radius-badge);
  box-shadow: var(--shadow-1);
  line-height: 1;
  user-select: none;
}

.ayu-kbd--sm {
  font-size: var(--text-code-sm);
  padding: var(--space-0-5) var(--space-1);
  min-width: calc(20px * var(--ayu-scaling));
}

.ayu-kbd--md {
  font-size: var(--text-code-md);
  padding: var(--space-1) var(--space-2);
  min-width: calc(24px * var(--ayu-scaling));
}
</style>
