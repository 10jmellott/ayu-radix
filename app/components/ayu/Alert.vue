<script setup lang="ts">
import AyuIcon from './Icon.vue'
import '~/assets/css/primitives/intent.css'
import '~/assets/css/primitives/ghost-button.css'

export type AyuAlertTone = 'info' | 'success' | 'warning' | 'error'

withDefaults(
  defineProps<{
    tone?: AyuAlertTone
    title?: string
    dismissible?: boolean
  }>(),
  {
    tone: 'info',
    dismissible: false,
  }
)

const emit = defineEmits<{
  dismiss: []
}>()

</script>

<template>
  <div role="alert" class="ayu-alert" :class="`ayu-intent-${tone}`">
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
      class="ayu-alert__dismiss ayu-ghost-btn"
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
  color: var(--text-strong);
}
</style>
