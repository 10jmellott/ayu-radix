<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import AyuButton from './Button.vue'
import AyuIcon from './Icon.vue'
import AyuIconButton from './IconButton.vue'

const { toasts, dismiss } = useToast()

function handleAction(id: string, fn?: () => void) {
  if (fn) fn()
  dismiss(id)
}
</script>

<template>
  <div
    class="ayu-toast-viewport"
    role="region"
    aria-label="Notifications"
    aria-live="polite"
  >
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="ayu-toast ayu-anim-surface"
      :class="`ayu-toast--${toast.variant}`"
    >
      <div class="ayu-toast__body">
        <div class="ayu-text-label-lg ayu-strong">{{ toast.title }}</div>
        <div v-if="toast.description" class="ayu-text-body-sm ayu-muted">
          {{ toast.description }}
        </div>
      </div>
      <div class="ayu-toast__actions">
        <AyuButton
          v-if="toast.actionLabel"
          size="sm"
          variant="primary"
          @click="handleAction(toast.id, toast.onAction)"
        >
          {{ toast.actionLabel }}
        </AyuButton>
        <AyuIconButton
          size="sm"
          variant="ghost"
          aria-label="Dismiss notification"
          @click="dismiss(toast.id)"
        >
          <AyuIcon name="close" size="sm" />
        </AyuIconButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ayu-toast-viewport {
  position: fixed;
  bottom: var(--space-5);
  right: var(--space-5);
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: min(380px, calc(100vw - var(--space-6)));
  pointer-events: none;
}

.ayu-toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-panel);
  background-color: var(--surface-card-bg);
  backdrop-filter: var(--surface-backdrop-filter);
  border: var(--border-width-thin) solid var(--border-default);
  border-left-width: calc(3px * var(--ayu-scaling));
  box-shadow: var(--shadow-3);
}

.ayu-toast--info { border-left-color: var(--status-info); }
.ayu-toast--success { border-left-color: var(--status-success); }
.ayu-toast--warning { border-left-color: var(--status-warning); }
.ayu-toast--error { border-left-color: var(--status-error); }

.ayu-toast__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
  min-width: 0;
}

.ayu-toast__actions {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  flex-shrink: 0;
}
</style>
