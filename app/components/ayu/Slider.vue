<script setup lang="ts">
import { computed } from 'vue'

export type AyuSliderVariant = 'surface' | 'soft'

const props = withDefaults(
  defineProps<{
    modelValue: number | [number, number]
    min?: number
    max?: number
    step?: number
    label?: string
    unit?: string
    showTicks?: boolean
    disabled?: boolean
    variant?: AyuSliderVariant
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    label: undefined,
    unit: '',
    showTicks: false,
    disabled: false,
    variant: 'soft',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number | [number, number]]
}>()

const isRange = computed(() => Array.isArray(props.modelValue))

/** One value per thumb: `[low, high]` for a range, otherwise a single value */
const values = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue]))

const displayText = computed(() => values.value.map((value) => `${value}${props.unit}`).join(' – '))

const rangeStyle = computed(() => {
  const span = props.max - props.min || 1
  const start = isRange.value ? values.value[0]! : props.min
  const end = values.value.at(-1)!
  return {
    left: `${((start - props.min) / span) * 100}%`,
    width: `${((end - start) / span) * 100}%`,
  }
})

function thumbLabel(index: number) {
  if (!isRange.value) return props.label || 'Slider'
  return `${props.label || 'Range'} ${index === 0 ? 'minimum' : 'maximum'}`
}

function onInput(index: number, event: Event) {
  const input = event.target as HTMLInputElement
  const value = Number(input.value)
  if (!Array.isArray(props.modelValue)) {
    emit('update:modelValue', value)
    return
  }

  // Keep the thumbs one step apart. The native thumb has already moved, so it's put back
  // by hand: modelValue may not change here, and then nothing re-renders.
  const [low, high] = props.modelValue
  const clamped = index === 0 ? Math.min(value, high - props.step) : Math.max(value, low + props.step)
  if (clamped !== value) input.value = String(clamped)
  emit('update:modelValue', index === 0 ? [clamped, high] : [low, clamped])
}
</script>

<template>
  <div
    class="ayu-slider-field"
    :class="[`ayu-slider-field--${variant}`, { 'ayu-slider-field--disabled': disabled }]"
  >
    <div v-if="label" class="ayu-slider-header">
      <span class="ayu-text-label-md ayu-strong">{{ label }}</span>
      <span class="ayu-text-code-sm ayu-muted tabular-nums">{{ displayText }}</span>
    </div>

    <div class="ayu-slider-track-wrap">
      <div class="ayu-slider-track">
        <div class="ayu-slider-range" :style="rangeStyle" />
      </div>

      <input
        v-for="(value, index) in values"
        :key="index"
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="value"
        :disabled="disabled"
        :aria-label="thumbLabel(index)"
        class="ayu-slider-input"
        :class="{ 'ayu-slider-input--range': isRange }"
        @input="onInput(index, $event)"
      >
    </div>

    <div v-if="showTicks" class="ayu-slider-ticks ayu-text-code-sm ayu-muted tabular-nums">
      <span>{{ min }}{{ unit }}</span>
      <span>{{ Math.round((min + max) / 2) }}{{ unit }}</span>
      <span>{{ max }}{{ unit }}</span>
    </div>
  </div>
</template>

<style scoped>
.ayu-slider-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 100%;
}

.ayu-slider-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.ayu-slider-track-wrap {
  position: relative;
  height: calc(20px * var(--ayu-scaling));
  display: flex;
  align-items: center;
}

.ayu-slider-track {
  position: relative;
  width: 100%;
  height: calc(6px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--surface-panel-bg);
  border: var(--border-width-thin) solid var(--border-default);
  overflow: hidden;
}

.ayu-slider-range {
  position: absolute;
  top: 0;
  bottom: 0;
  background-color: var(--accent-primary);
  border-radius: var(--radius-full);
}

.ayu-slider-input {
  position: absolute;
  inset: 0;
  width: 100%;
  margin: 0;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

.ayu-slider-input--range {
  pointer-events: none;
}

.ayu-slider-input--range::-webkit-slider-thumb {
  pointer-events: auto;
}

.ayu-slider-input--range::-moz-range-thumb {
  pointer-events: auto;
}

.ayu-slider-input:disabled {
  cursor: not-allowed;
}

.ayu-slider-field--disabled .ayu-slider-track-wrap {
  opacity: 0.5;
}

/* Thumb — hover mirrors Checkbox/Radio: hover border tone + 3px focus-ring halo, no scale */
.ayu-slider-input::-webkit-slider-thumb {
  appearance: none;
  box-sizing: border-box;
  width: calc(16px * var(--ayu-scaling));
  height: calc(16px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--bg-elevated);
  border: 2px solid var(--slider-thumb-border);
  box-shadow: var(--shadow-1);
  transition:
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-slider-input::-moz-range-thumb {
  box-sizing: border-box;
  width: calc(16px * var(--ayu-scaling));
  height: calc(16px * var(--ayu-scaling));
  border-radius: var(--radius-full);
  background-color: var(--bg-elevated);
  border: 2px solid var(--slider-thumb-border);
  box-shadow: var(--shadow-1);
  transition:
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

/*
 * Range inputs are pointer-events: none (only their thumbs are hit-testable),
 * so input:hover only fires for the thumb actually under the pointer.
 */
@media (hover: hover) {
  .ayu-slider-input:hover:not(:disabled)::-webkit-slider-thumb {
    border-color: var(--slider-thumb-border-hover);
    box-shadow: var(--shadow-1), 0 0 0 3px var(--focus-ring);
  }

  .ayu-slider-input:hover:not(:disabled)::-moz-range-thumb {
    border-color: var(--slider-thumb-border-hover);
    box-shadow: var(--shadow-1), 0 0 0 3px var(--focus-ring);
  }
}

/* Variant: surface */
.ayu-slider-field--surface {
  --slider-thumb-border: var(--accent-primary);
  --slider-thumb-border-hover: var(--accent-primary-hover);
}

/* Variant: soft (default; Radix Themes soft: tinted track + tinted range, accent-text thumb ring) */
.ayu-slider-field--soft {
  --slider-thumb-border: var(--accent-text);
  /* Keep the contrast-tuned ring on hover (like Soft Checkbox/Radio indicators) */
  --slider-thumb-border-hover: var(--accent-text);
}

.ayu-slider-field--soft .ayu-slider-track {
  background-color: color-mix(in srgb, var(--accent-primary) 12%, transparent);
  border-color: transparent;
}

.ayu-slider-field--soft .ayu-slider-range {
  background-color: color-mix(in srgb, var(--accent-primary) 45%, transparent);
}

.ayu-slider-ticks {
  display: flex;
  justify-content: space-between;
}
</style>
