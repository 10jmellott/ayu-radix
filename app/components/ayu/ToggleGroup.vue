<script setup lang="ts">
import AyuIcon from './Icon.vue'
import { rovingFocus } from '~/composables/rovingFocus'
import { useIndicator } from '~/composables/useIndicator'

export interface ToggleOption {
  value: string
  label: string
  icon?: string
  iconOnly?: boolean
}

export type AyuToggleVariant = 'solid' | 'soft' | 'surface' | 'ghost'

const props = withDefaults(
  defineProps<{
    modelValue: string | string[]
    options: ToggleOption[]
    type?: 'single' | 'multiple'
    ariaLabel?: string
    size?: 'sm' | 'md'
    variant?: AyuToggleVariant
  }>(),
  {
    type: 'single',
    ariaLabel: 'Toggle options',
    size: 'md',
    variant: 'solid',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()

const {
  root: groupRef,
  style: indicatorStyle,
  visible: indicatorReady,
} = useIndicator(
  '[aria-pressed="true"]',
  [() => props.modelValue, () => props.options, () => props.type, () => props.size, () => props.variant],
  true
)

function isPressed(val: string): boolean {
  return Array.isArray(props.modelValue)
    ? props.modelValue.includes(val)
    : props.modelValue === val
}

function toggle(val: string) {
  if (props.type === 'multiple') {
    const current = Array.isArray(props.modelValue) ? props.modelValue : []
    const next = current.includes(val)
      ? current.filter((v) => v !== val)
      : [...current, val]
    emit('update:modelValue', next)
  } else {
    emit('update:modelValue', val)
  }
}

function onKeydown(event: KeyboardEvent) {
  rovingFocus(event, groupRef.value, 'button')
}
</script>

<template>
  <div
    ref="groupRef"
    role="group"
    :aria-label="ariaLabel"
    class="ayu-toggle-group"
    :class="[
      `ayu-toggle-group--${variant}`,
      { 'ayu-toggle-group--has-indicator': type === 'single' && indicatorReady },
    ]"
  >
    <span
      v-if="type === 'single'"
      class="ayu-toggle-group__indicator"
      :class="`ayu-toggle-group__indicator--${variant}`"
      :style="indicatorStyle"
      aria-hidden="true"
    />
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      :aria-pressed="isPressed(opt.value) ? 'true' : 'false'"
      :aria-label="opt.iconOnly ? opt.label : undefined"
      class="ayu-toggle-btn"
      :class="`ayu-toggle-btn--${size}`"
      @click="toggle(opt.value)"
      @keydown="onKeydown"
    >
      <AyuIcon v-if="opt.icon" :name="opt.icon" size="sm" />
      <span v-if="!opt.iconOnly">{{ opt.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.ayu-toggle-group {
  position: relative;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  align-self: flex-start;
  width: fit-content;
  max-width: 100%;
  gap: var(--space-1);
  padding: calc(3px * var(--ayu-scaling));
  border-radius: var(--radius-toggle-group, var(--radius-control));
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  transition:
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* Track variants */
.ayu-toggle-group--solid {
  background-color: var(--surface-panel-bg);
  border-color: var(--border-default);
}

.ayu-toggle-group--soft {
  background-color: var(--surface-panel-bg);
  border-color: var(--border-subtle);
}

.ayu-toggle-group--surface {
  background-color: var(--surface-panel-bg);
  border-color: var(--border-default);
}

.ayu-toggle-group--ghost {
  background-color: transparent;
  border-color: transparent;
}

/* Sliding highlight pill (single mode) */
.ayu-toggle-group__indicator {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  box-sizing: border-box;
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-toggle-item, var(--radius-control));
  pointer-events: none;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    width 240ms cubic-bezier(0.22, 1, 0.36, 1),
    height 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-toggle-group__indicator--solid {
  background-color: var(--accent-primary);
  border-color: transparent;
}

.ayu-toggle-group__indicator--soft {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
}

.ayu-toggle-group__indicator--surface {
  background-color: var(--bg-elevated);
  border-color: var(--accent-primary);
  box-shadow: var(--shadow-1);
}

.ayu-toggle-group__indicator--ghost {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
}

.ayu-toggle-btn {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-toggle-item, var(--radius-control));
  background-color: transparent;
  color: var(--text-primary);
  font-family: var(--font-label);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-toggle-btn--sm {
  padding: var(--space-1) var(--space-2);
  font-size: var(--text-label-sm);
  line-height: var(--text-label-sm-lh);
}

.ayu-toggle-btn--md {
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-label-md);
  line-height: var(--text-label-md-lh);
}

.ayu-toggle-btn:hover:not([aria-pressed='true']) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

/* Active button variant styles (used in multiple mode and before indicator measurement) */
.ayu-toggle-group--solid .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--accent-primary);
  border-color: transparent;
  color: var(--text-on-primary);
}

.ayu-toggle-group--solid .ayu-toggle-btn[aria-pressed='true']:hover {
  background-color: var(--accent-primary-hover);
}

.ayu-toggle-group--soft .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
  color: var(--accent-text, var(--accent-primary));
}

.ayu-toggle-group--surface .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--bg-elevated);
  border-color: var(--accent-primary);
  color: var(--accent-text, var(--accent-primary));
  box-shadow: var(--shadow-1);
}

.ayu-toggle-group--ghost .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
  color: var(--accent-text, var(--accent-primary));
}

/* When the sliding indicator is active in single mode, let the indicator own the active chrome */
.ayu-toggle-group.ayu-toggle-group--has-indicator .ayu-toggle-btn[aria-pressed='true'],
.ayu-toggle-group.ayu-toggle-group--has-indicator .ayu-toggle-btn[aria-pressed='true']:hover {
  background-color: transparent;
  border-color: transparent;
  box-shadow: none;
}
</style>
