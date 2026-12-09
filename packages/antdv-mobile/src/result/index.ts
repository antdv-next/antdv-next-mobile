import { withInstall } from '../_util/withInstall'
import { PRESENTED_IMAGE_403, PRESENTED_IMAGE_404, PRESENTED_IMAGE_500 } from './images'
import ResultVue from './Result.vue'

export type * from './interface'

const Result = withInstall(ResultVue, 'AmResult', { PRESENTED_IMAGE_403, PRESENTED_IMAGE_404, PRESENTED_IMAGE_500 })

export default Result
