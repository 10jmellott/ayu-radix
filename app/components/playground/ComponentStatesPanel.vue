<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useToast } from '~/composables/useToast'
import type { DropdownMenuItem } from '~/components/ayu/DropdownMenu.vue'

const { motionSpeed } = useAyuTheme()
const { push } = useToast()

// Live slug validator
const slug = ref('ayu-radix')
const slugError = computed(() => {
  if (!slug.value.length) return 'Slug is required'
  if (/\s/.test(slug.value)) return 'Slugs cannot contain spaces'
  if (!/^[a-z0-9-]+$/.test(slug.value)) return 'Use lowercase letters, numbers, and hyphens only'
  return ''
})

// Sliders
const rangeBudget = ref<[number, number]>([25, 75])

// Selection controls (indeterminate parent checkbox + children)
const emailAlerts = ref(true)
const weeklyDigest = ref(false)
const securityEvents = ref(true)
const allNotifs = computed(() => emailAlerts.value && weeklyDigest.value && securityEvents.value)
const someNotifs = computed(
  () => (emailAlerts.value || weeklyDigest.value || securityEvents.value) && !allNotifs.value
)
function toggleAllNotifs(val: boolean) {
  emailAlerts.value = val
  weeklyDigest.value = val
  securityEvents.value = val
}

const deployTarget = ref('prod')

