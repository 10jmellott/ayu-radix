<script setup lang="ts">
withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
    decorative?: boolean
  }>(),
  {
    orientation: 'horizontal',
    decorative: false,
  }
)
</script>

<template>
  <div
    class="ayu-separator"
    :class="`ayu-separator--${orientation}`"
    :role="decorative ? 'none' : 'separator'"
    :aria-orientation="decorative ? undefined : orientation"
  />
</template>

<style scoped>
.ayu-separator {
  background-color: var(--border-default);
  flex-shrink: 0;
}

.ayu-separator--horizontal {
  width: 100%;
  height: var(--border-width-thin);
}

.ayu-separator--vertical {
  width: var(--border-width-thin);
  min-height: var(--space-4);
  align-self: stretch;
}
</style>
