import type { MasonryConstructor } from './interface'
import { withInstall } from '../_util/withInstall'
import MasonryVue from './Masonry.vue'

export type * from './interface'

// the generic SFC is published through `MasonryConstructor` (same as PC) so `h()` / test utils keep resolving it
const Masonry = withInstall(MasonryVue as unknown as MasonryConstructor & { name?: string }, 'AmMasonry')

export default Masonry
