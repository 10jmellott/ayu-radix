<script setup lang="ts">
import { Comment, Fragment, Text, computed, useSlots, type VNode } from 'vue'

defineOptions({
  inheritAttrs: false,
})

export type AyuSpinnerSize = '1' | '2' | '3' | 'sm' | 'md' | 'lg'
type NormalizedSpinnerSize = '1' | '2' | '3'
type LegacySpinnerSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    size?: AyuSpinnerSize
    loading?: boolean
    label?: string
  }>(),
  {
    size: '2',
    loading: true,
    label: 'Loading',
  }
)

const slots = useSlots()

function hasRenderableVNodes(vnodes: VNode[]): boolean {
  return vnodes.some((vnode) => {
    if (vnode.type === Comment) return false
    if (vnode.type === Text) {
      return typeof vnode.children === 'string' && vnode.children.trim().length > 0
    }
    if (vnode.type === Fragment) {
      return Array.isArray(vnode.children) && hasRenderableVNodes(vnode.children as VNode[])
    }
    return true
  })
}

const hasSlot = computed(() => {
  const renderSlot = slots.default
  if (!renderSlot) return false
  return hasRenderableVNodes(renderSlot())
})

const normalizedSize = computed<NormalizedSpinnerSize>(() => {
  if (props.size === '1' || props.size === 'sm') return '1'
  if (props.size === '3' || props.size === 'lg') return '3'
  return '2'
})

const legacySize = computed<LegacySpinnerSize>(() => {
  if (normalizedSize.value === '1') return 'sm'
  if (normalizedSize.value === '3') return 'lg'
  return 'md'
})

const spinnerClasses = computed(() => [
  `ayu-spinner--size-${normalizedSize.value}`,
  `ayu-spinner--${legacySize.value}`,
])
</script>

<template>
  <template v-if="hasSlot">
    <slot v-if="!loading" />
    <span v-else v-bind="$attrs" class="ayu-spinner-wrapper">
      <span class="ayu-spinner-hidden" aria-hidden="true">
        <slot />
      </span>
      <span class="ayu-spinner-overlay">
        <span
          role="status"
          :aria-label="label"
          class="ayu-spinner"
          :class="spinnerClasses"
        >
          <svg class="ayu-spinner__arc" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="9.5" pathLength="100" />
          </svg>
          <span class="sr-only">{{ label }}</span>
        </span>
      </span>
    </span>
  </template>

  <span
    v-else-if="loading"
    v-bind="$attrs"
    role="status"
    :aria-label="label"
    class="ayu-spinner"
    :class="spinnerClasses"
  >
    <svg class="ayu-spinner__arc" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9.5" pathLength="100" />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>

<style scoped>
.ayu-spinner-wrapper {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ayu-spinner-hidden {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: inherit;
  visibility: hidden;
  pointer-events: none;
  user-select: none;
}

.ayu-spinner-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ayu-spinner {
  position: relative;
  display: inline-block;
  color: inherit;
  flex-shrink: 0;
}

.ayu-spinner--size-1 {
  width: calc(14px * var(--ayu-scaling, 1));
  height: calc(14px * var(--ayu-scaling, 1));
}

.ayu-spinner--size-2 {
  width: calc(18px * var(--ayu-scaling, 1));
  height: calc(18px * var(--ayu-scaling, 1));
}

.ayu-spinner--size-3 {
  width: calc(24px * var(--ayu-scaling, 1));
  height: calc(24px * var(--ayu-scaling, 1));
}

.ayu-spinner__arc {
  display: block;
  width: 100%;
  height: 100%;
  animation: ayu-spinner-rotate 750ms linear infinite;
  transform-origin: 50% 50%;
}

/* A single round-capped stroke covering ~28% of the circumference */
.ayu-spinner__arc circle {
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-dasharray: 28 72;
}
</style>
