<script setup lang="ts">
import { rovingFocus } from '~/composables/rovingFocus'
import '~/assets/css/primitives/control.css'

export interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export type AyuRadioVariant = 'surface' | 'classic' | 'soft'

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: RadioOption[]
    legend?: string
    orientation?: 'vertical' | 'horizontal'
    variant?: AyuRadioVariant
  }>(),
  {    orientation: 'vertical',
    variant: 'surface',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()


function selectOption(opt: RadioOption) {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
}

function onKeydown(event: KeyboardEvent) {
  const opt = props.options[rovingFocus(event, '[role="radiogroup"]', '[role="radio"]')]
  if (opt) selectOption(opt)
}
</script>

<template>
  <fieldset class="ayu-radio-group" role="radiogroup" :aria-label="legend">
    <legend v-if="legend" class="ayu-text-label-md ayu-strong ayu-radio-group__legend">
      {{ legend }}
    </legend>
    <div class="ayu-radio-list" :class="`ayu-radio-list--${orientation}`">
      <div
        v-for="opt in options"
        :key="opt.value"
        class="ayu-radio-item"
        :class="{ 'ayu-radio-item--disabled': opt.disabled }"
        @click="selectOption(opt)"
      >
        <button
          type="button"
          role="radio"
          :disabled="opt.disabled"
          :aria-checked="opt.value === modelValue ? 'true' : 'false'"
          :tabindex="opt.value === modelValue ? 0 : -1"
          class="ayu-radio-circle ayu-control"
          :class="[
            `ayu-radio-circle--${variant}`,
            `ayu-control--${variant}`,
            { 'ayu-control--checked': opt.value === modelValue },
          ]"
          @keydown="onKeydown"
        >
          <span
            class="ayu-radio-dot"
            :class="[
              `ayu-radio-dot--${variant}`,
              { 'ayu-radio-dot--checked': opt.value === modelValue },
            ]"
            aria-hidden="true"
          />
        </button>
        <div class="ayu-radio-copy">
          <span class="ayu-text-body-md">{{ opt.label }}</span>
          <span v-if="opt.description" class="ayu-text-body-sm ayu-muted">{{ opt.description }}</span>
        </div>
      </div>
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

.ayu-radio-item:hover:not(.ayu-radio-item--disabled) {
  color: var(--text-strong);
}

.ayu-radio-item--disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.ayu-radio-circle {
  border-radius: var(--radius-full);
}

.ayu-radio-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  width: calc(6px * var(--ayu-scaling));
  height: calc(6px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--radio-dot-white);
  box-shadow: var(--radio-dot-shadow);
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  pointer-events: none;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ayu-radio-dot--surface,
.ayu-radio-dot--classic {
  background-color: var(--radio-dot-white);
  box-shadow: var(--radio-dot-shadow);
}

.ayu-radio-dot--soft {
  width: calc(8px * var(--ayu-scaling));
  height: calc(8px * var(--ayu-scaling));
  background-color: var(--accent-text, var(--accent-primary));
  box-shadow: none;
}

.ayu-radio-dot--checked {
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
}

.ayu-radio-copy {
  display: flex;
  flex-direction: column;
}
</style>
