<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import AyuBadge, { type AyuBadgeTone } from './Badge.vue'
import AyuIcon from './Icon.vue'
import { sizeAliasClasses, type AyuSizeAlias } from '~/composables/sizeAliases'

export interface DataListItem {
  label: string
  value: string
  mono?: boolean
  badgeTone?: AyuBadgeTone
  href?: string
  copyable?: boolean
}

export type AyuDataListOrientation = 'horizontal' | 'vertical'
export type AyuDataListSize = AyuSizeAlias

const props = withDefaults(
  defineProps<{
    items: DataListItem[]
    orientation?: AyuDataListOrientation
    size?: AyuDataListSize
  }>(),
  {
    orientation: 'horizontal',
    size: '2',
  }
)

const emit = defineEmits<{
  copy: [value: string]
}>()

const sizeClasses = computed(() => sizeAliasClasses('ayu-datalist', props.size))

// Outcome of the last copy, shown on its button for a moment
const copyResult = ref<{ label: string; state: 'copied' | 'failed' } | null>(null)
let resetTimer: ReturnType<typeof setTimeout> | null = null

function isExternalHref(href: string) {
  return href.startsWith('http://') || href.startsWith('https://')
}

function copyState(item: DataListItem) {
  return copyResult.value?.label === item.label ? copyResult.value.state : 'idle'
}

const COPY_ICONS = { idle: 'copy', copied: 'check', failed: 'error' }

function copyLabel(item: DataListItem) {
  const prefix = { idle: 'Copy', copied: 'Copied', failed: "Couldn't copy" }[copyState(item)]
  return `${prefix} ${item.label}`
}

async function copyValue(item: DataListItem) {
  let state: 'copied' | 'failed' = 'copied'
  try {
    // Throws when permission is denied, and when there's no clipboard at all (plain http)
    await navigator.clipboard.writeText(item.value)
  } catch {
    state = 'failed'
  }

  copyResult.value = { label: item.label, state }
  if (resetTimer) clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copyResult.value = null
  }, 1500)

  if (state === 'copied') emit('copy', item.value)
}

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
})
</script>

<template>
  <dl
    class="ayu-datalist"
    :class="[`ayu-datalist--${orientation}`, sizeClasses]"
  >
    <div v-for="item in items" :key="item.label" class="ayu-datalist__row">
      <dt class="ayu-datalist__label ayu-muted">
        {{ item.label }}
      </dt>
      <dd class="ayu-datalist__value">
        <AyuBadge
          v-if="item.badgeTone"
          :tone="item.badgeTone"
          variant="soft"
          :mono="item.mono"
        >
          {{ item.value }}
        </AyuBadge>

        <a
          v-else-if="item.href"
          :href="item.href"
          :target="isExternalHref(item.href) ? '_blank' : undefined"
          :rel="isExternalHref(item.href) ? 'noopener noreferrer' : undefined"
          class="ayu-datalist__link"
          :class="{ 'ayu-datalist__mono': item.mono }"
        >
          {{ item.value }}
        </a>

        <span
          v-else
          class="ayu-datalist__text ayu-strong"
          :class="{ 'ayu-datalist__mono': item.mono }"
        >
          {{ item.value }}
        </span>

        <button
          v-if="item.copyable"
          type="button"
          class="ayu-datalist__copy"
          :class="`ayu-datalist__copy--${copyState(item)}`"
          :aria-label="copyLabel(item)"
          :title="copyLabel(item)"
          @click="copyValue(item)"
        >
          <AyuIcon :name="COPY_ICONS[copyState(item)]" size="sm" />
        </button>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.ayu-datalist {
  margin: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  font-family: var(--font-body);
}

.ayu-datalist--size-1 {
  --datalist-column-gap: var(--space-3);
  --datalist-mono-size: var(--text-code-sm);
  --datalist-mono-lh: var(--text-code-sm-lh);
  gap: var(--space-2);
  font-size: var(--text-body-sm);
  line-height: var(--text-body-sm-lh);
}

.ayu-datalist--size-2 {
  --datalist-column-gap: var(--space-4);
  --datalist-mono-size: var(--text-code-md);
  --datalist-mono-lh: var(--text-code-md-lh);
  gap: var(--space-3);
  font-size: var(--text-body-md);
  line-height: var(--text-body-md-lh);
}

.ayu-datalist--size-3 {
  --datalist-column-gap: var(--space-5);
  --datalist-mono-size: var(--text-body-md);
  --datalist-mono-lh: var(--text-body-lg-lh);
  gap: var(--space-4);
  font-size: var(--text-body-lg);
  line-height: var(--text-body-lg-lh);
}

.ayu-datalist__row {
  display: grid;
  grid-template-columns: minmax(96px, 38%) 1fr;
  align-items: center;
  column-gap: var(--datalist-column-gap);
}

.ayu-datalist--vertical .ayu-datalist__row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  row-gap: var(--space-1);
}

.ayu-datalist--vertical.ayu-datalist--size-1 .ayu-datalist__row {
  row-gap: var(--space-0-5);
}

.ayu-datalist__label {
  margin: 0;
  font-family: var(--font-label);
  font-weight: var(--font-weight-medium);
  min-width: 0;
}

.ayu-datalist__value {
  margin: 0;
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  min-width: 0;
  word-break: break-word;
}

.ayu-datalist__text {
  font-weight: var(--font-weight-regular);
}

.ayu-datalist__mono {
  font-family: var(--font-code);
  font-size: var(--datalist-mono-size);
  line-height: var(--datalist-mono-lh);
  font-weight: var(--font-weight-regular);
}

.ayu-datalist__link {
  color: var(--accent-secondary);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  transition: color var(--duration-hover) var(--ease-out-expo);
}

@media (hover: hover) {
  .ayu-datalist__link:hover {
    color: var(--accent-secondary-hover);
    text-decoration: underline;
  }
}

.ayu-datalist__copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(24px * var(--ayu-scaling));
  height: calc(24px * var(--ayu-scaling));
  padding: 0;
  border: var(--border-width-thin) solid transparent;
  border-radius: var(--radius-control);
  background-color: transparent;
  color: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color var(--duration-hover) var(--ease-out-expo),
    border-color var(--duration-hover) var(--ease-out-expo),
    color var(--duration-hover) var(--ease-out-expo);
}

@media (hover: hover) {
  .ayu-datalist__copy:hover {
    background-color: var(--bg-hover);
    border-color: var(--border-default);
    color: var(--text-strong);
  }
}

.ayu-datalist__copy--copied {
  background-color: var(--status-success-soft);
  border-color: var(--status-success);
  color: var(--status-success-text);
}

.ayu-datalist__copy--failed {
  background-color: var(--status-error-soft);
  border-color: var(--status-error);
  color: var(--status-error-text);
}
</style>
