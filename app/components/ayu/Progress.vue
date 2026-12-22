<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value?: number
    max?: number
    indeterminate?: boolean
    tone?: 'primary' | 'secondary' | 'success' | 'warning' | 'error'
    label?: string
    showValue?: boolean
  }>(),
  {
    value: 0,
    max: 100,
    indeterminate: false,
    tone: 'primary',
    label: undefined,
    showValue: false,
  }
)

const percent = computed(() => {
  if (props.max <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((props.value / props.max) * 100)))
})
</script>

<template>
  <div class="ayu-progress-wrap">
    <div v-if="label || showValue" class="ayu-progress-header">
      <span v-if="label" class="ayu-text-label-md ayu-strong">{{ label }}</span>
      <span v-if="showValue && !indeterminate" class="ayu-text-code-sm ayu-muted tabular-nums">{{ percent }}%</span>
    </div>
    <div
      role="progressbar"
      class="ayu-progress"
      :class="`ayu-progress--${tone}`"
      :aria-label="label || 'Progress'"
      :aria-valuemin="0"
      :aria-valuemax="max"
      :aria-valuenow="indeterminate ? undefined : value"
    >
      <div
        class="ayu-progress__bar"
        :class="{ 'ayu-progress__bar--indeterminate': indeterminate }"
        :style="indeterminate ? undefined : { width: `${percent}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.ayu-progress-wrap {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  width: 100%;
}

.ayu-progress-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.ayu-progress {
  width: 100%;
  height: var(--space-2);
  border-radius: var(--radius-pill);
  background-color: var(--progress-tone-soft);
  background-color: color-mix(in srgb, var(--progress-tone) 12%, transparent);
  overflow: hidden;
}

/* Each tone colors both the bar and its soft track */
.ayu-progress--primary {
  --progress-tone: var(--accent-primary);
  --progress-tone-soft: var(--accent-primary-soft);
}

.ayu-progress--secondary {
  --progress-tone: var(--accent-secondary);
  --progress-tone-soft: var(--accent-secondary-soft);
}

.ayu-progress--success {
  --progress-tone: var(--status-success);
  --progress-tone-soft: var(--status-success-soft);
}

.ayu-progress--warning {
  --progress-tone: var(--status-warning);
  --progress-tone-soft: var(--status-warning-soft);
}

.ayu-progress--error {
  --progress-tone: var(--status-error);
  --progress-tone-soft: var(--status-error-soft);
}

.ayu-progress__bar {
  height: 100%;
  border-radius: var(--radius-pill);
  background-color: var(--progress-tone);
  transition: width var(--duration-surface-enter) var(--ease-out-expo);
}

.ayu-progress__bar--indeterminate {
  width: 38%;
  animation: ayu-progress-indeterminate 1.4s cubic-bezier(0.65, 0, 0.35, 1) infinite;
  will-change: transform;
}
</style>
