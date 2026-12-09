import type { CascaderFieldNames, CascaderOption, CascaderSearchConfig, CascaderValue } from './interface'

export function resolveFieldNames(fieldNames?: CascaderFieldNames): Required<CascaderFieldNames> {
  return { label: 'label', value: 'value', children: 'children', ...fieldNames }
}

/** Options along `path`; stops at the first value that is not found (e.g. not loaded yet). */
export function getSelectedOptions(options: CascaderOption[] | undefined, path: CascaderValue[], fieldNames?: CascaderFieldNames): CascaderOption[] {
  const names = resolveFieldNames(fieldNames)
  const selected: CascaderOption[] = []
  let level = options ?? []
  for (const value of path) {
    const option = level.find(item => item[names.value] === value)
    if (!option)
      break
    selected.push(option)
    level = option[names.children] ?? []
  }
  return selected
}

/** Labels of `path`; values without a matching option fall back to the value itself. */
export function getLabels(options: CascaderOption[] | undefined, path: CascaderValue[], fieldNames?: CascaderFieldNames): string[] {
  const names = resolveFieldNames(fieldNames)
  const selected = getSelectedOptions(options, path, fieldNames)
  return path.map((value, index) => String(selected[index]?.[names.label] ?? value))
}

export interface SearchPathsOptions extends Pick<CascaderSearchConfig, 'filter' | 'sort' | 'limit'> {
  /** every level can be selected, not only leaves */
  changeOnSelect?: boolean
  /** `loadData` is set: an option with `isLeaf: false` and no children is not a leaf yet */
  lazy?: boolean
}

const DEFAULT_SEARCH_LIMIT = 50

/** Selectable paths (leaves, or every level with `changeOnSelect`) that match `input`, depth first. */
export function searchPaths(
  options: CascaderOption[] | undefined,
  input: string,
  fieldNames: CascaderFieldNames | undefined,
  config: SearchPathsOptions = {},
): CascaderOption[][] {
  const names = resolveFieldNames(fieldNames)
  const keyword = input.toLowerCase()
  const { filter, sort } = config
  // same as PC (@v-c/cascader): only a positive number truncates, `false` / `0` / negative mean no limit
  const rawLimit = config.limit ?? DEFAULT_SEARCH_LIMIT
  const limit = rawLimit !== false && rawLimit > 0 ? rawLimit : Infinity
  const match = filter
    ? (path: CascaderOption[]) => filter(input, path, names)
    : (path: CascaderOption[]) => path.some(option => String(option[names.label] ?? option[names.value] ?? '').toLowerCase().includes(keyword))
  const result: CascaderOption[][] = []

  /** returns `true` once the limit is reached */
  function walk(list: CascaderOption[], parents: CascaderOption[]): boolean {
    for (const option of list) {
      const path = [...parents, option]
      const children = option[names.children] as CascaderOption[] | undefined
      const hasChildren = !!children?.length
      const selectable = config.changeOnSelect || (!hasChildren && !(config.lazy && option.isLeaf === false))
      if (selectable && match(path)) {
        result.push(path)
        // sorting needs every match
        if (!sort && result.length >= limit)
          return true
      }
      if (hasChildren && walk(children!, path))
        return true
    }
    return false
  }

  walk(options ?? [], [])
  if (sort)
    result.sort((a, b) => sort(a, b, input, names))
  return result.length > limit ? result.slice(0, limit) : result
}

/** Splits `text` around the (case-insensitive) occurrences of `keyword`. */
export function splitKeyword(text: string, keyword: string): { text: string, match: boolean }[] {
  if (!keyword)
    return [{ text, match: false }]
  const parts: { text: string, match: boolean }[] = []
  const lower = text.toLowerCase()
  const key = keyword.toLowerCase()
  let from = 0
  let index = lower.indexOf(key)
  while (index !== -1) {
    if (index > from)
      parts.push({ text: text.slice(from, index), match: false })
    parts.push({ text: text.slice(index, index + key.length), match: true })
    from = index + key.length
    index = lower.indexOf(key, from)
  }
  if (from < text.length)
    parts.push({ text: text.slice(from), match: false })
  return parts
}
