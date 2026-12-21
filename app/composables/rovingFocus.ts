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
  const target = event.target as HTMLButtonElement
  const scope = typeof root === 'string' ? target.closest(root) : root
  const items = [...(scope?.querySelectorAll<HTMLButtonElement>(selector) ?? [])]
  const total = items.length
  const key = event.key
  let next = items.indexOf(target)
  const step =
    (axis !== 'y' && key === 'ArrowRight') || (axis !== 'x' && key === 'ArrowDown') ? 1
      : (axis !== 'y' && key === 'ArrowLeft') || (axis !== 'x' && key === 'ArrowUp') ? -1
        : 0
  if (event.defaultPrevented || next < 0) return -1
  if (step) {
    // advance at least once, then past disabled items (bounded to one lap)
    for (let lap = total; lap-- && ((next = (next + step + total) % total), items[next]!.disabled); );
  } else if (homeEnd && (key === 'Home' || key === 'End')) {
    next = key === 'Home' ? 0 : total - 1
  } else {
    return -1
  }
  event.preventDefault()
  items[next]!.focus()
  return next
}
