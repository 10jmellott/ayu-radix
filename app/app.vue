<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useAyuTheme } from '~/composables/useAyuTheme'
import { useTauriRuntime } from '~/composables/useTauriRuntime'

const { appearance, accentColor, radius, scaling, panelBackground } = useAyuTheme()
const { loadRuntimeInfo, syncWindowTheme } = useTauriRuntime()

onMounted(async () => {
  await loadRuntimeInfo()
  await syncWindowTheme(appearance.value)
})

watch(appearance, (next) => {
  syncWindowTheme(next)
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
