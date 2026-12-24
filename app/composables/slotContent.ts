import { Comment, Fragment, Text, type Slot, type VNode } from 'vue'

function isRenderable(vnode: VNode): boolean {
  if (vnode.type === Comment) return false
  if (vnode.type === Text) return typeof vnode.children === 'string' && vnode.children.trim() !== ''
  if (vnode.type === Fragment) return Array.isArray(vnode.children) && (vnode.children as VNode[]).some(isRenderable)
  return true
}

/**
 * Whether a slot renders anything besides comments and whitespace. Call it from the
 * template: slots aren't reactive, so a `computed` would miss one that is added later.
 * Pass `props` for scoped slots that read or destructure their slot props.
 */
export function hasSlotContent(slot: Slot | undefined, props: Record<string, unknown> = {}): boolean {
  return Boolean(slot?.(props).some(isRenderable))
}
