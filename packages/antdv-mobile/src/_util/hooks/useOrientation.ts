import type { ComputedRef } from 'vue'
import { computed } from 'vue'

export type Orientation = 'horizontal' | 'vertical'

const isValidOrientation = (value: unknown): value is Orientation => value === 'horizontal' || value === 'vertical'

/**
 * Direction of a component that takes `orientation`, the `vertical` shortcut and (sometimes) a
 * deprecated prop such as `direction` / `type`. Same precedence as antdv-next's `useOrientation`:
 *
 * 1. a valid `orientation`;
 * 2. a boolean `vertical` (declare `vertical: undefined` in `withDefaults`, otherwise Vue casts an
 *    absent prop to `false` and the legacy prop is never read);
 * 3. a valid legacy value;
 * 4. `horizontal`.
 *
 * ```ts
 * const [orientation, isVertical] = useOrientation(() => props.orientation, () => props.vertical, () => props.direction)
 * ```
 */
export function useOrientation(
  orientation?: () => Orientation | undefined,
  vertical?: () => boolean | undefined,
  legacy?: () => Orientation | undefined,
): [ComputedRef<Orientation>, ComputedRef<boolean>] {
  const merged = computed<Orientation>(() => {
    const value = orientation?.()
    if (isValidOrientation(value))
      return value
    const isVertical = vertical?.()
    if (typeof isVertical === 'boolean')
      return isVertical ? 'vertical' : 'horizontal'
    const legacyValue = legacy?.()
    return isValidOrientation(legacyValue) ? legacyValue : 'horizontal'
  })
  return [merged, computed(() => merged.value === 'vertical')]
}
