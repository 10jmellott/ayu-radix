<script setup lang="ts">
import { computed } from 'vue'
import { arrowStep, useItemRefs, wrapIndex } from '~/composables/useRovingFocus'

export interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export type AyuRadioVariant = 'surface' | 'soft'

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: RadioOption[]
    legend?: string
    orientation?: 'vertical' | 'horizontal'
    variant?: AyuRadioVariant
  }>(),
  {
    legend: undefined,
    orientation: 'vertical',
    variant: 'soft',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// The one radio Tab stops at: the selected one, or the first enabled one when none can be
const tabStop = computed(() => {
  const enabled = props.options.filter((opt) => !opt.disabled)
  return (enabled.find((opt) => opt.value === props.modelValue) ?? enabled[0])?.value
})

const { setItem, focusItem } = useItemRefs<HTMLButtonElement>()

function onKeydown(index: number, event: KeyboardEvent) {
  const step = arrowStep(event.key, 'both')
  if (!step) return
  event.preventDefault()

  const total = props.options.length
  let next = wrapIndex(index, step, total)
  while (next !== index && props.options[next]?.disabled) next = wrapIndex(next, step, total)
  if (next === index) return
  emit('update:modelValue', props.options[next]!.value)
  focusItem(next)
}
</script>

<template>
  <fieldset class="ayu-radio-group" role="radiogroup" :aria-label="legend">
    <legend v-if="legend" class="ayu-text-label-md ayu-strong ayu-radio-group__legend">
      {{ legend }}
    </legend>
    <div class="ayu-radio-list" :class="`ayu-radio-list--${orientation}`">
      <label
        v-for="(opt, idx) in options"
        :key="opt.value"
        class="ayu-radio-item"
        :class="{ 'ayu-radio-item--disabled': opt.disabled }"
      >
        <button
          :ref="(el) => setItem(el, idx)"
          type="button"
          role="radio"
          :disabled="opt.disabled"
          :aria-checked="opt.value === modelValue"
          :tabindex="opt.value === tabStop ? 0 : -1"
          class="ayu-radio-circle ayu-choice"
          :class="[
            `ayu-radio-circle--${variant} ayu-choice--${variant}`,
            { 'ayu-radio-circle--checked': opt.value === modelValue },
          ]"
          @click="emit('update:modelValue', opt.value)"
          @keydown="onKeydown(idx, $event)"
        />
        <span class="ayu-radio-copy">
          <span class="ayu-text-body-md">{{ opt.label }}</span>
          <span v-if="opt.description" class="ayu-text-body-sm ayu-muted">{{ opt.description }}</span>
        </span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.ayu-radio-group {
  border: none;
  margin: 0;
  padding: 0;
}

.ayu-radio-group__legend {
  margin-bottom: var(--space-2);
}

.ayu-radio-list {
  display: flex;
  gap: var(--space-2);
}

.ayu-radio-list--vertical {
  flex-direction: column;
}

.ayu-radio-list--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--space-4);
}

.ayu-radio-item {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  color: var(--text-primary);
  transition: color var(--duration-hover) var(--ease-out-expo);
}

@media (hover: hover) {
  .ayu-radio-item:hover:not(.ayu-radio-item--disabled) {
    color: var(--text-strong);
  }
}

.ayu-radio-item--disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.ayu-radio-circle {
  border-radius: var(--radius-full);
  transition:
    background-color 280ms var(--ease-out-quint),
    border-color 280ms var(--ease-out-quint),
    box-shadow 280ms var(--ease-out-quint);
}

/* Dot */
.ayu-radio-circle::after {
  content: '';
  /* Centered with translate, which stays round where flex centering snaps to whole pixels */
  position: absolute;
  top: 50%;
  left: 50%;
  width: calc(6px * var(--ayu-scaling));
  height: calc(6px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--radio-dot-white);
  box-shadow: var(--radio-dot-shadow);
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  transition:
    transform 220ms var(--ease-out-quint),
    opacity 200ms var(--ease-out-quint),
    background-color 280ms var(--ease-out-quint);
}

.ayu-radio-circle--soft::after {
  width: calc(8px * var(--ayu-scaling));
  height: calc(8px * var(--ayu-scaling));
  background-color: var(--accent-text);
  box-shadow: none;
}

.ayu-radio-circle--checked::after {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}

.ayu-radio-copy {
  display: flex;
  flex-direction: column;
}
</style>
