import { computed, effectScope, ref, watch } from 'vue'
import { DEFAULT_THEME_CONFIG, type AyuThemeConfig } from '~/design-system/tokens'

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

  // One watcher for the shared state, in a detached scope so it outlives the component
  // that happened to call useAyuTheme() first
  effectScope(true).run(() => {
    watch(
      state,
      (next) => {
        applyToDom(next)
        persistConfig(next)
      },
      { deep: true }
    )
  })
}

function themeField<K extends keyof AyuThemeConfig>(
  key: K,
  normalize: (value: AyuThemeConfig[K]) => AyuThemeConfig[K] = (value) => value
) {
  return computed({
    get: () => state.value[key],
    set: (value: AyuThemeConfig[K]) => {
      state.value = { ...state.value, [key]: normalize(value) }
    },
  })
}

function resetTheme() {
  state.value = { ...DEFAULT_THEME_CONFIG }
}

export function useAyuTheme() {
  hydrateFromStorage()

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

  return {
    config: state,
    appearance: themeField('appearance'),
    accentColor: themeField('accentColor'),
    radius: themeField('radius'),
    scaling: themeField('scaling'),
    panelBackground: themeField('panelBackground'),
    motionSpeed: themeField('motionSpeed', (value) => Math.min(200, Math.max(25, Math.round(value)))),
    themeCodeSnippet,
    resetTheme,
    applyToDom,
  }
}