// Dropdown items (with submenu & shortcuts)
const dropdownItems: DropdownMenuItem[] = [
  { id: 'duplicate', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
  {
    id: 'export',
    label: 'Export tokens',
    icon: 'layers',
    children: [
      { id: 'export-css', label: 'CSS Variables (.css)' },
      { id: 'export-json', label: 'Design Tokens (.json)' },
    ],
  },
  { id: 'sep-1', separator: true },
  { id: 'delete', label: 'Delete', icon: 'trash', danger: true },
]

function onDropdownSelect(id: string) {
  push({
    title: `Menu action: ${id}`,
    description: 'Triggered from accessible AyuDropdownMenu.',
    variant: id === 'delete' ? 'error' : 'info',
  })
}

// Selectable table
const selectedEnvIds = ref<string[]>(['prod'])
const tableColumns = [
  { key: 'env', label: 'Environment' },
  { key: 'region', label: 'Region', mono: true },
  { key: 'version', label: 'Release', mono: true },
  { key: 'status', label: 'Status' },
]
const tableRows = [
  { id: 'prod', env: 'Production', region: 'us-east-1', version: 'v2.4.0', status: 'Healthy', tone: 'success' as const },
  { id: 'stage', env: 'Staging', region: 'eu-west-1', version: 'v2.5.0-rc1', status: 'Deploying', tone: 'info' as const },
  { id: 'dev', env: 'Development', region: 'ap-northeast-1', version: 'main-8f2a', status: 'Paused', tone: 'warning' as const },
]
</script>

<template>
  <div class="states-grid">
    <!-- Buttons & Badges -->
    <AyuCard variant="elevated">
      <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Buttons &amp; Badges</AyuText>
      <div class="wrap-row">
        <AyuButton variant="primary">Primary</AyuButton>
        <AyuButton variant="secondary">Secondary</AyuButton>
        <AyuButton variant="soft">Soft</AyuButton>
        <AyuButton variant="ghost">Ghost</AyuButton>
        <AyuButton variant="destructive">Delete</AyuButton>
        <AyuButton variant="primary" disabled>Disabled</AyuButton>
        <AyuButton variant="secondary" loading>Saving</AyuButton>
        <AyuButton variant="secondary" icon-only aria-label="Settings">
          <AyuIcon name="tune" size="md" />
        </AyuButton>
      </div>
      <AyuSeparator />
      <div class="wrap-row">
        <AyuBadge tone="primary" pill>3</AyuBadge>
        <AyuBadge tone="success">Active</AyuBadge>
        <AyuBadge tone="info" variant="surface" mono>v2.4.0</AyuBadge>
        <AyuBadge tone="warning" variant="soft">Pending</AyuBadge>
        <AyuBadge tone="success" variant="outline" dot>Live status</AyuBadge>
        <AyuKbd>⌘K</AyuKbd>
      </div>
    </AyuCard>

    <!-- Inputs & Sliders -->
    <AyuCard variant="elevated">
      <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Inputs &amp; Sliders</AyuText>
      <AyuInput
        v-model="slug"
        label="Workspace slug (hover or type a space)"
        mono
        :error="slugError"
        helper-text="Valid lowercase slug"
      />
      <AyuSeparator />
      <AyuSlider
        v-model="motionSpeed"
        label="Animation speed (surface)"
        variant="surface"
        :min="25"
        :max="200"
        :step="5"
        unit="%"
        show-ticks
      />
      <AyuSlider
        v-model="rangeBudget"
        label="Dual-thumb budget range (soft)"
        :min="0"
        :max="100"
        :step="5"
        unit="%"
      />
    </AyuCard>

    <!-- Selection Controls -->
    <AyuCard variant="elevated">
      <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Selection Controls</AyuText>
      <div class="two-col">
        <div class="stack-sm">
          <AyuCheckbox
            :model-value="allNotifs"
            :indeterminate="someNotifs"
            label="All notifications (tri-state)"
            @update:model-value="toggleAllNotifs"
          />
          <div class="indent-col">
            <AyuCheckbox v-model="emailAlerts" label="Email alerts" />
            <AyuCheckbox v-model="weeklyDigest" label="Weekly digest" />
            <AyuCheckbox v-model="securityEvents" label="Security events" />
          </div>
        </div>

        <AyuRadioGroup
          v-model="deployTarget"
          legend="Deploy target"
          :options="[
            { value: 'prod', label: 'Production', description: 'Zero-downtime rollout' },
            { value: 'staging', label: 'Staging', description: 'Preview environment' },
            { value: 'canary', label: 'Canary (10%)', description: 'Gradual traffic split' },
          ]"
        />
      </div>
    </AyuCard>

    <!-- Dropdown Menu, Tooltip & Loading -->
    <AyuCard variant="elevated">
      <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Dropdown, Tooltip &amp; Loading</AyuText>
      <div class="wrap-row">
        <AyuDropdownMenu
          label="Actions"
          :items="dropdownItems"
          @select="onDropdownSelect"
        />

        <AyuTooltip content="Synced with Ayu semantic tokens">
          <AyuButton variant="secondary">Hover or focus for tooltip</AyuButton>
        </AyuTooltip>
      </div>
      <AyuSeparator />
      <div class="skeleton-demo">
        <AyuSpinner size="md" label="Syncing" />
        <div class="skeleton-lines">
          <AyuSkeleton width="65%" height="12px" />
          <AyuSkeleton width="42%" height="10px" />
        </div>
      </div>
    </AyuCard>

    <!-- Selectable Data Table -->
    <AyuCard variant="elevated" class="span-full">
      <header class="table-head">
        <div class="table-head__titles">
          <AyuText as="h2" variant="title-lg" tone="strong" class="no-m">Selectable Data Table</AyuText>
          <AyuText as="p" variant="body-sm" tone="muted" class="no-m">
            Click anywhere in a row or checkbox to toggle selection.
          </AyuText>
        </div>
        <AyuBadge tone="neutral" mono>{{ selectedEnvIds.length }} / {{ tableRows.length }} selected</AyuBadge>
      </header>
      <AyuTable
        v-model:selected-ids="selectedEnvIds"
        selectable
        :columns="tableColumns"
        :rows="tableRows"
      >
        <template #cell-env="{ value }">
          <AyuText variant="label-lg" tone="strong">{{ value }}</AyuText>
        </template>
        <template #cell-status="{ row }">
          <AyuBadge :tone="row.tone as 'success' | 'info' | 'warning'" variant="soft">
            {{ row.status }}
          </AyuBadge>
        </template>
      </AyuTable>
    </AyuCard>
  </div>
</template>

<style scoped>
.states-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
}

@media (min-width: 768px) {
  .states-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .span-full {
    grid-column: 1 / -1;
  }
}

.no-m {
  margin: 0;
}

.wrap-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.two-col {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-4);
}

.stack-sm {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.indent-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-5);
}

.skeleton-demo {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.skeleton-lines {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  flex: 1;
}

.table-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.table-head__titles {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
</style>
