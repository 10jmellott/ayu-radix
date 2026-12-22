const SIZES = [
  ['1', 'sm'],
  ['2', 'md'],
  ['3', 'lg'],
] as const

/** A Radix size step or its named alias */
export type AyuSizeAlias = (typeof SIZES)[number][number]

/** Modifier classes for a size given either way: `block--size-1 block--sm`. */
export function sizeAliasClasses(block: string, size: AyuSizeAlias): string[] {
  const [step, name] = SIZES.find((pair) => (pair as readonly string[]).includes(size)) ?? SIZES[1]
  return [`${block}--size-${step}`, `${block}--${name}`]
}
