<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AyuKbd from './Kbd.vue'

export interface ContextMenuItem {
  id: string
  label: string
  shortcut?: string
  danger?: boolean
}

defineProps<{
  items: ContextMenuItem[]
  hint?: string
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

const open = ref(false)
const pos = ref({ x: 12, y: 36 })
const rootRef = ref<HTMLElement | null>(null)

function onContextMenu(event: MouseEvent) {
  event.preventDefault()
  const rect = rootRef.value?.getBoundingClientRect()
  if (rect) {
    pos.value = {
      x: Math.max(8, Math.min(event.clientX - rect.left, Math.max(8, rect.width - 170))),
      y: Math.max(8, event.clientY - rect.top),
    }
  }
  open.value = true
}

function choose(id: string) {
  emit('select', id)
  open.value = false
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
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
  <div ref="rootRef" class="ayu-context-wrap">
    <div
      tabindex="0"
      class="ayu-context-zone ayu-text-body-sm ayu-muted"
      @contextmenu="onContextMenu"
      @keydown.shift.f10.prevent="open = true"
    >
      <slot>{{ hint || 'Right-click anywhere here' }}</slot>
    </div>

    <div
      v-if="open"
      role="menu"
      class="ayu-context-menu ayu-anim-popover"
      :style="{ left: `${pos.x}px`, top: `${pos.y}px` }"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        role="menuitem"
        class="ayu-context-item"
        :class="{ 'ayu-context-item--danger': item.danger }"
        @click="choose(item.id)"
      >
        <span>{{ item.label }}</span>
        <AyuKbd v-if="item.shortcut" size="sm">{{ item.shortcut }}</AyuKbd>
      </button>
    </div>
  </div>
</template>

<style scoped>
.ayu-context-wrap {
  position: relative;
  width: 100%;
}

.ayu-context-zone {
  padding: var(--space-4);
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) dashed var(--border-default);
  background-color: var(--surface-panel-bg);
  text-align: center;
  cursor: context-menu;
  user-select: none;
  transition: border-color var(--duration-hover) var(--ease-out-expo), background-color var(--duration-hover) var(--ease-out-expo);
}

.ayu-context-zone:hover {
  border-color: var(--border-hover);
  background-color: var(--bg-hover);
}

.ayu-context-menu {
  position: absolute;
  z-index: var(--z-dropdown);
  min-width: 176px;
  padding: var(--space-1);
  border-radius: var(--radius-panel);
  background-color: var(--bg-overlay);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-context-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-2);
  border: none;
  border-radius: var(--radius-menu-item, var(--radius-2));
  background: transparent;
  color: var(--text-primary);
  font-size: var(--text-body-sm);
  cursor: pointer;
  transition: background-color var(--duration-state-change) var(--ease-out-expo), color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-context-item:hover {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-context-item--danger {
  color: var(--text-error-emphasis);
}
</style>
