<script setup lang="ts">
import AyuIcon from './Icon.vue'

export type AyuAlertTone = 'info' | 'success' | 'warning' | 'error'

withDefaults(
  defineProps<{
    tone?: AyuAlertTone
    title?: string
    dismissible?: boolean
  }>(),
  {
    tone: 'info',
    title: undefined,
    dismissible: false,
  }
)

const emit = defineEmits<{
  dismiss: []
}>()
</script>

<template>
  <div role="alert" class="ayu-alert" :class="`ayu-alert--${tone}`">
    <!-- Each tone has a built-in icon of the same name -->
    <AyuIcon :name="tone" size="md" />
    <div class="ayu-alert__body">
      <div v-if="title" class="ayu-text-label-lg">{{ title }}</div>
      <div class="ayu-text-body-md"><slot /></div>
    </div>
    <button
      v-if="dismissible"
      type="button"
      class="ayu-alert__dismiss ayu-icon-action"
      aria-label="Dismiss alert"
      @click="emit('dismiss')"
    >
      <AyuIcon name="close" size="sm" />
    </button>
  </div>
</template>

<style scoped>
.ayu-alert {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid;
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-alert--info {
  background-color: var(--status-info-soft);
  border-color: var(--status-info);
  color: var(--status-info-text);
}

.ayu-alert--success {
  background-color: var(--status-success-soft);
  border-color: var(--status-success);
  color: var(--status-success-text);
}

.ayu-alert--warning {
  background-color: var(--status-warning-soft);
  border-color: var(--status-warning);
  color: var(--status-warning-text);
}

.ayu-alert--error {
  background-color: var(--status-error-soft);
  border-color: var(--status-error);
  color: var(--status-error-text);
}

.ayu-alert__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-alert__dismiss {
  color: inherit;
}
</style>
