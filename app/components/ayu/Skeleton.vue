<script setup lang="ts">
import { Comment, Fragment, Text, computed, useSlots, type CSSProperties, type VNode } from 'vue'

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

const skeletonClasses = computed(() => [
  { 'ayu-skeleton--circle': props.circle },
  props.radius ? `ayu-skeleton--radius-${props.radius}` : undefined,
])

const standaloneStyle = computed<CSSProperties>(() => ({
  width: props.width ?? '100%',
  height: props.height ?? '16px',
}))

const wrappedStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  if (props.width !== undefined) style.width = props.width
  if (props.height !== undefined) style.height = props.height
  return style
})
</script>

<template>
  <template v-if="hasSlot">
    <slot v-if="!loading" />
    <span
      v-else
      v-bind="$attrs"
      aria-hidden="true"
      class="ayu-skeleton ayu-skeleton--wrapped"
      :class="skeletonClasses"
      :style="wrappedStyle"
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
    :style="standaloneStyle"
  />
</template>

<style scoped>
.ayu-skeleton {
  position: relative;
  display: inline-block;
  overflow: hidden;
  isolation: isolate;
  vertical-align: middle;
  background-color: var(--skeleton-base, var(--bg-hover));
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

.ayu-skeleton--wrapped :deep(*) {
  pointer-events: none;
  user-select: none;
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
