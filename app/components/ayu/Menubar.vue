<script setup lang="ts">
import { ref } from 'vue'
import AyuKbd from './Kbd.vue'
import { useDismiss } from '~/composables/useDismiss'
import { useOverlayPlacement } from '~/composables/useOverlayPlacement'
import { arrowStep, useItemRefs, wrapIndex } from '~/composables/useRovingFocus'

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
const { setItem, focusItem } = useItemRefs<HTMLButtonElement>()
const panelRef = ref<HTMLElement | null>(null)
const { side, shift } = useOverlayPlacement(panelRef)

// Panels render inside v-for, where a string ref would collect an array
function setPanelRef(el: unknown) {
  // When switching menus, the old panel can clear its ref after the new one has set it
  if (el || activeMenuId.value === null) panelRef.value = el as HTMLElement | null
}

function toggleMenu(id: string) {
  activeMenuId.value = activeMenuId.value === id ? null : id
}

// Moving to another trigger switches menus, but only once one is open
function switchMenu(id: string) {
  if (activeMenuId.value !== null) activeMenuId.value = id
}

// A tap fires this right before its click, which would then toggle the menu closed again
function onTriggerHover(id: string, event: PointerEvent) {
  if (event.pointerType !== 'touch') switchMenu(id)
}

function choose(menuId: string, itemId: string) {
  emit('select', menuId, itemId)
  close()
}

function onTriggerKeydown(idx: number, event: KeyboardEvent) {
  const step = arrowStep(event.key, 'horizontal')
  if (!step) return
  event.preventDefault()
  const next = wrapIndex(idx, step, props.menus.length)
  focusItem(next)
  switchMenu(props.menus[next]!.id)
}

function close() {
  activeMenuId.value = null
}

function onEscape() {
  // The panel unmounts on close, so hand focus back to its trigger
  const hadFocus = panelRef.value?.contains(document.activeElement)
  const index = props.menus.findIndex((menu) => menu.id === activeMenuId.value)
  close()
  if (hadFocus) focusItem(index)
}

useDismiss(() => activeMenuId.value !== null, { root: rootRef, onOutsideClick: close, onEscape })
</script>

<template>
  <div ref="rootRef" role="menubar" aria-label="Application menu" class="ayu-menubar">
    <div v-for="(menu, idx) in menus" :key="menu.id" class="ayu-menubar__slot">
      <button
        :ref="(el) => setItem(el, idx)"
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        :aria-expanded="activeMenuId === menu.id"
        class="ayu-menubar__trigger ayu-bar-trigger"
        @click="toggleMenu(menu.id)"
        @pointerenter="onTriggerHover(menu.id, $event)"
        @keydown="onTriggerKeydown(idx, $event)"
      >
        {{ menu.label }}
      </button>

      <div
        v-if="activeMenuId === menu.id"
        :ref="setPanelRef"
        role="menu"
        class="ayu-menubar__dropdown ayu-overlay ayu-overlay--menu ayu-anim-popover"
        :class="`ayu-menubar__dropdown--${side}`"
        :style="shift"
      >
        <button
          v-for="item in menu.items"
          :key="item.id"
          type="button"
          role="menuitem"
          class="ayu-menubar__item ayu-menu-item"
          @click="choose(menu.id, item.id)"
        >
          <span>{{ item.label }}</span>
          <AyuKbd v-if="item.shortcut" size="sm">{{ item.shortcut }}</AyuKbd>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-menubar {
  display: inline-flex;
  /* Hug the triggers even when a flex or grid parent stretches its children */
  width: fit-content;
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

.ayu-menubar__dropdown {
  top: calc(100% + var(--space-1));
  min-width: 184px;
}

.ayu-menubar__dropdown--left { left: 0; }
.ayu-menubar__dropdown--right { right: 0; }
</style>
