<script setup lang="ts">
import { computed } from 'vue'
import AyuIcon from './Icon.vue'

export type AyuCheckboxVariant = 'surface' | 'classic' | 'soft'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    indeterminate?: boolean
    label?: string
    disabled?: boolean
    ariaLabel?: string
    variant?: AyuCheckboxVariant
  }>(),
  {
    modelValue: false,
    indeterminate: false,
    label: undefined,
    disabled: false,
    ariaLabel: undefined,
    variant: 'surface',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const ariaChecked = computed(() => {
  if (props.indeterminate) return 'mixed'
  return props.modelValue ? 'true' : 'false'
})

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <label class="ayu-checkbox-wrap" :class="{ 'ayu-checkbox-wrap--disabled': disabled }">
    <button
      type="button"
      role="checkbox"
      :disabled="disabled"
      :aria-checked="ariaChecked"
      :aria-label="!label ? ariaLabel : undefined"
      class="ayu-checkbox"
      :class="[
        `ayu-checkbox--${variant}`,
        { 'ayu-checkbox--checked': modelValue || indeterminate },
      ]"
      @click="toggle"
    >
      <span
        class="ayu-checkbox__indicator"
        :class="{ 'ayu-checkbox__indicator--visible': modelValue || indeterminate }"
        aria-hidden="true"
      >
        <AyuIcon :name="indeterminate ? 'minus' : 'check'" size="sm" />
      </span>
    </button>
    <span v-if="label" class="ayu-text-body-md ayu-checkbox__label">{{ label }}</span>
  </label>
</template>

<style scoped>
.ayu-checkbox-wrap {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  line-height: 1;
  gap: var(--space-2);
  cursor: pointer;
  user-select: none;
  color: var(--text-primary);
  transition: color var(--duration-hover) var(--ease-out-expo);
}

.ayu-checkbox-wrap:hover:not(.ayu-checkbox-wrap--disabled) {
  color: var(--text-strong);
}

.ayu-checkbox-wrap--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ayu-checkbox {
  position: relative;
  box-sizing: border-box;
  width: calc(18px * var(--ayu-scaling));
  height: calc(18px * var(--ayu-scaling));
  padding: 0;
  border-radius: var(--radius-checkbox);
  border: var(--border-width-strong) solid var(--border-control);
  background-color: var(--bg-input);
  color: var(--text-on-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  vertical-align: middle;
  cursor: inherit;
  flex-shrink: 0;
  transition:
    background-color 280ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1),
    color 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* Variant: surface (default) */
.ayu-checkbox--surface {
  background-color: var(--bg-input);
  border-color: var(--border-control);
  color: var(--text-on-primary);
}

.ayu-checkbox--surface:hover:not(:disabled) {
  border-color: var(--border-hover);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-checkbox--surface.ayu-checkbox--checked {
  background-color: var(--accent-primary);
  border-color: transparent;
  color: var(--text-on-primary);
}

.ayu-checkbox--surface.ayu-checkbox--checked:hover:not(:disabled) {
  background-color: var(--accent-primary-hover);
  border-color: transparent;
  box-shadow: 0 0 0 3px var(--focus-ring);
}

/* Variant: classic */
.ayu-checkbox--classic {
  background-color: var(--bg-input);
  border-color: var(--border-control);
  color: var(--text-on-primary);
  box-shadow: inset 0 1px 2px var(--shadow-inset-control);
}

.ayu-checkbox--classic::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background-image: linear-gradient(180deg, var(--classic-highlight) 0%, transparent 100%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-checkbox--classic:hover:not(:disabled) {
  border-color: var(--border-hover);
  box-shadow:
    inset 0 1px 2px var(--shadow-inset-control),
    0 0 0 3px var(--focus-ring);
}

.ayu-checkbox--classic.ayu-checkbox--checked {
  background-color: var(--accent-primary);
  border-color: transparent;
  color: var(--text-on-primary);
  box-shadow:
    inset 0 1px 0 var(--classic-highlight),
    var(--shadow-1);
}

.ayu-checkbox--classic.ayu-checkbox--checked::before {
  opacity: 1;
}

.ayu-checkbox--classic.ayu-checkbox--checked:hover:not(:disabled) {
  background-color: var(--accent-primary-hover);
  border-color: transparent;
  box-shadow:
    inset 0 1px 0 var(--classic-highlight),
    0 0 0 3px var(--focus-ring);
}

/* Variant: soft */
.ayu-checkbox--soft {
  background-color: var(--accent-primary-soft);
  background-color: color-mix(in srgb, var(--accent-primary) 12%, transparent);
  border-color: transparent;
  color: var(--accent-text, var(--accent-primary));
}

.ayu-checkbox--soft:hover:not(:disabled) {
  background-color: var(--accent-primary-soft);
  background-color: color-mix(in srgb, var(--accent-primary) 18%, transparent);
  border-color: transparent;
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-checkbox--soft.ayu-checkbox--checked {
  background-color: var(--accent-primary-soft);
  background-color: color-mix(in srgb, var(--accent-primary) 26%, transparent);
  border-color: transparent;
  color: var(--accent-text, var(--accent-primary));
}

.ayu-checkbox--soft.ayu-checkbox--checked:hover:not(:disabled) {
  background-color: var(--accent-primary-soft);
  background-color: color-mix(in srgb, var(--accent-primary) 32%, transparent);
  border-color: transparent;
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-checkbox__indicator {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  opacity: 0;
  transform: scale(0.6);
  pointer-events: none;
  transition:
    opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-checkbox__indicator--visible {
  opacity: 1;
  transform: scale(1);
}

.ayu-checkbox :deep(svg) {
  width: calc(12px * var(--ayu-scaling));
  height: calc(12px * var(--ayu-scaling));
  stroke-width: 3;
}
</style>
