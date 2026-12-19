<script setup lang="ts">
import { computed } from 'vue'
import AyuCheckbox from './Checkbox.vue'

export interface TableColumn {
  key: string
  label: string
  mono?: boolean
}

export interface TableRow {
  id: string
  [key: string]: unknown
}

const props = withDefaults(
  defineProps<{
    columns: TableColumn[]
    rows: TableRow[]
    selectable?: boolean
    selectedIds?: string[]
    compact?: boolean
    variant?: 'surface' | 'ghost'
    striped?: boolean
    interactive?: boolean
  }>(),
  {
    selectable: false,
    selectedIds: () => [],
    compact: false,
    variant: 'surface',
    striped: false,
    interactive: false,
  }
)

const emit = defineEmits<{
  'update:selectedIds': [ids: string[]]
  rowClick: [row: TableRow]
}>()

const allSelected = computed(
  () => props.rows.length > 0 && props.rows.every((r) => props.selectedIds.includes(r.id))
)

const someSelected = computed(
  () => props.selectedIds.length > 0 && !allSelected.value
)

function toggleAll(checked: boolean) {
  emit('update:selectedIds', checked ? props.rows.map((r) => r.id) : [])
}

function toggleRow(id: string) {
  const exists = props.selectedIds.includes(id)
  const next = exists
    ? props.selectedIds.filter((item) => item !== id)
    : [...props.selectedIds, id]
  emit('update:selectedIds', next)
}

function handleRowClick(row: TableRow) {
  if (props.selectable) {
    toggleRow(row.id)
  }
  emit('rowClick', row)
}
</script>

<template>
  <div class="ayu-table-wrap" :class="`ayu-table-wrap--${variant}`">
    <table
      class="ayu-table"
      :class="[
        `ayu-table--${variant}`,
        {
          'ayu-table--compact': compact,
          'ayu-table--striped': striped,
          'ayu-table--interactive': selectable || interactive,
        },
      ]"
    >
      <thead class="ayu-table__head">
        <tr>
          <th v-if="selectable" scope="col" class="ayu-table__check-col">
            <AyuCheckbox
              :model-value="allSelected"
              :indeterminate="someSelected"
              aria-label="Select all rows"
              @update:model-value="toggleAll"
            />
          </th>
          <th
            v-for="col in columns"
            :key="col.key"
            scope="col"
            class="ayu-table__th ayu-text-label-md"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody class="ayu-table__body">
        <tr
          v-for="row in rows"
          :key="row.id"
          class="ayu-table__row"
          :aria-selected="selectable ? (selectedIds.includes(row.id) ? 'true' : 'false') : undefined"
          @click="handleRowClick(row)"
        >
          <td v-if="selectable" class="ayu-table__check-col" @click.stop>
            <AyuCheckbox
              :model-value="selectedIds.includes(row.id)"
              :aria-label="`Select row ${row.id}`"
              @update:model-value="toggleRow(row.id)"
            />
          </td>
          <td
            v-for="col in columns"
            :key="col.key"
            class="ayu-table__td"
            :class="col.mono ? 'ayu-text-code-sm' : 'ayu-text-body-md'"
          >
            <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
              {{ row[col.key] }}
            </slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.ayu-table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: var(--radius-panel);
  border: var(--border-width-thin) solid var(--border-default);
}

.ayu-table-wrap--ghost {
  border-color: transparent;
  border-radius: var(--radius-0);
  background-color: transparent;
}

.ayu-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.ayu-table__head {
  background-color: var(--surface-panel-bg);
  border-bottom: var(--border-width-thin) solid var(--border-default);
}

.ayu-table--ghost .ayu-table__head {
  background-color: transparent;
}

.ayu-table__th {
  box-sizing: border-box;
  padding: var(--space-3) var(--space-4);
  color: var(--text-strong);
  white-space: nowrap;
  vertical-align: middle;
}

.ayu-table__td {
  box-sizing: border-box;
  padding: var(--space-3) var(--space-4);
  color: var(--text-primary);
  vertical-align: middle;
}

.ayu-table--compact .ayu-table__th,
.ayu-table--compact .ayu-table__td {
  padding: var(--space-2) var(--space-3);
}

.ayu-table__check-col {
  box-sizing: border-box;
  width: 44px;
  padding: var(--space-2) var(--space-3);
  vertical-align: middle;
  line-height: 0;
}

.ayu-table__row {
  box-sizing: border-box;
  border-top: var(--border-width-thin) solid var(--border-subtle);
  cursor: default;
  transition: background-color var(--duration-hover) var(--ease-out-expo);
}

.ayu-table--interactive .ayu-table__row {
  cursor: pointer;
}

.ayu-table__row:first-child {
  border-top: none;
}

.ayu-table--striped .ayu-table__row:nth-child(even):not([aria-selected='true']) {
  background-color: var(--surface-panel-bg);
}

.ayu-table--interactive .ayu-table__row:hover:not([aria-selected='true']) {
  background-color: var(--bg-hover);
}

.ayu-table__row[aria-selected='true'] {
  background-color: var(--row-selected);
}
</style>
