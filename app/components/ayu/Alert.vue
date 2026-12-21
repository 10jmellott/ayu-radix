<script setup lang="ts">
import { computed } from 'vue'
import AyuIcon from './Icon.vue'

export type AyuAlertTone = 'info' | 'success' | 'warning' | 'error'

const props = withDefaults(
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

const iconName = computed(() => {
  switch (props.tone) {
    case 'success': return 'success'
    case 'warning': return 'warning'
    case 'error': return 'error'
    default: return 'info'
  }
})
</script>

<template>
  <div role="alert" class="ayu-alert" :class="`ayu-alert--${tone}`">
    <div class="ayu-alert__content">
      <AyuIcon :name="iconName" size="md" class="ayu-alert__icon" />
      <div class="ayu-alert__body">
        <div v-if="title" class="ayu-text-label-lg ayu-strong">{{ title }}</div>
        <div class="ayu-text-body-md"><slot /></div>
      </div>
    </div>
    <button
      v-if="dismissible"
      type="button"
      class="ayu-alert__dismiss"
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
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
  color: var(--text-strong);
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

/* Text on the soft tint follows the tone, not the fixed strong foreground */
.ayu-alert__body .ayu-strong {
  color: inherit;
}

.ayu-alert__content {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.ayu-alert__icon {
  color: currentColor;
}

.ayu-alert__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-0-5);
}

.ayu-alert__dismiss {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
  border: none;
  border-radius: var(--radius-control);
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo);
}

.ayu-alert__dismiss:hover {
  background-color: var(--bg-hover);
}
</style>
