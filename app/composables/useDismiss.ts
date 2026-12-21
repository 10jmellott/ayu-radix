import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Shared light-dismiss for popups (menus, popovers, listboxes): calls `close` on any
 * document click outside the returned root element and, unless `escape` is false,
 * on Escape. Bind the returned ref to the component's root element.
 */
export function useDismiss(close: () => void, escape = true) {
  const root = ref<HTMLElement | null>(null)
  const onClick = (event: MouseEvent) => {
    if (root.value && !root.value.contains(event.target as Node)) close()
  }
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
  }
  onMounted(() => {
    document.addEventListener('click', onClick)
    if (escape) document.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', onClick)
    document.removeEventListener('keydown', onKeydown)
  })
  return root
}
