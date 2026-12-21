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
      class="ayu-checkbox ayu-control"
      :class="[
        `ayu-checkbox--${variant}`,
        `ayu-control--${variant}`,
        { 'ayu-control--checked': modelValue || indeterminate },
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
  border-radius: var(--radius-checkbox);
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
