<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AyuKbd from './Kbd.vue'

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
    <div role="menubar" aria-label="Application menu" class="ayu-menubar ayu-bar">
      <div v-for="(menu, idx) in menus" :key="menu.id" class="ayu-menubar__slot">
        <button
          :ref="(el) => { if (el) triggerRefs[idx] = el as HTMLButtonElement }"
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="activeMenuId === menu.id ? 'true' : 'false'"
          :aria-pressed="activeMenuId === menu.id ? 'true' : 'false'"
          class="ayu-menubar__trigger ayu-bar__trigger"
          @click="toggleMenu(menu.id)"
          @mouseenter="onHoverMenu(menu.id)"
          @keydown="onTriggerKeydown(idx, $event)"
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
