<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    ratio?: number
  }>(),
  {
    ratio: 16 / 9,
  }
)

const styleObj = computed(() => ({
  aspectRatio: String(props.ratio),
}))
</script>

<template>
  <div class="ayu-aspect-ratio" :style="styleObj">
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
