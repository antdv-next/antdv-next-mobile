import { withInstall } from '../_util/withInstall'
import SkeletonVue from './Skeleton.vue'
import SkeletonAvatarVue from './SkeletonAvatar.vue'
import SkeletonButtonVue from './SkeletonButton.vue'
import SkeletonImageVue from './SkeletonImage.vue'
import SkeletonInputVue from './SkeletonInput.vue'
import SkeletonNodeVue from './SkeletonNode.vue'

export type * from './interface'

export const SkeletonButton = withInstall(SkeletonButtonVue, 'AmSkeletonButton')
export const SkeletonAvatar = withInstall(SkeletonAvatarVue, 'AmSkeletonAvatar')
export const SkeletonInput = withInstall(SkeletonInputVue, 'AmSkeletonInput')
export const SkeletonImage = withInstall(SkeletonImageVue, 'AmSkeletonImage')
export const SkeletonNode = withInstall(SkeletonNodeVue, 'AmSkeletonNode')

const Skeleton = withInstall(SkeletonVue, 'AmSkeleton', {
  Button: SkeletonButton,
  Avatar: SkeletonAvatar,
  Input: SkeletonInput,
  Image: SkeletonImage,
  Node: SkeletonNode,
})

export default Skeleton
