<script setup lang="ts">
import { computed, useAttrs, useId } from 'vue'
import AyuIcon from './Icon.vue'

// Native input attributes (name, autocomplete, maxlength, required, listeners…)
// belong on the <input>; only class and style stay on the outer field wrapper.
defineOptions({
  inheritAttrs: false,
})

export type AyuInputVariant = 'surface' | 'soft'
export type AyuInputSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    label?: string
    type?: string
    placeholder?: string
    icon?: string
    helperText?: string
    error?: string
    disabled?: boolean
    mono?: boolean
    variant?: AyuInputVariant
    size?: AyuInputSize
    inputmode?: 'text' | 'email' | 'numeric' | 'search' | 'url' | 'tel'
    id?: string
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    label: undefined,
    type: 'text',
    placeholder: undefined,
    icon: undefined,
    helperText: undefined,
    error: undefined,
    disabled: false,
    mono: false,
    variant: 'surface',
    size: 'md',
    inputmode: undefined,
    id: undefined,
    ariaLabel: undefined,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const attrs = useAttrs()
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }))
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})

const uid = useId()
const inputId = computed(() => props.id ?? `ayu-input-${uid}`)
const descId = computed(() => `${inputId.value}-desc`)
const hasError = computed(() => Boolean(props.error))

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <div class="ayu-field" v-bind="rootAttrs">
    <label v-if="label" :for="inputId" class="ayu-text-label-md ayu-strong">
      {{ label }}
    </label>
    <div class="ayu-input-wrap">
      <AyuIcon
        v-if="icon"
        :name="icon"
        :size="size === 'sm' ? 'sm' : 'md'"
        class="ayu-input-icon"
        :class="[`ayu-input-icon--${size}`, { 'ayu-input-icon--soft': variant === 'soft' }]"
      />
      <input
        v-bind="inputAttrs"
        :id="inputId"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :inputmode="inputmode"
        :aria-label="!label ? ariaLabel : undefined"
        :aria-invalid="hasError ? 'true' : 'false'"
        :aria-describedby="(error || helperText) ? descId : undefined"
        class="ayu-input"
        :class="[
          `ayu-input--${variant}`,
          `ayu-input--${size}`,
          {
            'ayu-input--with-icon': Boolean(icon),
            'ayu-input--mono': mono,
            'ayu-input--error': hasError,
          },
        ]"
        @input="onInput"
      >
    </div>
    <p
      v-if="error"
      :id="descId"
      role="alert"
      class="ayu-field__error ayu-text-body-sm"
    >
      {{ error }}
    </p>
    <p
      v-else-if="helperText"
      :id="descId"
      class="ayu-field__helper ayu-text-body-sm ayu-muted"
    >
      {{ helperText }}
    </p>
  </div>
</template>

<style scoped>
.ayu-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
}

.ayu-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

.ayu-input-icon {
  position: absolute;
  left: var(--space-3);
  color: var(--text-muted);
  pointer-events: none;
}

/* Soft variant: the leading icon follows the accent, like the text and placeholder */
.ayu-input-icon--soft {
  color: var(--accent-text);
}

.ayu-input-icon--sm {
  left: var(--space-2);
}

.ayu-input-icon--lg {
  left: var(--space-3);
}

.ayu-input {
  width: 100%;
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-input);
  color: var(--text-strong);
  font-family: var(--font-body);
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo);
}

/* Sizes */
.ayu-input--sm {
  min-height: var(--control-height-sm);
  padding: var(--space-1) var(--space-2);
  font-size: max(var(--field-font-size-min), var(--text-body-sm));
  line-height: max(var(--field-line-height-min), var(--text-body-sm-lh));
}

.ayu-input--md {
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-3);
  font-size: max(var(--field-font-size-min), var(--text-body-md));
  line-height: max(var(--field-line-height-min), var(--text-body-md-lh));
}

.ayu-input--lg {
  min-height: var(--control-height-lg);
  padding: var(--space-2) var(--space-4);
  font-size: max(var(--field-font-size-min), var(--text-body-lg));
  line-height: max(var(--field-line-height-min), var(--text-body-lg-lh));
}

.ayu-input--with-icon.ayu-input--sm {
  padding-left: var(--space-6);
}

.ayu-input--with-icon.ayu-input--md {
  padding-left: var(--space-7);
}

.ayu-input--with-icon.ayu-input--lg {
  padding-left: var(--space-8);
}

/* Variants */
.ayu-input--surface {
  background-color: var(--bg-input);
  border-color: var(--border-default);
}

.ayu-input--soft {
  background-color: var(--accent-primary-soft);
  border-color: transparent;
  color: var(--accent-text);
}

.ayu-input.ayu-input--soft::placeholder {
  color: var(--accent-text);
  opacity: 1;
}

.ayu-input--soft:hover:not(:focus):not(:disabled):not(.ayu-input--error) {
  background-color: var(--accent-primary-soft);
  border-color: var(--border-hover);
}

.ayu-input--soft:focus {
  background-color: var(--bg-input);
  color: var(--text-strong);
}

.ayu-input--mono {
  font-family: var(--font-code);
  font-size: max(var(--field-font-size-min), var(--text-code-md));
}

.ayu-input--mono.ayu-input--sm {
  font-size: max(var(--field-font-size-min), var(--text-code-sm));
}

.ayu-input::placeholder {
  color: var(--text-muted);
  opacity: 0.85;
}

.ayu-input:hover:not(:focus):not(:disabled):not(.ayu-input--error):not(.ayu-input--soft) {
  background-color: var(--bg-input-hover);
  border-color: var(--border-hover);
}

.ayu-input:focus {
  outline: none;
  border-color: var(--accent-secondary);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-input--error {
  border-color: var(--status-error);
  box-shadow: 0 0 0 3px var(--status-error-soft);
}

.ayu-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ayu-field__error {
  margin: 0;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-badge);
  background-color: var(--status-error-soft);
  color: var(--status-error-text);
  font-weight: var(--font-weight-medium);
}

.ayu-field__helper {
  margin: 0;
}
</style>
