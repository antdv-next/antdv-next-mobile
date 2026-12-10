import { withInstall } from '../_util/withInstall'
import DescriptionsVue from './Descriptions.vue'
import DescriptionsItemVue from './DescriptionsItem.vue'

export type * from './interface'

const DescriptionsItem = withInstall(DescriptionsItemVue, 'AmDescriptionsItem')
const Descriptions = withInstall(DescriptionsVue, 'AmDescriptions', { Item: DescriptionsItem })

export { DescriptionsItem }

export default Descriptions
