<script setup lang="ts">
import { computed } from 'vue'
import AyuAvatar, { type AyuAvatarTone } from './Avatar.vue'

export interface AvatarGroupItem {
  name: string
  src?: string
  tone?: AyuAvatarTone
}

const props = withDefaults(
  defineProps<{
    items: AvatarGroupItem[]
    max?: number
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    max: 4,
    size: 'md',
  }
)

const visibleItems = computed(() => props.items.slice(0, Math.max(0, props.max)))
const hiddenItems = computed(() => props.items.slice(Math.max(0, props.max)))
const overflowCount = computed(() => hiddenItems.value.length)
const overflowTitle = computed(() => hiddenItems.value.map((item) => item.name).join(', '))
</script>

<template>
  <div
    role="group"
    :aria-label="`Avatar group of ${items.length} members`"
    class="ayu-avatar-group"
  >
    <div
      v-for="(item, index) in visibleItems"
      :key="`${item.name}-${index}`"
      class="ayu-avatar-group__item"
      :title="item.name"
    >
      <AyuAvatar
        :name="item.name"
        :src="item.src"
        :tone="item.tone ?? 'primary'"
        :size="size"
        class="ayu-avatar-group__avatar"
      />
    </div>

    <div
      v-if="overflowCount > 0"
      class="ayu-avatar-group__item ayu-avatar-group__overflow tabular-nums"
      :class="`ayu-avatar-group__overflow--${size}`"
      :title="overflowTitle"
      :aria-label="`${overflowCount} more members`"
    >
      +{{ overflowCount }}
    </div>
  </div>
</template>

<style scoped>
.ayu-avatar-group {
  display: inline-flex;
  align-items: center;
  isolation: isolate;
}

.ayu-avatar-group__item {
  position: relative;
  display: inline-flex;
  border-radius: var(--radius-full);
  z-index: 1;
  transition: transform var(--duration-hover) var(--ease-out-expo);
}

.ayu-avatar-group__item + .ayu-avatar-group__item {
  margin-left: calc(-8px * var(--ayu-scaling));
}

.ayu-avatar-group__item:hover {
  transform: translateY(-2px);
  z-index: 2;
}

.ayu-avatar-group__avatar {
  box-shadow: 0 0 0 2px var(--bg-elevated);
}

.ayu-avatar-group__overflow {
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  background-color: var(--bg-panel-translucent);
  backdrop-filter: var(--backdrop-blur-glass, blur(16px) saturate(1.25));
  -webkit-backdrop-filter: var(--backdrop-blur-glass, blur(16px) saturate(1.25));
  color: var(--text-strong);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: 0 0 0 2px var(--bg-elevated);
  font-family: var(--font-label);
  font-weight: var(--font-weight-semibold);
  user-select: none;
  flex-shrink: 0;
  transition:
    transform var(--duration-hover) var(--ease-out-expo),
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo),
    color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-avatar-group__overflow--sm {
  width: var(--avatar-size-sm);
  height: var(--avatar-size-sm);
  font-size: var(--text-label-sm);
}

.ayu-avatar-group__overflow--md {
  width: var(--avatar-size-md);
  height: var(--avatar-size-md);
  font-size: var(--text-label-md);
}

.ayu-avatar-group__overflow--lg {
  width: var(--avatar-size-lg);
  height: var(--avatar-size-lg);
  font-size: var(--text-label-lg);
}
</style>
