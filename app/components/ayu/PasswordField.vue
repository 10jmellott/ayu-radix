<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import AyuIcon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    label?: string
    placeholder?: string
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    label: undefined,
    placeholder: 'Enter secret...',
    disabled: false,
    ariaLabel: 'Password',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const visible = ref(false)
const uid = useId()
const inputId = computed(() => `ayu-pw-${uid}`)

function toggleVisible() {
  visible.value = !visible.value
}
</script>

<template>
  <div class="ayu-pw-field">
    <label v-if="label" :for="inputId" class="ayu-text-label-md ayu-strong">
      {{ label }}
    </label>
    <div class="ayu-pw-wrap">
      <input
        :id="inputId"
        :type="visible ? 'text' : 'password'"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-label="!label ? ariaLabel : undefined"
        class="ayu-pw-input"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      >
      <button
        type="button"
        class="ayu-pw-toggle"
        :disabled="disabled"
        :aria-pressed="visible ? 'true' : 'false'"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        @click="toggleVisible"
      >
        <AyuIcon :name="visible ? 'eyeOff' : 'eye'" size="md" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.ayu-pw-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
}

.ayu-pw-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.ayu-pw-input {
  width: 100%;
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-8) var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-input);
  color: var(--text-strong);
  font-family: var(--font-code);
  font-size: max(var(--field-font-size-min), var(--text-code-md));
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-pw-input:hover:not(:focus):not(:disabled) {
  background-color: var(--bg-input-hover);
  border-color: var(--border-hover);
}

.ayu-pw-input:focus {
  outline: none;
  border-color: var(--accent-secondary);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-pw-toggle {
  position: absolute;
  right: var(--space-1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
  border: none;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo);
}

.ayu-pw-toggle:hover:not(:disabled) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}
</style>
