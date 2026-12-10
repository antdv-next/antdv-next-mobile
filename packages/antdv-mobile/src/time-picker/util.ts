export interface TimeColumnSwitches {
  use12Hours?: boolean
  showHour?: boolean
  showMinute?: boolean
  showSecond?: boolean
}

/** `HH:mm:ss` minus the hidden columns, `h:mm:ss a` with `use12Hours`. */
export function getDefaultTimeFormat(props: TimeColumnSwitches) {
  const parts = [
    props.showHour !== false && (props.use12Hours ? 'h' : 'HH'),
    props.showMinute !== false && 'mm',
    props.showSecond !== false && 'ss',
  ].filter(Boolean).join(':')
  return props.use12Hours ? `${parts} a` : parts
}
