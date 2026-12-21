<script setup lang="ts">
import { ref } from 'vue'
import AyuIcon from './Icon.vue'
import AyuInput from './Input.vue'
import '~/assets/css/primitives/ghost-button.css'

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
    placeholder: 'Enter secret...',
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
        class="ayu-pw-toggle ayu-ghost-btn"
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
}
</style>
