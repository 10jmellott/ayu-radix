<script setup lang="ts">
import { computed } from 'vue'
import { useItemRefs } from '~/composables/useRovingFocus'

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

const { setItem, focusItem } = useItemRefs<HTMLInputElement>()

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
    focusItem(index + 1)
  }
  if (joined.length === props.length && !next.includes('')) {
    emit('complete', joined)
  }
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
    focusItem(index - 1)
  } else if (event.key === 'ArrowLeft' && index > 0) {
    event.preventDefault()
    focusItem(index - 1)
  } else if (event.key === 'ArrowRight' && index + 1 < props.length) {
    event.preventDefault()
    focusItem(index + 1)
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
  focusItem(focusIdx)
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
        :ref="(el) => setItem(el, index)"
        type="text"
        inputmode="numeric"
        maxlength="1"
        placeholder="•"
        :value="digit"
        :aria-label="`Digit ${index + 1}`"
        class="ayu-otp__slot ayu-field-control"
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
  font-family: var(--font-code);
  font-size: max(var(--field-font-size-min), var(--text-title-md));
  font-weight: var(--font-weight-medium);
}

.ayu-otp__slot::placeholder {
  color: var(--text-muted);
  transition: opacity var(--duration-state-change) var(--ease-out-expo);
}

.ayu-otp__slot:focus::placeholder {
  color: transparent;
  opacity: 0;
}
</style>
