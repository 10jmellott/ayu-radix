<script setup lang="ts">
import AyuIcon from './Icon.vue'

export type AyuCheckboxVariant = 'surface' | 'soft'

withDefaults(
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
    variant: 'soft',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()
</script>

<template>
  <label class="ayu-checkbox-wrap" :class="{ 'ayu-checkbox-wrap--disabled': disabled }">
    <button
      type="button"
      role="checkbox"
      :disabled="disabled"
      :aria-checked="indeterminate ? 'mixed' : modelValue"
      :aria-label="!label ? ariaLabel : undefined"
      class="ayu-checkbox ayu-choice"
      :class="[
        `ayu-checkbox--${variant} ayu-choice--${variant}`,
        { 'ayu-checkbox--checked': modelValue || indeterminate },
      ]"
      @click="emit('update:modelValue', !modelValue)"
    >
      <AyuIcon :name="indeterminate ? 'minus' : 'check'" size="sm" class="ayu-checkbox__indicator" />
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

@media (hover: hover) {
  .ayu-checkbox-wrap:hover:not(.ayu-checkbox-wrap--disabled) {
    color: var(--text-strong);
  }
}

.ayu-checkbox-wrap--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ayu-checkbox {
  border-radius: var(--radius-checkbox);
  line-height: 0;
  vertical-align: middle;
  transition:
    background-color 280ms var(--ease-out-quint),
    border-color 280ms var(--ease-out-quint),
    box-shadow 220ms var(--ease-out-quint),
    color 240ms var(--ease-out-quint);
}

.ayu-checkbox--surface {
  color: var(--text-on-primary);
}

.ayu-checkbox--soft {
  color: var(--accent-text);
}

/* Always mounted, so checking never changes the box's size */
.ayu-checkbox__indicator {
  width: calc(12px * var(--ayu-scaling));
  height: calc(12px * var(--ayu-scaling));
  stroke-width: 3;
  opacity: 0;
  transform: scale(0.6);
  transition:
    opacity 200ms var(--ease-out-quint),
    transform 220ms var(--ease-out-quint);
}

.ayu-checkbox--checked .ayu-checkbox__indicator {
  opacity: 1;
  transform: none;
}
</style>
