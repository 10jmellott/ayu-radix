<script setup lang="ts">
withDefaults(
  defineProps<{
    ratio?: number
  }>(),
  {
    ratio: 16 / 9,
  }
)
</script>

<template>
  <div class="ayu-aspect-ratio" :style="{ aspectRatio: String(ratio) }">
    <slot />
  </div>
</template>

<style scoped>
.ayu-aspect-ratio {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-panel);
}
</style>
