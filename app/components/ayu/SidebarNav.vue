<script setup lang="ts">
import AyuIcon from './Icon.vue'
import { hasSlotContent } from '~/composables/slotContent'

export interface SidebarNavItem {
  id: string
  label: string
  icon?: string
  href?: string
  badge?: string | number
  disabled?: boolean
}

export interface SidebarNavSection {
  id: string
  label?: string
  items: SidebarNavItem[]
}

const props = withDefaults(
  defineProps<{
    sections: SidebarNavSection[]
    modelValue?: string
    collapsed?: boolean
    floating?: boolean
    ariaLabel?: string
    density?: 'compact' | 'default'
  }>(),
  {
    modelValue: undefined,
    collapsed: false,
    floating: false,
    ariaLabel: 'Sidebar navigation',
    density: 'default',
  }
)

const emit = defineEmits<{
  'update:modelValue': [id: string]
  select: [item: SidebarNavItem]
}>()

function onSelect(item: SidebarNavItem) {
  if (item.disabled) return
  emit('update:modelValue', item.id)
  emit('select', item)
}
</script>

<template>
  <nav
    class="ayu-sidenav"
    :class="[
      `ayu-sidenav--${density}`,
      {
        'ayu-sidenav--collapsed': collapsed,
        'ayu-sidenav--floating': floating,
      },
    ]"
    :aria-label="ariaLabel"
  >
    <div v-if="hasSlotContent($slots.header, { collapsed })" class="ayu-sidenav__header">
      <slot name="header" :collapsed="collapsed" />
    </div>

    <div class="ayu-sidenav__sections">
      <div
        v-for="section in sections"
        :key="section.id"
        class="ayu-sidenav__section"
      >
        <div
          v-if="section.label && !collapsed"
          class="ayu-sidenav__heading ayu-text-label-sm ayu-muted"
        >
          {{ section.label }}
        </div>
        <div
          v-else-if="section.label && collapsed"
          class="ayu-sidenav__divider"
          aria-hidden="true"
        />

        <ul class="ayu-sidenav__list">
          <li v-for="item in section.items" :key="item.id" class="ayu-sidenav__li">
            <a
              v-if="item.href"
              :href="item.disabled ? undefined : item.href"
              class="ayu-sidenav__item"
              :class="{
                'ayu-sidenav__item--active': props.modelValue === item.id,
                'ayu-sidenav__item--disabled': item.disabled,
              }"
              :aria-current="props.modelValue === item.id ? 'page' : undefined"
              :aria-disabled="item.disabled ? 'true' : undefined"
              :tabindex="item.disabled ? -1 : undefined"
              :title="collapsed ? item.label : undefined"
              @click="onSelect(item)"
            >
              <span class="ayu-sidenav__indicator" aria-hidden="true" />
              <AyuIcon v-if="item.icon" :name="item.icon" size="sm" class="ayu-sidenav__icon" />
              <span v-if="!collapsed" class="ayu-sidenav__label">{{ item.label }}</span>
              <span v-if="item.badge !== undefined && !collapsed" class="ayu-sidenav__badge tabular-nums">
                {{ item.badge }}
              </span>
            </a>
            <button
              v-else
              type="button"
              class="ayu-sidenav__item"
              :class="{
                'ayu-sidenav__item--active': props.modelValue === item.id,
                'ayu-sidenav__item--disabled': item.disabled,
              }"
              :disabled="item.disabled"
              :aria-current="props.modelValue === item.id ? 'page' : undefined"
              :title="collapsed ? item.label : undefined"
              @click="onSelect(item)"
            >
              <span class="ayu-sidenav__indicator" aria-hidden="true" />
              <AyuIcon v-if="item.icon" :name="item.icon" size="sm" class="ayu-sidenav__icon" />
              <span v-if="!collapsed" class="ayu-sidenav__label">{{ item.label }}</span>
              <span v-if="item.badge !== undefined && !collapsed" class="ayu-sidenav__badge tabular-nums">
                {{ item.badge }}
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="hasSlotContent($slots.footer, { collapsed })" class="ayu-sidenav__footer">
      <slot name="footer" :collapsed="collapsed" />
    </div>
  </nav>
</template>

<style scoped>
.ayu-sidenav {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  height: 100%;
  min-width: 0;
  color: var(--text-primary);
}

.ayu-sidenav--floating {
  padding: var(--space-3);
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-2);
}

.ayu-sidenav__header {
  flex-shrink: 0;
}

.ayu-sidenav__sections {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.ayu-sidenav__section {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ayu-sidenav__heading {
  padding-inline: var(--space-3);
  padding-block-end: var(--space-0-5);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.ayu-sidenav__divider {
  height: var(--border-width-thin);
  margin-inline: var(--space-2);
  margin-block: var(--space-1);
  background-color: var(--border-default);
}

.ayu-sidenav__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-sidenav__li {
  min-width: 0;
}

.ayu-sidenav__item {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: none;
  border-radius: var(--radius-menu-item);
  background: transparent;
  color: var(--text-primary);
  font-family: var(--font-label);
  font-size: var(--text-label-lg);
  font-weight: var(--font-weight-medium);
  text-decoration: none;
  text-align: left;
  cursor: pointer;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-sidenav--compact .ayu-sidenav__item {
  padding: var(--space-1) var(--space-2);
  font-size: var(--text-label-md);
}

.ayu-sidenav--collapsed .ayu-sidenav__item {
  justify-content: center;
  padding-inline: var(--space-2);
}

.ayu-sidenav__indicator {
  position: absolute;
  inset-inline-start: 0;
  inset-block: var(--space-1);
  width: 3px;
  border-radius: var(--radius-full);
  background-color: transparent;
  transition: background-color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-sidenav__icon {
  flex-shrink: 0;
  color: var(--text-muted);
  transition: color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-sidenav__label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ayu-sidenav__badge {
  flex-shrink: 0;
  padding: 0 var(--space-2);
  min-width: calc(20px * var(--ayu-scaling));
  height: calc(18px * var(--ayu-scaling));
  border-radius: var(--radius-badge);
  background-color: var(--bg-panel);
  color: var(--text-muted);
  font-size: var(--text-label-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@media (hover: hover) {
  .ayu-sidenav__item:hover:not(.ayu-sidenav__item--disabled, .ayu-sidenav__item--active) {
    background-color: var(--bg-hover);
    color: var(--text-strong);
    text-decoration: none;
  }

  .ayu-sidenav__item:hover:not(.ayu-sidenav__item--disabled, .ayu-sidenav__item--active) .ayu-sidenav__icon {
    color: var(--text-strong);
  }
}

.ayu-sidenav__item--active {
  background-color: var(--accent-primary-soft);
  color: var(--accent-text);
  font-weight: var(--font-weight-semibold);
}

.ayu-sidenav__item--active .ayu-sidenav__indicator {
  background-color: var(--accent-primary);
}

.ayu-sidenav__item--active .ayu-sidenav__icon {
  color: var(--accent-text);
}

.ayu-sidenav__item--active .ayu-sidenav__badge {
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
}

.ayu-sidenav__item--disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ayu-sidenav__footer {
  flex-shrink: 0;
  padding-top: var(--space-2);
  border-top: var(--border-width-thin) solid var(--border-default);
}
</style>
