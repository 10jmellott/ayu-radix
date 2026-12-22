const FOCUSABLE =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, [contenteditable="true"], [tabindex]'

function isNamedRadio(el: HTMLElement): el is HTMLInputElement {
  return el instanceof HTMLInputElement && el.type === 'radio' && el.name !== ''
}

/** Tab visits a native radio group once: at its checked radio, else the focused or first one. */
function isGroupStop(radio: HTMLInputElement, stops: HTMLElement[]) {
  const group = stops.filter(isNamedRadio).filter((el) => el.name === radio.name && el.form === radio.form)
  const stop = group.find((el) => el.checked) ?? group.find((el) => el === document.activeElement) ?? group[0]
  return radio === stop
}

const tabRank = (el: HTMLElement) => el.tabIndex || Number.MAX_SAFE_INTEGER

/** Elements inside `root` that Tab stops at, in Tab order: positive `tabindex` values first, then document order. */
export function tabbableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE))
    .filter(
      (el) =>
        el.tabIndex >= 0
        && !el.matches(':disabled')
        && !el.closest('[inert]')
        && (el.checkVisibility?.({ visibilityProperty: true }) ?? true)
    )
    .filter((el, _index, stops) => !isNamedRadio(el) || isGroupStop(el, stops))
    .sort((a, b) => tabRank(a) - tabRank(b))
}
