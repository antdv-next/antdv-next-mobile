import type { StepsItem, StepsStatus } from './interface'

export interface DisplayStep {
  item: StepsItem
  /** Index in `items`, `-1` for an ellipsis step */
  originIndex: number
  key: PropertyKey
  ellipsis: boolean
}

/** `maxCount` only applies from 3 (first, current, last) and when it actually hides something. */
export function canApplyMaxCount(total: number, maxCount?: number) {
  return maxCount !== undefined && maxCount >= 3 && total > maxCount
}

/**
 * Indexes that stay visible. First, last and current are always kept, the remaining slots are
 * filled by priority: left of current, right of current, after the first, before the last, then
 * the same at a larger distance. `null` marks a hidden range (rendered as an ellipsis step).
 */
function getCollapsedIndexes(total: number, currentIndex: number, maxCount: number): Array<number | null> {
  const safeCurrent = Math.min(Math.max(currentIndex, 0), total - 1)
  const indexes = new Set([0, safeCurrent, total - 1])

  for (let distance = 1; indexes.size < maxCount && distance < total; distance += 1) {
    const candidates = [safeCurrent - distance, safeCurrent + distance, distance, total - 1 - distance]
    for (const index of candidates) {
      if (indexes.size >= maxCount)
        break
      if (index >= 0 && index < total)
        indexes.add(index)
    }
  }

  return Array.from(indexes)
    .sort((a, b) => a - b)
    .flatMap((index, order, sorted) => (order > 0 && index - sorted[order - 1] > 1 ? [null, index] : [index]))
}

/**
 * Port of the antdv-next `useDisplaySteps` hook: turns `items` into the list that is rendered.
 * `currentIndex` is zero based (`current - initial`).
 */
export function getDisplaySteps(items: StepsItem[], currentIndex: number, maxCount?: number): DisplayStep[] {
  const toStep = (item: StepsItem, index: number): DisplayStep => ({
    item,
    originIndex: index,
    key: item.key ?? index,
    ellipsis: false,
  })

  if (!canApplyMaxCount(items.length, maxCount))
    return items.map(toStep)

  const collapsed = getCollapsedIndexes(items.length, currentIndex, maxCount!)

  return collapsed.map((index, order) => {
    if (index !== null)
      return toStep(items[index], index)

    const prev = collapsed[order - 1] as number
    const next = collapsed[order + 1] as number
    // the ellipsis reflects the hidden range, so the rail still shows finished / failed progress
    const hasError = items.slice(prev + 1, next).some(step => step.status === 'error')
    const status: StepsStatus = hasError ? 'error' : next - 1 < currentIndex ? 'finish' : 'wait'
    return {
      item: { status, disabled: true },
      originIndex: -1,
      key: `ellipsis-${String(items[prev].key ?? prev)}-${String(items[next].key ?? next)}`,
      ellipsis: true,
    }
  })
}
