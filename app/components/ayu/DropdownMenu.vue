<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import AyuIcon from './Icon.vue'
import AyuKbd from './Kbd.vue'
import { useOverlayPlacement } from '~/composables/useOverlayPlacement'

export interface DropdownMenuItem {
  id: string
  label?: string
  icon?: string
  shortcut?: string
  danger?: boolean
  disabled?: boolean
  separator?: boolean
  children?: DropdownMenuItem[]
}

const props = withDefaults(
  defineProps<{
    label: string
    items: DropdownMenuItem[]
    align?: 'left' | 'right'
  }>(),
  {
    align: 'left',
  }
)

const emit = defineEmits<{
  select: [id: string]
}>()

const open = ref(false)
const openSubId = ref<string | null>(null)
const rootRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)
const subRef = ref<HTMLElement | null>(null)
const uid = useId()

const { side, shift } = useOverlayPlacement(menuRef, { prefer: () => props.align })
const { side: subSide, shift: subShift } = useOverlayPlacement(subRef, {
  prefer: () => 'right',
  mode: 'beside',
})

// Submenus render inside v-for, where a string ref would collect an array
function setSubRef(el: unknown) {
  subRef.value = el as HTMLElement | null
}

// Touch fires an emulated hover before the click, which would open the submenu and then toggle it shut
function onEntryEnter(event: PointerEvent, item: DropdownMenuItem) {
  if (event.pointerType !== 'touch' && item.children?.length) openSubId.value = item.id
}

function toggle() {
  open.value = !open.value
  if (!open.value) openSubId.value = null
}

function handleSelect(item: DropdownMenuItem) {
  if (item.disabled || item.separator) return
  if (item.children?.length) {
    openSubId.value = openSubId.value === item.id ? null : item.id
    return
  }
  emit('select', item.id)
  open.value = false
  openSubId.value = null
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    open.value = false
    openSubId.value = null
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    openSubId.value = null
  }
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
  <div ref="rootRef" class="ayu-dropdown">
    <button
      type="button"
      class="ayu-dropdown__trigger"
      aria-haspopup="menu"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-controls="`ayu-dd-${uid}`"
      @click="toggle"
    >
      <span class="ayu-text-label-md">{{ label }}</span>
      <AyuIcon
        name="chevronDown"
        size="sm"
        class="ayu-dropdown__chevron"
        :class="{ 'ayu-dropdown__chevron--open': open }"
      />
    </button>

    <ul
      v-if="open"
      ref="menuRef"
      :id="`ayu-dd-${uid}`"
      role="menu"
      class="ayu-menu ayu-anim-popover"
      :class="`ayu-menu--${side}`"
      :style="shift"
    >
      <template v-for="item in items" :key="item.id">
        <li v-if="item.separator" role="separator" class="ayu-menu__sep" />
        <li
          v-else
          role="none"
          class="ayu-menu__entry"
          @pointerenter="onEntryEnter($event, item)"
        >
          <button
            type="button"
            role="menuitem"
            :disabled="item.disabled"
            :aria-disabled="item.disabled ? 'true' : undefined"
            class="ayu-menu__item"
            :class="{ 'ayu-menu__item--danger': item.danger }"
            @click="handleSelect(item)"
          >
            <span class="ayu-menu__item-left">
              <AyuIcon v-if="item.icon" :name="item.icon" size="sm" />
              <span>{{ item.label }}</span>
            </span>
            <AyuIcon v-if="item.children?.length" name="chevronRight" size="sm" />
            <AyuKbd v-else-if="item.shortcut" size="sm">{{ item.shortcut }}</AyuKbd>
          </button>

          <ul
            v-if="item.children?.length && openSubId === item.id"
            :ref="setSubRef"
            role="menu"
            class="ayu-menu ayu-menu--sub ayu-anim-popover"
            :class="subShift ? 'ayu-menu--sub-below' : `ayu-menu--sub-${subSide}`"
            :style="subShift"
          >
            <li v-for="sub in item.children" :key="sub.id" role="none">
              <button
                type="button"
                role="menuitem"
                class="ayu-menu__item"
                :class="{ 'ayu-menu__item--danger': sub.danger }"
                @click="handleSelect(sub)"
              >
                <span>{{ sub.label }}</span>
                <AyuKbd v-if="sub.shortcut" size="sm">{{ sub.shortcut }}</AyuKbd>
              </button>
            </li>
          </ul>
        </li>
      </template>
    </ul>
  </div>
</template>

<style scoped>
.ayu-dropdown {
  position: relative;
  display: inline-flex;
}

.ayu-dropdown__trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--surface-panel-bg);
  color: var(--text-primary);
  cursor: pointer;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo);
}

.ayu-dropdown__trigger:hover {
  background-color: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-strong);
}

.ayu-dropdown__chevron {
  transition: transform var(--duration-state-change) var(--ease-out-expo);
}

.ayu-dropdown__chevron--open {
  transform: rotate(180deg);
}

.ayu-menu {
  position: absolute;
  top: calc(100% + var(--space-1));
  z-index: var(--z-dropdown);
  min-width: 196px;
  max-width: calc(100vw - 2 * var(--space-2));
  list-style: none;
  margin: 0;
  padding: var(--space-1);
  border-radius: var(--radius-panel);
  background-color: var(--bg-overlay);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-menu--left { left: 0; }
.ayu-menu--right { right: 0; }

.ayu-menu__entry {
  position: relative;
}

.ayu-menu--sub {
  top: 0;
}

.ayu-menu--sub-right { left: calc(100% + var(--space-1)); }
.ayu-menu--sub-left { right: calc(100% + var(--space-1)); }

/* No room on either side: open under the parent item so its label stays visible */
.ayu-menu--sub-below { top: calc(100% + var(--space-1)); }

.ayu-menu__sep {
  height: var(--border-width-thin);
  background-color: var(--border-subtle);
  margin: var(--space-1) 0;
}

.ayu-menu__item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border: none;
  border-radius: var(--radius-menu-item, var(--radius-2));
  background: transparent;
  color: var(--text-primary);
  font-size: var(--text-body-sm);
  text-align: left;
  cursor: pointer;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-menu__item-left {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.ayu-menu__item:hover:not(:disabled) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-menu__item--danger {
  background-color: var(--status-error-soft);
  color: var(--status-error-text);
  font-weight: var(--font-weight-medium);
}

.ayu-menu__item--danger:hover:not(:disabled) {
  background-color: var(--status-error-soft-hover);
  color: var(--status-error-text);
}

.ayu-menu__item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
