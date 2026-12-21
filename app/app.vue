<script setup lang="ts">
import { computed } from 'vue'
import { useAyuTheme } from '~/composables/useAyuTheme'

const { appearance, accentColor, radius, scaling, panelBackground } = useAyuTheme()

useHead({
  title: computed(() => `Ayu Radix (${appearance.value}) — Design System Template`),
})
</script>

<template>
  <AyuTheme
    :appearance="appearance"
    :accent-color="accentColor"
    :radius="radius"
    :scaling="scaling"
    :panel-background="panelBackground"
  >
    <NuxtPage />
    <AyuToastViewport />
  </AyuTheme>
</template>
