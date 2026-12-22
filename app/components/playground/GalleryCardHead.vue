<script lang="ts">
/** One toggleable setting of a gallery demo, keyed to a field of its settings object. */
export type GalleryVariation<T extends Record<string, string>> = {
  [K in keyof T & string]: {
    key: K
    label: string
    options: { value: T[K]; label: string }[]
  }
}[keyof T & string]
</script>

<script setup lang="ts" generic="T extends Record<string, string>">
const props = defineProps<{
  title: string
  modelValue?: T
  variations?: GalleryVariation<T>[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: T]
}>()

function select(key: string, value: string | string[]) {
  emit('update:modelValue', { ...props.modelValue, [key]: value } as T)
}
</script>

<template>
  <header class="gal-card-head">
    <AyuText as="h2" variant="title-md" tone="strong" class="gal-card-head__title">{{ title }}</AyuText>

    <div class="gal-card-head__controls">
      <template v-if="modelValue && variations?.length">
        <!-- A lone variation toggles inline; several share a popover so the header stays one row -->
        <AyuToggleGroup
          v-if="variations.length === 1"
          :model-value="modelValue[variations[0]!.key]!"
          :options="variations[0]!.options"
          size="sm"
          :aria-label="`${title} ${variations[0]!.label.toLowerCase()}`"
          @update:model-value="select(variations[0]!.key, $event)"
        />
        <AyuPopover
          v-else
          label="Variations"
          icon="tune"
          :title="`${title} variations`"
          align="right"
          class="gal-card-head__popover"
        >
          <div v-for="variation in variations" :key="variation.key" class="gal-card-head__field">
            <AyuText variant="label-sm" tone="muted">{{ variation.label }}</AyuText>
            <AyuToggleGroup
              :model-value="modelValue[variation.key]!"
              :options="variation.options"
              size="sm"
              :aria-label="`${title} ${variation.label.toLowerCase()}`"
              @update:model-value="select(variation.key, $event)"
            />
          </div>
        </AyuPopover>
      </template>
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.gal-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  /* Same height with or without a control, so titles line up across a row of cards */
  min-height: var(--control-height-md);
}

.gal-card-head__title {
  margin: 0;
}

.gal-card-head__field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

/* Stay on the right edge when wrapped, so the right-aligned panel can't open off-screen */
.gal-card-head__controls {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-inline-start: auto;
}

.gal-card-head__popover :deep(.ayu-popover__panel) {
  width: max-content;
  max-width: min(320px, 80vw);
}
</style>
