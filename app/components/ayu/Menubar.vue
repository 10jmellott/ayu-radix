<script setup lang="ts">
import { ref } from 'vue'
import { rovingFocus } from '~/composables/rovingFocus'
import { useDismiss } from '~/composables/useDismiss'
import AyuKbd from './Kbd.vue'
import '~/assets/css/primitives/overlay.css'
import '~/assets/css/primitives/bar.css'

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
const rootRef = useDismiss(() => (activeMenuId.value = null), false)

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

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') activeMenuId.value = null
  const next = rovingFocus(event, rootRef.value, '.ayu-menubar__trigger', 'x')
  if (next >= 0 && activeMenuId.value) activeMenuId.value = props.menus[next]?.id ?? null
}
</script>

<template>
  <div ref="rootRef" class="ayu-menubar-wrap">
    <div role="menubar" aria-label="Application menu" class="ayu-menubar ayu-bar">
      <div v-for="menu in menus" :key="menu.id" class="ayu-menubar__slot">
        <button
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="activeMenuId === menu.id ? 'true' : 'false'"
          :aria-pressed="activeMenuId === menu.id ? 'true' : 'false'"
          class="ayu-menubar__trigger ayu-bar__trigger"
          @click="toggleMenu(menu.id)"
          @mouseenter="onHoverMenu(menu.id)"
          @keydown="onTriggerKeydown"
        >
          {{ menu.label }}
        </button>

        <div
          v-if="activeMenuId === menu.id"
          role="menu"
          class="ayu-menubar__dropdown ayu-overlay ayu-overlay--menu ayu-anim-popover"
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
  </div>
</template>

<style scoped>
.ayu-menubar-wrap {
  display: inline-flex;
}

.ayu-menubar__slot {
  position: relative;
}

.ayu-menubar__dropdown {
  left: 0;
  top: calc(100% + var(--space-1));
  min-width: 184px;
}

.ayu-menubar__item {
  padding-inline: var(--space-2);
}
</style>
