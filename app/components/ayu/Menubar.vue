<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AyuKbd from './Kbd.vue'
import { useOverlayPlacement } from '~/composables/useOverlayPlacement'

export interface MenubarSection {
  id: string
  label: string
  items: { id: string; label: string; shortcut?: string }[]
}

const props = defineProps<{
  menus: MenubarSection[]
}>()

const emit = defineEmits<{
  select: [menuId: string, itemId: string]
}>()

const activeMenuId = ref<string | null>(null)
const rootRef = ref<HTMLElement | null>(null)
const triggerRefs = ref<HTMLButtonElement[]>([])
const panelRef = ref<HTMLElement | null>(null)
const { side, shift } = useOverlayPlacement(panelRef)

// Panels render inside v-for, where a string ref would collect an array
function setPanelRef(el: unknown) {
  panelRef.value = el as HTMLElement | null
}

function toggleMenu(id: string) {
  activeMenuId.value = activeMenuId.value === id ? null : id
}

function onHoverMenu(id: string) {
  if (activeMenuId.value !== null) {
    activeMenuId.value = id
  }
}

function choose(menuId: string, itemId: string) {
  emit('select', menuId, itemId)
  activeMenuId.value = null
}

function onTriggerKeydown(idx: number, event: KeyboardEvent) {
  const total = props.menus.length
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    const next = (idx + 1) % total
    triggerRefs.value[next]?.focus()
    if (activeMenuId.value) activeMenuId.value = props.menus[next]?.id ?? null
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    const prev = (idx - 1 + total) % total
    triggerRefs.value[prev]?.focus()
    if (activeMenuId.value) activeMenuId.value = props.menus[prev]?.id ?? null
  } else if (event.key === 'Escape') {
    activeMenuId.value = null
  }
}

function onDocumentClick(event: MouseEvent) {
  if (activeMenuId.value && rootRef.value && !rootRef.value.contains(event.target as Node)) {
    activeMenuId.value = null
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="rootRef" class="ayu-menubar-wrap">
    <div role="menubar" aria-label="Application menu" class="ayu-menubar">
      <div v-for="(menu, idx) in menus" :key="menu.id" class="ayu-menubar__slot">
        <button
          :ref="(el) => { if (el) triggerRefs[idx] = el as HTMLButtonElement }"
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="activeMenuId === menu.id ? 'true' : 'false'"
          :aria-pressed="activeMenuId === menu.id ? 'true' : 'false'"
          class="ayu-menubar__trigger"
          @click="toggleMenu(menu.id)"
          @mouseenter="onHoverMenu(menu.id)"
          @keydown="onTriggerKeydown(idx, $event)"
        >
          {{ menu.label }}
        </button>

        <div
          v-if="activeMenuId === menu.id"
          :ref="setPanelRef"
          role="menu"
          class="ayu-menubar__dropdown ayu-anim-popover"
          :class="`ayu-menubar__dropdown--${side}`"
          :style="shift"
        >
          <button
            v-for="item in menu.items"
            :key="item.id"
            type="button"
            role="menuitem"
            class="ayu-menubar__item"
            @click="choose(menu.id, item.id)"
          >
            <span>{{ item.label }}</span>
            <AyuKbd v-if="item.shortcut" size="sm">{{ item.shortcut }}</AyuKbd>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-menubar-wrap {
  display: inline-flex;
}

.ayu-menubar {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1);
  border-radius: var(--radius-control);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
}

.ayu-menubar__slot {
  position: relative;
}

.ayu-menubar__trigger {
  padding: var(--space-1) var(--space-3);
  border: none;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--text-primary);
  font-family: var(--font-label);
  font-size: var(--text-label-md);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo), color var(--duration-hover) var(--ease-out-expo);
}

.ayu-menubar__trigger:hover:not([aria-expanded='true']) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-menubar__trigger[aria-expanded='true'] {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}

.ayu-menubar__dropdown {
  position: absolute;
  top: calc(100% + var(--space-1));
  z-index: var(--z-dropdown);
  min-width: 184px;
  max-width: calc(100vw - 2 * var(--space-2));
  padding: var(--space-1);
  border-radius: var(--radius-panel);
  background-color: var(--bg-overlay);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-menubar__dropdown--left { left: 0; }
.ayu-menubar__dropdown--right { right: 0; }

.ayu-menubar__item {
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
  text-align: left;
  transition: background-color var(--duration-state-change) var(--ease-out-expo), color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-menubar__item:hover {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}
</style>
