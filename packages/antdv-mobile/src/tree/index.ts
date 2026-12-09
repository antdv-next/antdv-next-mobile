import { withInstall } from '../_util/withInstall'
import TreeVue from './Tree.vue'
import { useTree } from './useTree'

export type * from './interface'

export { useTree }

const Tree = withInstall(TreeVue, 'AmTree', { useTree })

export default Tree
