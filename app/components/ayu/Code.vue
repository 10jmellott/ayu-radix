<script setup lang="ts">
withDefaults(
  defineProps<{
    block?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    block: false,
    size: 'sm',
  }
)
</script>

<template>
  <pre v-if="block" class="ayu-code-block" :class="`ayu-text-code-${size}`"><code><slot /></code></pre>
  <code v-else class="ayu-code-inline" :class="`ayu-text-code-${size}`"><slot /></code>
</template>

<style scoped>
.ayu-code-inline {
  padding: var(--space-0-5) var(--space-2);
  border-radius: var(--radius-badge);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-subtle);
  color: var(--text-strong);
}

.ayu-code-block {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-panel);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  color: var(--text-primary);
  overflow-x: auto;
  line-height: 1.6;
}
</style>
