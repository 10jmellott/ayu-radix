<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import AyuIcon from './Icon.vue'

withDefaults(
  defineProps<{
    label: string
    icon?: string
    title?: string
    align?: 'left' | 'right'
  }>(),
  {
    icon: undefined,
    title: undefined,
    align: 'left',
  }
)

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
const uid = useId()

function close() {
  open.value = false
}

function onDocumentClick(event: MouseEvent) {
  if (open.value && rootRef.value && !rootRef.value.contains(event.target as Node)) {
    open.value = false
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="rootRef" class="ayu-popover">
    <button
      type="button"
      class="ayu-popover__trigger ayu-trigger"
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-controls="`ayu-pop-${uid}`"
      @click="open = !open"
    >
      <AyuIcon v-if="icon" :name="icon" size="sm" />
      <span class="ayu-text-label-md">{{ label }}</span>
    </button>

    <div
      v-if="open"
      :id="`ayu-pop-${uid}`"
      role="dialog"
      class="ayu-popover__panel ayu-overlay ayu-anim-popover"
      :class="`ayu-popover__panel--${align}`"
    >
      <div v-if="title" class="ayu-popover__header">
        <span class="ayu-text-label-lg ayu-strong">{{ title }}</span>
        <button
          type="button"
          class="ayu-popover__close ayu-ghost-btn"
          aria-label="Close popover"
          @click="close"
        >
          <AyuIcon name="close" size="sm" />
        </button>
      </div>
      <slot :close="close" />
    </div>
  </div>
</template>

<style scoped>
.ayu-popover {
  position: relative;
  display: inline-flex;
}

.ayu-popover__panel {
  top: calc(100% + var(--space-2));
  min-width: 240px;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.ayu-popover__panel--left { left: 0; }
.ayu-popover__panel--right { right: 0; }

.ayu-popover__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}
</style>
