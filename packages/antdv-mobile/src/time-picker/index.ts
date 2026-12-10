import { withInstall } from '../_util/withInstall'
import TimePickerVue from './TimePicker.vue'
import TimeRangePickerVue from './TimeRangePicker.vue'

export type * from './interface'

/** Same names as antdv-next: `TimePicker.RangePicker`, `<am-time-range-picker>`, named export `TimeRangePicker`. */
export const TimeRangePicker = withInstall(TimeRangePickerVue, 'AmTimeRangePicker')

const TimePicker = withInstall(TimePickerVue, 'AmTimePicker', { RangePicker: TimeRangePicker })

export default TimePicker
