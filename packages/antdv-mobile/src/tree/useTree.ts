import type { MaybeRefOrGetter } from 'vue'
import type { Key } from '../_util/type'
import type { TreeDataEntity, TreeDataNode, TreeInstance, TreeUseTreeConfig } from './interface'
import { computed, toValue } from 'vue'
import { convertDataToEntities } from './util'

/**
 * Data helpers of a tree, same as `useTree` of PC.
 * `getPath(key)` returns the entities from the root down to the node, e.g. to expand its parents in controlled mode.
 */
export function useTree(treeData: MaybeRefOrGetter<TreeDataNode[] | undefined>, config: TreeUseTreeConfig = {}): TreeInstance {
  const keyEntities = computed(() => convertDataToEntities(toValue(treeData), toValue(config.fieldNames)).keyEntities)

  function getPath(key: Key): TreeDataEntity[] {
    const path: TreeDataEntity[] = []
    let entity: TreeDataEntity | undefined = keyEntities.value.get(key)
    while (entity) {
      path.unshift(entity)
      entity = entity.parent
    }
    return path
  }

  return { getPath }
}
