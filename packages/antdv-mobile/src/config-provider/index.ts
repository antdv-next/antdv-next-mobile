import { withInstall } from '../_util/withInstall'
import ConfigProviderVue from './ConfigProvider.vue'
import { setGlobalConfig, useConfig } from './context'

export type {
  ConfigContext,
  ConfigProviderCSPConfig,
  ConfigProviderProps,
  ConfigProviderRenderEmpty,
  ConfigProviderSizeType,
  ConfigProviderSlots,
  ConfigProviderVariant,
  GlobalConfig,
} from './context'
export { disabledContextKey, globalConfig, setGlobalConfig, useConfig, useDisabled, usePopupTheme, useSize, useVirtual } from './context'

const ConfigProvider = withInstall(ConfigProviderVue, 'AmConfigProvider', {
  /** Global config for static methods and components outside any provider. */
  config: setGlobalConfig,
  /** PC parity: `const { componentSize, componentDisabled } = ConfigProvider.useConfig()` (an object of refs). */
  useConfig,
})

export default ConfigProvider
