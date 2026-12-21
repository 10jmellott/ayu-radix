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
  <div role="alert" class="ayu-alert" :class="`ayu-tone-${tone}`">
    <div class="ayu-alert__content">
      <AyuIcon :name="tone" size="md" class="ayu-alert__icon" />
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
  border: var(--border-width-thin) solid var(--tone);
  background-color: var(--tone-soft);
  color: var(--text-strong);
  transition:
    background-color var(--duration-theme-switch) var(--ease-out-expo),
    border-color var(--duration-theme-switch) var(--ease-out-expo);
}

.ayu-alert__content {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.ayu-alert__icon {
  color: var(--text-strong);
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
  color: var(--text-strong);
  cursor: pointer;
  transition: background-color var(--duration-hover) var(--ease-out-expo);
}

.ayu-alert__dismiss:hover {
  background-color: var(--bg-hover);
}
</style>
