import { ref, computed, watch } from 'vue'
import {
  DEFAULT_THEME_CONFIG,
  type AyuAccentColor,
  type AyuAppearance,
  type AyuPanelBackground,
  type AyuRadius,
  type AyuScaling,
  type AyuThemeConfig,
} from '~/design-system/tokens'

const STORAGE_KEY = 'ayu-radix-theme-config'

const state = ref<AyuThemeConfig>({ ...DEFAULT_THEME_CONFIG })
let initialized = false

function applyToDom(config: AyuThemeConfig) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.setAttribute('data-theme', config.appearance)
  root.setAttribute('data-accent', config.accentColor)
  root.setAttribute('data-radius', config.radius)
  root.setAttribute('data-scaling', config.scaling)
  root.setAttribute('data-panel-bg', config.panelBackground)
  root.style.setProperty('--ayu-motion-scale', String(config.motionSpeed / 100))
}

function persistConfig(config: AyuThemeConfig) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch {
    // Ignore storage quota or private mode failures
  }
}

function hydrateFromStorage() {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AyuThemeConfig>
      state.value = {
        ...DEFAULT_THEME_CONFIG,
        ...parsed,
      }
    }
  } catch {
    // Fallback to defaults
  }
  applyToDom(state.value)
}

export function useAyuTheme() {
  hydrateFromStorage()

  watch(
    state,
    (next) => {
      applyToDom(next)
      persistConfig(next)
    },
    { deep: true }
  )

  const appearance = computed({
    get: () => state.value.appearance,
    set: (val: AyuAppearance) => {
      state.value = { ...state.value, appearance: val }
    },
  })

  const accentColor = computed({
    get: () => state.value.accentColor,
    set: (val: AyuAccentColor) => {
      state.value = { ...state.value, accentColor: val }
    },
  })

  const radius = computed({
    get: () => state.value.radius,
    set: (val: AyuRadius) => {
      state.value = { ...state.value, radius: val }
    },
  })

  const scaling = computed({
    get: () => state.value.scaling,
    set: (val: AyuScaling) => {
      state.value = { ...state.value, scaling: val }
    },
  })

  const panelBackground = computed({
    get: () => state.value.panelBackground,
    set: (val: AyuPanelBackground) => {
      state.value = { ...state.value, panelBackground: val }
    },
  })

  const motionSpeed = computed({
    get: () => state.value.motionSpeed,
    set: (val: number) => {
      const clamped = Math.min(200, Math.max(25, Math.round(val)))
      state.value = { ...state.value, motionSpeed: clamped }
    },
  })

  const themeCodeSnippet = computed(() => {
    const c = state.value
    return `<AyuTheme
  appearance="${c.appearance}"
  accent-color="${c.accentColor}"
  radius="${c.radius}"
  scaling="${c.scaling}"
  panel-background="${c.panelBackground}"
/>`
  })

  function resetTheme() {
    state.value = { ...DEFAULT_THEME_CONFIG }
  }

  return {
    config: state,
    appearance,
    accentColor,
    radius,
    scaling,
    panelBackground,
    motionSpeed,
    themeCodeSnippet,
    resetTheme,
    applyToDom,
  }
}
