<script setup lang="ts">
import AyuIcon from './Icon.vue'

export interface BottomNavItem {
  id: string
  label: string
  icon: string
  href?: string
  badge?: string | number
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    items: BottomNavItem[]
    modelValue?: string
    ariaLabel?: string
    sticky?: boolean
    floating?: boolean
  }>(),
  {
    modelValue: undefined,
    ariaLabel: 'Mobile navigation',
    sticky: true,
    floating: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [id: string]
  select: [item: BottomNavItem]
}>()

function onSelect(item: BottomNavItem) {
  if (item.disabled) return
  emit('update:modelValue', item.id)
  emit('select', item)
}
</script>

<template>
  <nav
    class="ayu-bottom-nav"
    :class="{
      'ayu-bottom-nav--sticky': sticky,
      'ayu-bottom-nav--floating': floating,
    }"
    :aria-label="ariaLabel"
  >
    <ul class="ayu-bottom-nav__list">
      <li v-for="item in items" :key="item.id" class="ayu-bottom-nav__li">
        <a
          v-if="item.href"
          :href="item.disabled ? undefined : item.href"
          class="ayu-bottom-nav__item"
          :class="{
            'ayu-bottom-nav__item--active': props.modelValue === item.id,
            'ayu-bottom-nav__item--disabled': item.disabled,
          }"
          :aria-current="props.modelValue === item.id ? 'page' : undefined"
          :aria-disabled="item.disabled ? 'true' : undefined"
          :tabindex="item.disabled ? -1 : undefined"
          @click="onSelect(item)"
        >
          <span class="ayu-bottom-nav__indicator" aria-hidden="true" />
          <span class="ayu-bottom-nav__icon-wrap">
            <AyuIcon :name="item.icon" size="md" />
            <span v-if="item.badge !== undefined" class="ayu-bottom-nav__badge tabular-nums">
              {{ item.badge }}
            </span>
          </span>
          <span class="ayu-bottom-nav__label">{{ item.label }}</span>
        </a>
        <button
          v-else
          type="button"
          class="ayu-bottom-nav__item"
          :class="{
            'ayu-bottom-nav__item--active': props.modelValue === item.id,
            'ayu-bottom-nav__item--disabled': item.disabled,
          }"
          :disabled="item.disabled"
          :aria-current="props.modelValue === item.id ? 'page' : undefined"
          @click="onSelect(item)"
        >
          <span class="ayu-bottom-nav__indicator" aria-hidden="true" />
          <span class="ayu-bottom-nav__icon-wrap">
            <AyuIcon :name="item.icon" size="md" />
            <span v-if="item.badge !== undefined" class="ayu-bottom-nav__badge tabular-nums">
              {{ item.badge }}
            </span>
          </span>
          <span class="ayu-bottom-nav__label">{{ item.label }}</span>
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.ayu-bottom-nav {
  width: 100%;
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border-top: var(--border-width-thin) solid var(--border-default);
  padding-inline: var(--space-1);
  padding-top: var(--space-1);
  padding-bottom: max(var(--space-2), env(safe-area-inset-bottom));
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-bottom-nav--sticky {
  position: sticky;
  bottom: 0;
  z-index: var(--z-sticky);
}

.ayu-bottom-nav--floating {
  width: calc(100% - 2 * var(--space-3));
  margin: var(--space-2) auto max(var(--space-3), env(safe-area-inset-bottom));
  padding-bottom: var(--space-1);
  border: var(--border-width-thin) solid var(--border-default);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-3);
}

.ayu-bottom-nav--floating.ayu-bottom-nav--sticky {
  bottom: max(var(--space-3), env(safe-area-inset-bottom));
}

.ayu-bottom-nav__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  gap: var(--space-1);
}

.ayu-bottom-nav__li {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
}

.ayu-bottom-nav__item {
  position: relative;
  width: 100%;
  min-height: calc(44px * var(--ayu-scaling));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-0-5);
  padding: var(--space-1) var(--space-2);
  border: none;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-label);
  font-size: var(--text-label-sm);
  font-weight: var(--font-weight-medium);
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-bottom-nav__indicator {
  position: absolute;
  top: calc(-1 * var(--space-1));
  left: 50%;
  transform: translateX(-50%);
  width: calc(28px * var(--ayu-scaling));
  height: 3px;
  border-radius: 0 0 var(--radius-full) var(--radius-full);
  background-color: transparent;
  transition: background-color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-bottom-nav__icon-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ayu-bottom-nav__badge {
  position: absolute;
  top: -5px;
  right: -13px;
  min-width: 16px;
  height: 16px;
  padding-inline: 4px;
  border-radius: var(--radius-full);
  background-color: var(--accent-primary);
  color: var(--text-on-primary);
  font-size: 10px;
  font-weight: var(--font-weight-bold);
  line-height: 16px;
  text-align: center;
}

.ayu-bottom-nav__label {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (hover: hover) {
  .ayu-bottom-nav__item:hover:not(.ayu-bottom-nav__item--disabled, .ayu-bottom-nav__item--active) {
    background-color: var(--bg-hover);
    color: var(--text-strong);
    text-decoration: none;
  }
}

.ayu-bottom-nav__item--active {
  color: var(--accent-text);
  font-weight: var(--font-weight-semibold);
}

.ayu-bottom-nav__item--active .ayu-bottom-nav__indicator {
  background-color: var(--accent-primary);
}

.ayu-bottom-nav__item--disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
