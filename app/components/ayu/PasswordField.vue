<script setup lang="ts">
import { ref } from 'vue'
import AyuIcon from './Icon.vue'
import AyuInput from './Input.vue'

withDefaults(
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
</script>

<template>
  <AyuInput
    :model-value="modelValue"
    :type="visible ? 'text' : 'password'"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :aria-label="ariaLabel"
    mono
    @update:model-value="emit('update:modelValue', $event)"
  >
    <template #trailing>
      <button
        type="button"
        class="ayu-pw-toggle"
        :disabled="disabled"
        :aria-pressed="visible ? 'true' : 'false'"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        @click="visible = !visible"
      >
        <AyuIcon :name="visible ? 'eyeOff' : 'eye'" size="md" />
      </button>
    </template>
  </AyuInput>
</template>

<style scoped>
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
