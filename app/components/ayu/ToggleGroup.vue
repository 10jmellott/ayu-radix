<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AyuIcon from './Icon.vue'
import { arrowStep, useItemRefs, wrapIndex } from '~/composables/useRovingFocus'
import { useSlidingIndicator } from '~/composables/useSlidingIndicator'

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
    variant: 'soft',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()

const groupRef = ref<HTMLElement | null>(null)
const { items, setItem, focusItem } = useItemRefs<HTMLButtonElement>()

function isPressed(val: string): boolean {
  return Array.isArray(props.modelValue)
    ? props.modelValue.includes(val)
    : props.modelValue === val
}

const { box, refresh } = useSlidingIndicator(groupRef, () =>
  props.type === 'single' ? items[props.options.findIndex((opt) => isPressed(opt.value))] : null
)

const indicatorStyle = computed(() => ({
  transform: `translate(${box.left}px, ${box.top}px)`,
  width: `${box.width}px`,
  height: `${box.height}px`,
  opacity: box.visible ? '1' : '0',
}))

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

function onKeydown(index: number, event: KeyboardEvent) {
  const step = arrowStep(event.key, 'both')
  if (!step) return
  event.preventDefault()
  focusItem(wrapIndex(index, step, props.options.length))
}

watch(
  () => [props.modelValue, props.options, props.type, props.size, props.variant],
  refresh,
  { deep: true, flush: 'post' }
)
</script>

<template>
  <div
    ref="groupRef"
    role="group"
    :aria-label="ariaLabel"
    class="ayu-toggle-group"
    :class="[
      `ayu-toggle-group--${variant}`,
      { 'ayu-toggle-group--has-indicator': box.visible },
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
      v-for="(opt, idx) in options"
      :key="opt.value"
      :ref="(el) => setItem(el, idx)"
      type="button"
      :aria-pressed="isPressed(opt.value)"
      :aria-label="opt.iconOnly ? opt.label : undefined"
      class="ayu-toggle-btn"
      :class="`ayu-toggle-btn--${size}`"
      @click="toggle(opt.value)"
      @keydown="onKeydown(idx, $event)"
    >
      <AyuIcon v-if="opt.icon" :name="opt.icon" size="sm" />
      <span v-if="!opt.iconOnly">{{ opt.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.ayu-toggle-group {
  --toggle-active-bg: var(--accent-primary-soft);
  --toggle-active-border: transparent;
  --toggle-active-text: var(--accent-text);
  --toggle-active-shadow: none;
  position: relative;
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  align-self: flex-start;
  width: fit-content;
  max-width: 100%;
  gap: var(--space-1);
  padding: calc(3px * var(--ayu-scaling));
  border-radius: var(--radius-toggle-group);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  transition:
    background-color 260ms var(--ease-out-quint),
    border-color 260ms var(--ease-out-quint),
    box-shadow 260ms var(--ease-out-quint);
}

/* Variants. The --toggle-active-* values style whichever element carries the active look:
   the sliding indicator, or the pressed buttons themselves. */
.ayu-toggle-group--solid {
  --toggle-active-bg: var(--accent-primary);
  --toggle-active-text: var(--text-on-primary);
}

.ayu-toggle-group--soft {
  border-color: transparent;
}

.ayu-toggle-group--surface {
  --toggle-active-bg: var(--bg-elevated);
  --toggle-active-border: var(--accent-primary);
  --toggle-active-shadow: var(--shadow-1);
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
  border: var(--border-width-thin) solid var(--toggle-active-border);
  border-radius: var(--radius-toggle-item);
  background-color: var(--toggle-active-bg);
  box-shadow: var(--toggle-active-shadow);
  pointer-events: none;
  transition:
    transform 240ms var(--ease-out-quint),
    width 240ms var(--ease-out-quint),
    height 240ms var(--ease-out-quint),
    background-color 260ms var(--ease-out-quint),
    border-color 260ms var(--ease-out-quint),
    box-shadow 260ms var(--ease-out-quint),
    opacity 180ms var(--ease-out-quint);
}

.ayu-toggle-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-toggle-item);
  background-color: transparent;
  color: var(--text-primary);
  font-family: var(--font-label);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color 260ms var(--ease-out-quint),
    border-color 260ms var(--ease-out-quint),
    color 260ms var(--ease-out-quint),
    box-shadow 260ms var(--ease-out-quint);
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

@media (hover: hover) {
  .ayu-toggle-btn:hover:not([aria-pressed='true']) {
    background-color: var(--bg-hover);
    color: var(--text-strong);
  }
}

.ayu-toggle-btn[aria-pressed='true'] {
  color: var(--toggle-active-text);
}

/* Without a visible indicator (multiple mode, or before it's measured) the pressed
   buttons carry the active look */
.ayu-toggle-group:not(.ayu-toggle-group--has-indicator) .ayu-toggle-btn[aria-pressed='true'] {
  background-color: var(--toggle-active-bg);
  border-color: var(--toggle-active-border);
}

.ayu-toggle-group:not(.ayu-toggle-group--has-indicator) .ayu-toggle-btn[aria-pressed='true']:not(:focus-visible) {
  box-shadow: var(--toggle-active-shadow);
}

@media (hover: hover) {
  .ayu-toggle-group--solid:not(.ayu-toggle-group--has-indicator) .ayu-toggle-btn[aria-pressed='true']:hover {
    background-color: var(--accent-primary-hover);
  }
}
</style>
