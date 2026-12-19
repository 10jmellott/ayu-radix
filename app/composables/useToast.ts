import { ref } from 'vue'

export type ToastVariant = 'info' | 'success' | 'warning' | 'error'

export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
  actionLabel?: string
  onAction?: () => void
  durationMs: number
}

const toasts = ref<ToastItem[]>([])
let seq = 0

export function useToast() {
  function dismiss(id: string) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function push(options: Omit<ToastItem, 'id' | 'durationMs' | 'variant'> & {
    variant?: ToastVariant
    durationMs?: number
  }): string {
    const id = `ayu-toast-${++seq}`
    const item: ToastItem = {
      id,
      title: options.title,
      description: options.description,
      variant: options.variant ?? 'info',
      actionLabel: options.actionLabel,
      onAction: options.onAction,
      durationMs: options.durationMs ?? 5000,
    }
    toasts.value = [...toasts.value, item]

    if (item.durationMs > 0) {
      setTimeout(() => dismiss(id), item.durationMs)
    }
    return id
  }

  function clear() {
    toasts.value = []
  }

  return {
    toasts,
    push,
    dismiss,
    clear,
  }
}
