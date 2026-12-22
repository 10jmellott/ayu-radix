<script setup lang="ts">
import { computed } from 'vue'
import { hasSlotContent } from '~/composables/slotContent'

defineOptions({
  inheritAttrs: false,
})

export type AyuSkeletonRadius = 'none' | 'small' | 'medium' | 'large' | 'full'

const props = withDefaults(
  defineProps<{
    width?: string
    height?: string
    circle?: boolean
    loading?: boolean
    radius?: AyuSkeletonRadius
  }>(),
  {
    width: undefined,
    height: undefined,
    circle: false,
    loading: true,
    radius: undefined,
  }
)

const skeletonClasses = computed(() => [
  { 'ayu-skeleton--circle': props.circle },
  props.radius ? `ayu-skeleton--radius-${props.radius}` : undefined,
])
</script>

<template>
  <template v-if="hasSlotContent($slots.default)">
    <slot v-if="!loading" />
    <span
      v-else
      v-bind="$attrs"
      aria-hidden="true"
      class="ayu-skeleton ayu-skeleton--wrapped"
      :class="skeletonClasses"
      :style="[width && { width }, height && { height }]"
    >
      <span class="ayu-skeleton__content">
        <slot />
      </span>
    </span>
  </template>

  <span
    v-else-if="loading"
    v-bind="$attrs"
    aria-hidden="true"
    class="ayu-skeleton"
    :class="skeletonClasses"
    :style="{ width: width ?? '100%', height: height ?? '16px' }"
  />
</template>

<style scoped>
.ayu-skeleton {
  position: relative;
  display: inline-block;
  overflow: hidden;
  isolation: isolate;
  vertical-align: middle;
  background-color: var(--skeleton-base);
  border-radius: var(--radius-control);
  flex-shrink: 0;
  pointer-events: none;
  user-select: none;
}

.ayu-skeleton::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background-image: linear-gradient(
    90deg,
    transparent,
    var(--skeleton-shimmer),
    transparent
  );
  animation: ayu-skeleton-shimmer 1.6s ease-in-out infinite;
  will-change: transform;
}

.ayu-skeleton--wrapped {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
}

.ayu-skeleton__content,
.ayu-skeleton__content :deep(*) {
  visibility: hidden;
}

.ayu-skeleton__content {
  display: inline-flex;
  align-items: center;
}

.ayu-skeleton--circle {
  border-radius: var(--radius-full);
}

.ayu-skeleton--radius-none {
  border-radius: var(--radius-0);
}

.ayu-skeleton--radius-small {
  border-radius: var(--radius-1);
}

.ayu-skeleton--radius-medium {
  border-radius: var(--radius-3);
}

.ayu-skeleton--radius-large {
  border-radius: var(--radius-4);
}

.ayu-skeleton--radius-full {
  border-radius: var(--radius-full);
}
</style>
