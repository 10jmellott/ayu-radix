<script setup lang="ts">
export type AyuTextVariant =
  | 'display-lg'
  | 'headline-lg'
  | 'headline-md'
  | 'headline-sm'
  | 'title-lg'
  | 'title-md'
  | 'body-lg'
  | 'body-md'
  | 'body-sm'
  | 'label-lg'
  | 'label-md'
  | 'label-sm'
  | 'code-md'
  | 'code-sm'

withDefaults(
  defineProps<{
    as?: string
    variant?: AyuTextVariant
    tone?: 'default' | 'strong' | 'muted' | 'accent' | 'error' | 'success'
    tabular?: boolean
  }>(),
  {
    as: 'span',
    variant: 'body-md',
    tone: 'default',
    tabular: false,
  }
)
</script>

<template>
  <component
    :is="as"
    :class="[
      `ayu-text-${variant}`,
      `ayu-tone-${tone}`,
      { 'tabular-nums': tabular },
    ]"
  >
    <slot />
  </component>
</template>

<style scoped>
.ayu-tone-default { color: inherit; }
.ayu-tone-strong { color: var(--text-strong); }
.ayu-tone-muted { color: var(--text-muted); }
.ayu-tone-accent { color: var(--accent-text); }
.ayu-tone-error { color: var(--text-error-emphasis); }
.ayu-tone-success { color: var(--status-success-text); }
</style>
