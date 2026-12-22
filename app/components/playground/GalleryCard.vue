<script setup lang="ts" generic="T extends Record<string, string>">
import { computed, ref } from 'vue'
import type { GalleryVariation } from './GalleryCardHead.vue'

const props = defineProps<{
  title: string
  /** Copyable source for the demo, matching the current settings. */
  code: string
  variations?: GalleryVariation<T>[]
}>()

const settings = defineModel<T>()
const showCode = ref(false)

const codeLines = computed(() => props.code.split('\n').length)
</script>

<template>
  <AyuCard variant="elevated" class="gal-card">
    <GalleryCardHead v-model="settings" :title="title" :variations="variations">
      <template #actions>
        <AyuIconButton
          :variant="showCode ? 'soft' : 'ghost'"
          size="sm"
          :aria-label="`${title} code`"
          :aria-pressed="showCode"
          :title="showCode ? 'Hide code' : 'Show code'"
          @click="showCode = !showCode"
        >
          <AyuIcon name="code" size="sm" />
        </AyuIconButton>
      </template>
    </GalleryCardHead>

    <!-- Both faces stay mounted, so the demo keeps its state and the flip can reverse midway -->
    <div
      class="gal-flip"
      :class="{ 'gal-flip--code': showCode }"
      :style="{ '--gal-code-lines': codeLines }"
    >
      <div class="gal-flip__face gal-flip__demo" :inert="showCode">
        <slot />
      </div>
      <div class="gal-flip__face gal-flip__code" :inert="!showCode">
        <GalleryCode :code="code" :label="`${title} source`" />
      </div>
    </div>
  </AyuCard>
</template>

<style scoped>
.gal-flip {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  transition: min-height calc(var(--duration-surface-exit) + var(--duration-surface-enter)) var(--ease-out-quint);
}

/* Make room for the code, up to 16 lines; longer code scrolls */
.gal-flip--code {
  min-height: calc(
    min(var(--gal-code-lines), 16) * var(--text-code-sm-lh) + 2 * var(--space-3) +
      var(--control-height-sm) + 2 * var(--space-1) + var(--space-2)
  );
}

/* Each face turns a quarter: the visible one swings to edge-on, then the other swings in from there.
   A face at rest has no transform, because one would trap fixed-position menus inside the card. */
.gal-flip__face {
  transition:
    transform var(--duration-surface-enter) var(--ease-out-quint) var(--duration-surface-exit),
    visibility 0s var(--duration-surface-exit);
}

.gal-flip__demo {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-4);
}

.gal-flip__code {
  position: absolute;
  inset: 0;
}

.gal-flip--code .gal-flip__demo,
.gal-flip:not(.gal-flip--code) .gal-flip__code {
  visibility: hidden;
  transition:
    transform var(--duration-surface-exit) var(--ease-in-exit),
    visibility 0s var(--duration-surface-exit);
}

.gal-flip--code .gal-flip__demo {
  transform: perspective(var(--gal-perspective, 1600px)) rotateY(90deg);
}

.gal-flip:not(.gal-flip--code) .gal-flip__code {
  transform: perspective(var(--gal-perspective, 1600px)) rotateY(-90deg);
}

@media (prefers-reduced-motion: reduce) {
  .gal-flip .gal-flip__face {
    transform: none;
    transition: none;
  }
}
</style>
