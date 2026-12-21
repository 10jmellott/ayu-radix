import { useRuntimeConfig } from '#imports'

/**
 * Resolves a public asset path against the active Nuxt `app.baseURL`
 * (e.g. `/ayu-radix/` on GitHub Pages, `/` when served from a domain root).
 */
export function useAssetUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  try {
    const base = useRuntimeConfig().app.baseURL || '/'
    const cleanBase = base.endsWith('/') ? base : `${base}/`
    return `${cleanBase}${cleanPath}`
  } catch {
    return `/${cleanPath}`
  }
}
