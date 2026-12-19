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
          <span v-for="leaf in 8" :key="leaf" class="ayu-spinner__leaf" aria-hidden="true" />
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
    <span v-for="leaf in 8" :key="leaf" class="ayu-spinner__leaf" aria-hidden="true" />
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

.ayu-spinner__leaf {
  position: absolute;
  top: 0;
  left: calc(50% - 6.25%);
  width: 12.5%;
  height: 100%;
  animation: ayu-spinner-leaf 800ms linear infinite;
}

.ayu-spinner__leaf::before {
  content: '';
  display: block;
  width: 100%;
  height: 30%;
  border-radius: var(--radius-full);
  background-color: currentColor;
}

.ayu-spinner__leaf:nth-child(1) {
  transform: rotate(0deg);
  animation-delay: -800ms;
}

.ayu-spinner__leaf:nth-child(2) {
  transform: rotate(45deg);
  animation-delay: -700ms;
}

.ayu-spinner__leaf:nth-child(3) {
  transform: rotate(90deg);
  animation-delay: -600ms;
}

.ayu-spinner__leaf:nth-child(4) {
  transform: rotate(135deg);
  animation-delay: -500ms;
}

.ayu-spinner__leaf:nth-child(5) {
  transform: rotate(180deg);
  animation-delay: -400ms;
}

.ayu-spinner__leaf:nth-child(6) {
  transform: rotate(225deg);
  animation-delay: -300ms;
}

.ayu-spinner__leaf:nth-child(7) {
  transform: rotate(270deg);
  animation-delay: -200ms;
}

.ayu-spinner__leaf:nth-child(8) {
  transform: rotate(315deg);
  animation-delay: -100ms;
}
</style>
