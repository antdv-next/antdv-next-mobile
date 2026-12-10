import type { Ref } from 'vue'
import { computed, shallowRef, watch } from 'vue'
import { inBrowser } from '../_util'

const AUTO_INTERVAL = 200
/** `[limit, step]`: below `limit` every tick adds `step` of the remaining percent, so it never reaches 100. */
const STEP_BUCKETS: [limit: number, step: number][] = [
  [30, 0.05],
  [70, 0.03],
  [96, 0.01],
]

/** Resolves `percent`: with `'auto'` an estimated, never finishing progress is simulated while spinning. */
export function usePercent(spinning: Ref<boolean>, percent: () => number | 'auto' | undefined) {
  const mockPercent = shallowRef(0)
  const isAuto = computed(() => percent() === 'auto')

  watch(
    [isAuto, spinning],
    (_value, _old, onCleanup) => {
      if (!isAuto.value || !spinning.value || !inBrowser)
        return
      mockPercent.value = 0
      const timer = setInterval(() => {
        const prev = mockPercent.value
        const bucket = STEP_BUCKETS.find(([limit]) => prev <= limit)
        if (bucket)
          mockPercent.value = prev + (100 - prev) * bucket[1]
      }, AUTO_INTERVAL)
      onCleanup(() => clearInterval(timer))
    },
    { immediate: true },
  )

  return computed(() => {
    const value = percent()
    return value === 'auto' ? mockPercent.value : value
  })
}
