<script setup lang="ts">
import { ref } from 'vue'
import AyuIcon from './Icon.vue'
import { useDismiss } from '~/composables/useDismiss'
import { useOverlayPlacement } from '~/composables/useOverlayPlacement'

export interface NavMenuItem {
  id: string
  label: string
  href?: string
  panelTitle?: string
  panelDescription?: string
  links?: { label: string; description: string; href: string }[]
}

defineProps<{
  items: NavMenuItem[]
}>()

const emit = defineEmits<{
  navigate: [id: string]
}>()

const activeId = ref<string | null>(null)
const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const { side, shift } = useOverlayPlacement(panelRef)

// Panels render inside v-for, where a string ref would collect an array
function setPanelRef(el: unknown) {
  panelRef.value = el as HTMLElement | null
}

function toggle(id: string) {
  activeId.value = activeId.value === id ? null : id
}

function close() {
  activeId.value = null
}

function followLink(label: string) {
  close()
  emit('navigate', label)
}

function hasPanel(item: NavMenuItem) {
  return Boolean(item.panelTitle || item.links?.length)
}

useDismiss(() => activeId.value !== null, { root: rootRef, onOutsideClick: close, onEscape: close })
</script>

<template>
  <nav ref="rootRef" aria-label="Primary navigation" class="ayu-navmenu">
    <ul class="ayu-navmenu__list">
      <li v-for="item in items" :key="item.id" class="ayu-navmenu__item">
        <button
          v-if="hasPanel(item)"
          type="button"
          class="ayu-navmenu__trigger ayu-bar-trigger"
          :aria-expanded="activeId === item.id"
          @click="toggle(item.id)"
        >
          <span>{{ item.label }}</span>
          <AyuIcon name="chevronDown" size="sm" />
        </button>
        <a
          v-else
          :href="item.href || '#'"
          class="ayu-navmenu__link ayu-bar-trigger"
          @click.prevent="emit('navigate', item.id)"
        >
          {{ item.label }}
        </a>

        <div
          v-if="activeId === item.id && hasPanel(item)"
          :ref="setPanelRef"
          class="ayu-navmenu__panel ayu-overlay ayu-anim-popover"
          :class="`ayu-navmenu__panel--${side}`"
          :style="shift"
        >
          <div v-if="item.panelTitle" class="ayu-text-label-lg ayu-strong">{{ item.panelTitle }}</div>
          <p v-if="item.panelDescription" class="ayu-navmenu__desc ayu-text-body-sm ayu-muted">
            {{ item.panelDescription }}
          </p>
          <div v-if="item.links?.length" class="ayu-navmenu__sublinks">
            <a
              v-for="link in item.links"
              :key="link.label"
              :href="link.href"
              class="ayu-navmenu__sublink"
              @click.prevent="followLink(link.label)"
            >
              <span class="ayu-text-label-md ayu-strong">{{ link.label }}</span>
              <span class="ayu-text-body-sm ayu-muted">{{ link.description }}</span>
            </a>
          </div>
        </div>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.ayu-navmenu {
  display: inline-flex;
}

.ayu-navmenu__list {
  list-style: none;
  margin: 0;
  padding: var(--space-1);
  border-radius: var(--radius-control);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
}

.ayu-navmenu__item {
  position: relative;
}

.ayu-navmenu__panel {
  top: calc(100% + var(--space-2));
  z-index: var(--z-popover);
  width: 260px;
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ayu-navmenu__panel--left { left: 0; }
.ayu-navmenu__panel--right { right: 0; }

.ayu-navmenu__desc {
  margin: 0;
}

.ayu-navmenu__sublinks {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ayu-navmenu__sublink {
  display: flex;
  flex-direction: column;
  padding: var(--space-2);
  border-radius: var(--radius-menu-item);
  text-decoration: none;
  transition: background-color var(--duration-state-change) var(--ease-out-expo);
}

@media (hover: hover) {
  .ayu-navmenu__sublink:hover {
    background-color: var(--bg-hover);
    text-decoration: none;
  }
}
</style>
