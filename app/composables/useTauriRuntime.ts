import { ref } from 'vue'
import type { AyuAppearance } from '~/design-system/tokens'

export interface RuntimeInfo {
  isTauri: boolean
  platform: string
  arch: string
  runtime: string
  appVersion: string
}

function detectTauri(): boolean {
  if (typeof window === 'undefined') return false
  return '__TAURI_INTERNALS__' in window
}

function detectWebPlatform(): string {
  if (typeof navigator === 'undefined') return 'server'
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('win')) return 'windows'
  if (ua.includes('mac')) return 'macos'
  if (ua.includes('linux')) return 'linux'
  return 'web'
}

export function useTauriRuntime() {
  const isTauri = ref(detectTauri())
  const runtimeInfo = ref<RuntimeInfo>({
    isTauri: isTauri.value,
    platform: detectWebPlatform(),
    arch: 'browser',
    runtime: isTauri.value ? 'Tauri v2 Native' : 'Web SPA',
    appVersion: '1.0.0',
  })

  async function loadRuntimeInfo() {
    isTauri.value = detectTauri()
    if (!isTauri.value) return runtimeInfo.value

    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const info = await invoke<Omit<RuntimeInfo, 'isTauri'>>('get_system_info')
      runtimeInfo.value = {
        ...info,
        isTauri: true,
      }
    } catch {
      // Keep fallback info if IPC isn't available
    }
    return runtimeInfo.value
  }

  async function syncWindowTheme(mode: AyuAppearance) {
    if (typeof document !== 'undefined') {
      document.title = `Ayu Radix (${mode}) — Nuxt + Tauri Template`
    }
    if (!detectTauri()) return
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      await invoke('sync_window_theme', { mode })
    } catch {
      // Non-fatal in web preview
    }
  }

  return {
    isTauri,
    runtimeInfo,
    loadRuntimeInfo,
    syncWindowTheme,
  }
}
