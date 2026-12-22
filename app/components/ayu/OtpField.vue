<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    length?: number
    separatorAt?: number
    label?: string
  }>(),
  {
    modelValue: '',
    length: 6,
    separatorAt: 3,
    label: 'Verification code',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  complete: [value: string]
}>()

const inputRefs = ref<HTMLInputElement[]>([])

const digits = computed(() => {
  const chars = props.modelValue.replace(/\D/g, '').slice(0, props.length).split('')
  return Array.from({ length: props.length }, (_, i) => chars[i] ?? '')
})

function updateAt(index: number, raw: string) {
  const digit = raw.replace(/\D/g, '').slice(-1)
  const next = [...digits.value]
  next[index] = digit
  const joined = next.join('')
  emit('update:modelValue', joined)
  if (digit && index + 1 < props.length) {
    inputRefs.value[index + 1]?.focus()
  }
  if (joined.length === props.length && !next.includes('')) {
    emit('complete', joined)
  }
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
    inputRefs.value[index - 1]?.focus()
  } else if (event.key === 'ArrowLeft' && index > 0) {
    event.preventDefault()
    inputRefs.value[index - 1]?.focus()
  } else if (event.key === 'ArrowRight' && index + 1 < props.length) {
    event.preventDefault()
    inputRefs.value[index + 1]?.focus()
  }
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault()
  const pasted = (event.clipboardData?.getData('text') ?? '')
    .replace(/\D/g, '')
    .slice(0, props.length)
  if (!pasted) return
  emit('update:modelValue', pasted)
  const focusIdx = Math.min(pasted.length, props.length - 1)
  inputRefs.value[focusIdx]?.focus()
  if (pasted.length === props.length) {
    emit('complete', pasted)
  }
}
</script>

<template>
  <div class="ayu-otp" role="group" :aria-label="label">
    <template v-for="(digit, index) in digits" :key="index">
      <span
        v-if="separatorAt > 0 && index === separatorAt"
        class="ayu-otp__sep ayu-text-code-md ayu-muted"
        aria-hidden="true"
      >
        -
      </span>
      <input
        :ref="(el) => { if (el) inputRefs[index] = el as HTMLInputElement }"
        type="text"
        inputmode="numeric"
        maxlength="1"
        placeholder="•"
        :value="digit"
        :aria-label="`Digit ${index + 1}`"
        class="ayu-otp__slot"
        @input="updateAt(index, ($event.target as HTMLInputElement).value)"
        @keydown="onKeydown(index, $event)"
        @paste="onPaste"
      >
    </template>
  </div>
</template>

<style scoped>
.ayu-otp {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.ayu-otp__slot {
  width: calc(36px * var(--ayu-scaling));
  height: calc(40px * var(--ayu-scaling));
  text-align: center;
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-input);
  color: var(--text-strong);
  font-family: var(--font-code);
  font-size: max(var(--field-font-size-min), var(--text-title-md));
  font-weight: var(--font-weight-medium);
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-otp__slot::placeholder {
  color: var(--text-muted);
  transition: opacity var(--duration-state-change) var(--ease-out-expo);
}

.ayu-otp__slot:focus::placeholder {
  color: transparent;
  opacity: 0;
}

.ayu-otp__slot:hover:not(:focus) {
  background-color: var(--bg-input-hover);
  border-color: var(--border-hover);
}

.ayu-otp__slot:focus {
  outline: none;
  border-color: var(--accent-secondary);
  box-shadow: 0 0 0 3px var(--focus-ring);
}
</style>
