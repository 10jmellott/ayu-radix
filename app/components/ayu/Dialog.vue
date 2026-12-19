<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import AyuIcon from './Icon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    description?: string
    variant?: 'modal' | 'alert' | 'drawer'
  }>(),
  {
    description: undefined,
    variant: 'modal',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const uid = useId()
const panelRef = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null

function close() {
  emit('update:modelValue', false)
}

function onBackdropClick() {
  // Radix AlertDialog requires explicit action; backdrop click does not dismiss it
  if (props.variant === 'alert') return
  close()
}

function onKeydown(event: KeyboardEvent) {
  if (!props.modelValue) return
  if (event.key === 'Escape') {
    if (props.variant === 'alert') return
    event.preventDefault()
    close()
  }
}

watch(
  () => props.modelValue,
  async (isOpen) => {
    if (typeof document === 'undefined') return
    if (isOpen) {
      previouslyFocused = document.activeElement as HTMLElement | null
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      panelRef.value?.focus()
    } else {
      document.removeEventListener('keydown', onKeydown)
      previouslyFocused?.focus?.()
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="ayu-dialog-backdrop"
      :class="{ 'ayu-dialog-backdrop--drawer': variant === 'drawer' }"
      @click.self="onBackdropClick"
    >
      <div
        ref="panelRef"
        :role="variant === 'alert' ? 'alertdialog' : 'dialog'"
        aria-modal="true"
        :aria-labelledby="`ayu-dlg-title-${uid}`"
        :aria-describedby="description ? `ayu-dlg-desc-${uid}` : undefined"
        tabindex="-1"
        class="ayu-dialog-panel"
        :class="variant === 'drawer' ? 'ayu-dialog-panel--drawer ayu-anim-drawer' : 'ayu-anim-surface'"
      >
        <header class="ayu-dialog-header">
          <div class="ayu-dialog-headings">
            <h2 :id="`ayu-dlg-title-${uid}`" class="ayu-text-title-lg ayu-dialog-title">
              {{ title }}
            </h2>
            <p
              v-if="description"
              :id="`ayu-dlg-desc-${uid}`"
              class="ayu-text-body-sm ayu-muted ayu-dialog-desc"
            >
              {{ description }}
            </p>
          </div>
          <button
            v-if="variant !== 'alert'"
            type="button"
            class="ayu-dialog-close"
            aria-label="Close dialog"
            @click="close"
          >
            <AyuIcon name="close" size="md" />
          </button>
        </header>

        <div class="ayu-dialog-body">
          <slot :close="close" />
        </div>

        <footer v-if="$slots.footer" class="ayu-dialog-footer">
          <slot name="footer" :close="close" />
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.ayu-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  background-color: var(--bg-backdrop);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.ayu-dialog-backdrop--drawer {
  justify-content: flex-end;
  padding: 0;
}

.ayu-dialog-panel {
  width: min(460px, 100%);
  max-height: calc(100vh - var(--space-8));
  overflow-y: auto;
  padding: var(--space-6);
  border-radius: var(--radius-dialog);
  background-color: var(--bg-elevated);
  border: var(--border-width-thin) solid var(--border-default);
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.ayu-dialog-panel--drawer {
  width: min(420px, 92vw);
  height: 100vh;
  max-height: 100vh;
  border-radius: var(--radius-dialog) 0 0 var(--radius-dialog);
}

.ayu-dialog-panel:focus-visible {
  outline: none;
  box-shadow: var(--shadow-4);
}

.ayu-dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.ayu-dialog-headings {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.ayu-dialog-title,
.ayu-dialog-desc {
  margin: 0;
}

.ayu-dialog-close {
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: var(--radius-control);
  padding: var(--space-1);
  display: inline-flex;
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo), color var(--duration-hover) var(--ease-out-expo);
}

.ayu-dialog-close:hover {
  background-color: var(--bg-hover);
  color: var(--text-strong);
}

.ayu-dialog-body {
  flex: 1;
}

.ayu-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: var(--border-width-thin) solid var(--border-subtle);
}
</style>
