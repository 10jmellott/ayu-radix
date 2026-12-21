<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: boolean
    label?: string
    description?: string
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    label: undefined,
    description: undefined,
    disabled: false,
    ariaLabel: 'Toggle switch',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}
</script>

<template>
  <div class="ayu-switch-row" :class="{ 'ayu-switch-row--disabled': disabled }">
    <div v-if="label || description" class="ayu-switch-copy" @click="toggle">
      <span v-if="label" class="ayu-text-body-md ayu-strong">{{ label }}</span>
      <span v-if="description" class="ayu-text-body-sm ayu-muted">{{ description }}</span>
    </div>
    <button
      type="button"
      role="switch"
      :disabled="disabled"
      :aria-checked="modelValue ? 'true' : 'false'"
      :aria-label="label || ariaLabel"
      class="ayu-switch"
      :class="{ 'ayu-switch--checked': modelValue }"
      @click="toggle"
    >
      <span class="ayu-switch__thumb" />
    </button>
  </div>
</template>

<style scoped>
.ayu-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.ayu-switch-row--disabled {
  opacity: 0.5;
}

.ayu-switch-copy {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
  cursor: pointer;
}

.ayu-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: calc(44px * var(--ayu-scaling));
  height: calc(24px * var(--ayu-scaling));
  padding: calc(3px * var(--ayu-scaling));
  border: var(--border-width-thin) solid var(--border-control);
  border-radius: var(--radius-full);
  background-color: var(--bg-hover);
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color 180ms var(--ease-out-expo),
    border-color 180ms var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-switch:hover:not(:disabled) {
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-switch:disabled {
  cursor: not-allowed;
}

.ayu-switch--checked {
  /* The fill already paints under the border; a second color on the same curve leaves a fringe */
  border-color: transparent;
  background-color: var(--accent-primary);
}

.ayu-switch__thumb {
  width: calc(18px * var(--ayu-scaling));
  height: calc(18px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--bg-elevated);
  box-shadow: var(--shadow-1);
  transition: transform 180ms var(--ease-out-expo);
}

.ayu-switch--checked .ayu-switch__thumb {
  /* Travel = track width − 2×padding − 2×border − thumb (44 − 6 − 2 − 18 = 18px at 100%) */
  transform: translateX(calc(20px * var(--ayu-scaling) - 2 * var(--border-width-thin)));
}
</style>
