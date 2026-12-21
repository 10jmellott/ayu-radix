/**
 * Roving arrow-key focus for composite widgets (tabs, radio groups, toolbars, menubars).
 * Moves focus from the event target to the next/previous enabled `selector` match inside
 * `root` (an element, or a selector resolved with `closest()` from the event target),
 * wrapping and skipping disabled items. `axis` limits arrows to one direction;
 * `homeEnd` adds Home/End. Returns the newly focused index, or -1 if the key wasn't handled.
 * Keys already handled by a nested composite (defaultPrevented) are ignored, so e.g. a
 * toggle group inside a toolbar moves focus exactly once.
 */
export function rovingFocus(
  event: KeyboardEvent,
  root: Element | string | null | undefined,
  selector: string,
  axis?: 'x' | 'y',
  homeEnd = false
): number {
  const scope = typeof root === 'string' ? (event.target as Element).closest(root) : root
  if (event.defaultPrevented) return -1
  const items = scope ? Array.from(scope.querySelectorAll<HTMLElement>(selector)) : []
  const total = items.length
  const from = items.indexOf(event.target as HTMLElement)
  const { key } = event
  const step =
    (axis !== 'y' && key === 'ArrowRight') || (axis !== 'x' && key === 'ArrowDown') ? 1
      : (axis !== 'y' && key === 'ArrowLeft') || (axis !== 'x' && key === 'ArrowUp') ? -1
        : 0
  let next = homeEnd && key === 'Home' ? 0 : homeEnd && key === 'End' ? total - 1 : -1
  if (from < 0 || (!step && next < 0)) return -1
  if (step) {
    next = from
    for (let guard = 0; guard < total; guard++) {
      next = (next + step + total) % total
      if (!(items[next] as HTMLButtonElement).disabled) break
    }
  }
  event.preventDefault()
  items[next]?.focus()
  return next
}
