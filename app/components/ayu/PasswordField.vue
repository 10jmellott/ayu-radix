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
</script>

<template>
  <div class="ayu-pw-field ayu-field">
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
        class="ayu-pw-input ayu-field-control"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      >
      <button
        type="button"
        class="ayu-pw-toggle ayu-icon-action"
        :disabled="disabled"
        :aria-pressed="visible"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        @click="visible = !visible"
      >
        <AyuIcon :name="visible ? 'eyeOff' : 'eye'" size="md" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.ayu-pw-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.ayu-pw-input {
  width: 100%;
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-8) var(--space-2) var(--space-3);
  font-family: var(--font-code);
  font-size: max(var(--field-font-size-min), var(--text-code-md));
}

.ayu-pw-toggle {
  position: absolute;
  right: var(--space-1);
}
</style>
