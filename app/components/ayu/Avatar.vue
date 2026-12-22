<script setup lang="ts">
import { computed, ref } from 'vue'
import AyuIcon from './Icon.vue'

export type AyuAvatarTone = 'primary' | 'secondary' | 'tertiary' | 'info' | 'warning' | 'success' | 'neutral'

const props = withDefaults(
  defineProps<{
    name: string
    src?: string
    size?: 'sm' | 'md' | 'lg'
    tone?: AyuAvatarTone
    editable?: boolean
  }>(),
  {
    src: undefined,
    size: 'md',
    tone: 'primary',
    editable: false,
  }
)

const emit = defineEmits<{
  edit: []
}>()

const imgError = ref(false)

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return parts
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
})
</script>

<template>
  <component
    :is="editable ? 'button' : 'div'"
    :type="editable ? 'button' : undefined"
    :role="editable ? undefined : 'img'"
    :aria-label="editable ? `Edit avatar for ${name}` : name"
    class="ayu-avatar"
    :class="[
      `ayu-avatar--${size}`,
      `ayu-avatar--${tone}`,
      { 'ayu-avatar--editable': editable },
    ]"
    @click="editable && emit('edit')"
  >
    <img
      v-if="src && !imgError"
      :src="src"
      :alt="name"
      class="ayu-avatar__img"
      @error="imgError = true"
    >
    <span v-else class="ayu-avatar__initials">{{ initials }}</span>

    <span v-if="editable" class="ayu-avatar__edit-badge" aria-hidden="true">
      <AyuIcon name="edit" size="sm" />
    </span>
  </component>
</template>

<style scoped>
.ayu-avatar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-full);
  font-family: var(--font-label);
  font-weight: var(--font-weight-semibold);
  border: var(--border-width-thin) solid transparent;
  padding: 0;
  flex-shrink: 0;
  user-select: none;
  transition:
    transform var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    background-color var(--duration-hover) var(--ease-out-expo);
}

.ayu-avatar--sm {
  width: var(--avatar-size-sm);
  height: var(--avatar-size-sm);
  font-size: var(--text-label-sm);
}

.ayu-avatar--md {
  width: var(--avatar-size-md);
  height: var(--avatar-size-md);
  font-size: var(--text-label-md);
}

.ayu-avatar--lg {
  width: var(--avatar-size-lg);
  height: var(--avatar-size-lg);
  font-size: var(--text-label-lg);
}

.ayu-avatar--primary { background-color: var(--accent-primary); color: var(--text-on-primary); }
.ayu-avatar--secondary { background-color: var(--accent-secondary); color: var(--text-on-secondary); }
.ayu-avatar--tertiary { background-color: var(--accent-tertiary); color: var(--text-on-tertiary); }
.ayu-avatar--info { background-color: var(--status-info); color: var(--text-on-info); }
.ayu-avatar--warning { background-color: var(--status-warning); color: var(--text-on-warning); }
.ayu-avatar--success { background-color: var(--status-success); color: var(--text-on-success); }
.ayu-avatar--neutral {
  background-color: var(--surface-panel-bg);
  color: var(--text-strong);
  border-color: var(--border-default);
}

.ayu-avatar--editable {
  cursor: pointer;
}

@media (hover: hover) {
  .ayu-avatar--editable:hover {
    transform: scale(1.05);
    border-color: var(--border-hover);
  }
}

.ayu-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-full);
}

.ayu-avatar__edit-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: calc(18px * var(--ayu-scaling));
  height: calc(18px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
  border: var(--border-width-thin) solid var(--bg-elevated);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ayu-avatar__edit-badge :deep(svg) {
  width: 10px;
  height: 10px;
}
</style>
