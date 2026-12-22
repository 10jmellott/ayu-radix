<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import AyuIcon from './Icon.vue'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: SelectOption[]
    label?: string
    placeholder?: string
    mode?: 'custom' | 'native'
    disabled?: boolean
  }>(),
  {
    label: undefined,
    placeholder: 'Select an option',
    mode: 'custom',
    disabled: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const uid = useId()
const selectId = computed(() => `ayu-select-${uid}`)
const listboxId = computed(() => `ayu-listbox-${uid}`)
const open = ref(false)
const activeIndex = ref(0)
const rootRef = ref<HTMLElement | null>(null)

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value === props.modelValue)
)

function toggleOpen() {
  if (props.disabled) return
  open.value = !open.value
  if (open.value) {
    const idx = props.options.findIndex((o) => o.value === props.modelValue)
    activeIndex.value = idx >= 0 ? idx : 0
  }
}

function choose(opt: SelectOption) {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  open.value = false
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!open.value) {
      toggleOpen()
    } else {
      activeIndex.value = (activeIndex.value + 1) % props.options.length
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) {
      toggleOpen()
    } else {
      activeIndex.value = (activeIndex.value - 1 + props.options.length) % props.options.length
    }
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (open.value) {
      event.preventDefault()
      const opt = props.options[activeIndex.value]
      if (opt) choose(opt)
    }
  } else if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    open.value = false
  }
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    open.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="rootRef" class="ayu-select-field">
    <label v-if="label" :for="selectId" class="ayu-text-label-md ayu-strong">
      {{ label }}
    </label>

    <div v-if="mode === 'native'" class="ayu-select-native-wrap">
      <select
        :id="selectId"
        :value="modelValue"
        :disabled="disabled"
        class="ayu-select-native"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      >
        <option
          v-for="opt in options"
          :key="opt.value"
          :value="opt.value"
          :disabled="opt.disabled"
        >
          {{ opt.label }}
        </option>
      </select>
      <AyuIcon name="chevronDown" size="sm" class="ayu-select-native-chevron" />
    </div>

    <div v-else class="ayu-select-custom">
      <button
        :id="selectId"
        type="button"
        role="combobox"
        :disabled="disabled"
        aria-haspopup="listbox"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="listboxId"
        class="ayu-select-trigger"
        @click="toggleOpen"
        @keydown="onTriggerKeydown"
      >
        <span :class="selectedOption ? 'ayu-strong' : 'ayu-muted'">
          {{ selectedOption?.label ?? placeholder }}
        </span>
        <AyuIcon
          name="chevronDown"
          size="sm"
          class="ayu-select-chevron"
          :class="{ 'ayu-select-chevron--open': open }"
        />
      </button>

      <ul
        v-if="open"
        :id="listboxId"
        role="listbox"
        class="ayu-select-listbox ayu-anim-popover"
      >
        <li
          v-for="(opt, idx) in options"
          :key="opt.value"
          role="option"
          :aria-selected="opt.value === modelValue ? 'true' : 'false'"
          :aria-disabled="opt.disabled ? 'true' : undefined"
          class="ayu-select-option"
          :class="{
            'ayu-select-option--selected': opt.value === modelValue,
            'ayu-select-option--active': idx === activeIndex,
            'ayu-select-option--disabled': opt.disabled,
          }"
          @mouseenter="activeIndex = idx"
          @click="choose(opt)"
        >
          <span>{{ opt.label }}</span>
          <AyuIcon v-if="opt.value === modelValue" name="check" size="sm" />
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.ayu-select-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
}

.ayu-select-native-wrap,
.ayu-select-custom {
  position: relative;
  width: 100%;
}

.ayu-select-native,
.ayu-select-trigger {
  width: 100%;
  min-height: var(--control-height-md);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-control);
  border: var(--border-width-thin) solid var(--border-default);
  background-color: var(--bg-input);
  color: var(--text-strong);
  font-family: var(--font-body);
  font-size: max(var(--field-font-size-min), var(--text-body-md));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  cursor: pointer;
  text-align: left;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    box-shadow var(--duration-hover) var(--ease-out-expo);
}

.ayu-select-native {
  appearance: none;
  padding-right: var(--space-7);
}

.ayu-select-native-chevron {
  position: absolute;
  right: var(--space-3);
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.ayu-select-native:hover:not(:focus):not(:disabled),
.ayu-select-trigger:hover:not(:focus):not(:disabled) {
  background-color: var(--bg-input-hover);
  border-color: var(--border-hover);
}

.ayu-select-native:focus,
.ayu-select-trigger:focus {
  outline: none;
  border-color: var(--accent-secondary);
  box-shadow: 0 0 0 3px var(--focus-ring);
}

.ayu-select-chevron {
  color: var(--text-muted);
  transition: transform var(--duration-state-change) var(--ease-out-expo);
}

.ayu-select-chevron--open {
  transform: rotate(180deg);
}

.ayu-select-listbox {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + var(--space-1));
  z-index: var(--z-dropdown);
  list-style: none;
  margin: 0;
  padding: var(--space-1);
  border-radius: var(--radius-panel);
  background-color: var(--bg-overlay);
  border: var(--border-width-thin) solid var(--border-control);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-menu-item, var(--radius-2));
  color: var(--text-primary);
  font-size: max(var(--field-font-size-min), var(--text-body-md));
  cursor: pointer;
  transition:
    background-color var(--duration-state-change) var(--ease-out-expo),
    color var(--duration-state-change) var(--ease-out-expo);
}

.ayu-select-option--active:not(.ayu-select-option--disabled),
.ayu-select-option:hover:not(.ayu-select-option--disabled) {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-select-option--selected {
  background-color: var(--accent-primary-soft);
  color: var(--accent-text);
  font-weight: var(--font-weight-medium);
}

.ayu-select-option--selected.ayu-select-option--active:not(.ayu-select-option--disabled),
.ayu-select-option--selected:hover:not(.ayu-select-option--disabled) {
  /* Keep the soft fill (deeper tints drop accent text below 4.5:1) and mark
     the active row with an inset accent hairline instead */
  background-color: var(--accent-primary-soft);
  color: var(--accent-text);
  box-shadow: inset 0 0 0 var(--border-width-thin) var(--accent-primary);
}

.ayu-select-option--disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
