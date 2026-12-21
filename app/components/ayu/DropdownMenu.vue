<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import AyuIcon from './Icon.vue'
import AyuKbd from './Kbd.vue'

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
const uid = useId()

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
      class="ayu-trigger"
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
      :id="`ayu-dd-${uid}`"
      role="menu"
      class="ayu-menu ayu-overlay ayu-overlay--menu ayu-anim-popover"
      :class="`ayu-menu--${align}`"
    >
      <template v-for="item in items" :key="item.id">
        <li v-if="item.separator" role="separator" class="ayu-menu__sep" />
        <li
          v-else
          role="none"
          class="ayu-menu__entry"
          @mouseenter="item.children?.length && (openSubId = item.id)"
        >
          <button
            type="button"
            role="menuitem"
            :disabled="item.disabled"
            :aria-disabled="item.disabled ? 'true' : undefined"
            class="ayu-menu__item ayu-menu-item"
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
            role="menu"
            class="ayu-menu ayu-menu--sub ayu-overlay ayu-overlay--menu ayu-anim-popover"
          >
            <li v-for="sub in item.children" :key="sub.id" role="none">
              <button
                type="button"
                role="menuitem"
                class="ayu-menu__item ayu-menu-item"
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

.ayu-dropdown__chevron {
  transition: transform var(--duration-state-change) var(--ease-out-expo);
}

.ayu-dropdown__chevron--open {
  transform: rotate(180deg);
}

.ayu-menu {
  top: calc(100% + var(--space-1));
  min-width: 196px;
}

.ayu-menu--left { left: 0; }
.ayu-menu--right { right: 0; }

.ayu-menu__entry {
  position: relative;
}

.ayu-menu--sub {
  top: 0;
  left: calc(100% + var(--space-1));
}

.ayu-menu__sep {
  height: var(--border-width-thin);
  background-color: var(--border-subtle);
  margin: var(--space-1) 0;
}

.ayu-menu__item {
  width: 100%;
}

.ayu-menu__item-left {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.ayu-menu__item--danger {
  background-color: var(--status-error-soft);
  color: var(--text-error-emphasis);
  font-weight: var(--font-weight-medium);
}

.ayu-menu__item--danger:hover:not(:disabled) {
  background-color: var(--status-error-soft-hover);
  color: var(--text-error-emphasis);
}

.ayu-menu__item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
