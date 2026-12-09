export interface SeedToken {
  colorPrimary?: string
  colorSuccess?: string
  colorWarning?: string
  colorError?: string
  colorInfo?: string
  colorLink?: string
  colorTextBase?: string
  colorBgBase?: string
  fontFamily?: string
  fontFamilyCode?: string
  fontSize?: number | string
  lineWidth?: number | string
  lineType?: string
  borderRadius?: number | string
  controlHeight?: number | string
  zIndexBase?: number
  zIndexPopupBase?: number
  opacityImage?: number
  motionEaseInOut?: string
  motionEaseOut?: string
  motionEaseOutCirc?: string
  motionEaseInOutCirc?: string
  motionEaseOutBack?: string
  motionEaseInBack?: string
  motionEaseInQuint?: string
  motionEaseOutQuint?: string
  /**
   * Length of one unit (`--am-unit`). The library is drawn on a 375 wide design and every length
   * is a multiple of it. A number is `px`. Default `1px`; `'calc(100vw / 375)'` scales with the viewport.
   */
  unit?: number | string
  /**
   * Width of *your* design. Every number you pass (props such as `itemHeight` / `size` / `gap`,
   * `theme.token` and `theme.components`) is read as a length on that design: with `750`,
   * `borderRadius: 16` is the default `8`. Default `375`.
   */
  designWidth?: number
}

export interface MapToken {
  colorPrimaryBg?: string
  colorPrimaryBgHover?: string
  colorPrimaryBorder?: string
  colorPrimaryBorderHover?: string
  colorPrimaryHover?: string
  colorPrimaryActive?: string
  colorPrimaryText?: string
  colorPrimaryTextActive?: string
  colorSuccessBg?: string
  colorSuccessBorder?: string
  colorSuccessHover?: string
  colorSuccessActive?: string
  colorSuccessText?: string
  colorSuccessTextActive?: string
  colorWarningBg?: string
  colorWarningBorder?: string
  colorWarningHover?: string
  colorWarningActive?: string
  colorWarningText?: string
  colorWarningTextActive?: string
  colorWarningAffix?: string
  colorErrorBg?: string
  colorErrorBgHover?: string
  colorErrorBgActive?: string
  colorErrorBorder?: string
  colorErrorHover?: string
  colorErrorActive?: string
  colorErrorText?: string
  colorErrorTextActive?: string
  colorErrorAffix?: string
  colorInfoBg?: string
  colorInfoBorder?: string
  colorInfoActive?: string
  colorInfoText?: string
  colorInfoTextActive?: string
  colorLinkActive?: string
  colorHighlight?: string
  colorWhite?: string
  colorText?: string
  colorTextSecondary?: string
  colorTextTertiary?: string
  colorTextQuaternary?: string
  colorTextHeading?: string
  colorTextLabel?: string
  colorTextDescription?: string
  colorTextPlaceholder?: string
  colorTextDisabled?: string
  colorTextLightSolid?: string
  colorIcon?: string
  colorIconHover?: string
  colorBgContainer?: string
  colorBgElevated?: string
  colorBgLayout?: string
  colorBgSpotlight?: string
  colorBgMask?: string
  colorBgContainerDisabled?: string
  colorBgTextActive?: string
  colorBgSolid?: string
  colorBgSolidActive?: string
  colorFill?: string
  colorFillSecondary?: string
  colorFillTertiary?: string
  colorFillQuaternary?: string
  colorFillContent?: string
  colorFillAlter?: string
  colorBorder?: string
  colorBorderSecondary?: string
  colorSplit?: string
  colorBorderDisabled?: string
  colorBorderBg?: string
  controlItemBgActive?: string
  controlItemBgActiveDisabled?: string
  controlInteractiveSize?: number | string
  controlPaddingHorizontal?: number | string
  controlPaddingHorizontalSM?: number | string
  fontSizeSM?: number | string
  fontSizeLG?: number | string
  fontSizeXL?: number | string
  fontSizeHeading1?: number | string
  fontSizeHeading2?: number | string
  fontSizeHeading3?: number | string
  fontSizeHeading4?: number | string
  fontSizeHeading5?: number | string
  fontSizeIcon?: number | string
  lineHeight?: number
  lineHeightSM?: number
  lineHeightLG?: number
  lineHeightHeading1?: number
  lineHeightHeading2?: number
  lineHeightHeading3?: number
  lineHeightHeading4?: number
  lineHeightHeading5?: number
  linkDecoration?: string
  fontWeightStrong?: number
  controlHeightXS?: number | string
  controlHeightSM?: number | string
  controlHeightLG?: number | string
  lineWidthBold?: number | string
  borderRadiusXS?: number | string
  borderRadiusSM?: number | string
  borderRadiusLG?: number | string
  borderRadiusXL?: number | string
  borderRadiusOuter?: number | string
  paddingXXS?: number | string
  paddingXS?: number | string
  paddingSM?: number | string
  padding?: number | string
  paddingMD?: number | string
  paddingLG?: number | string
  paddingXL?: number | string
  marginXXS?: number | string
  marginXS?: number | string
  marginSM?: number | string
  margin?: number | string
  marginMD?: number | string
  marginLG?: number | string
  marginXL?: number | string
  marginXXL?: number | string
  sizeXXS?: number | string
  sizeXS?: number | string
  sizeSM?: number | string
  size?: number | string
  sizeMS?: number | string
  sizeMD?: number | string
  sizeLG?: number | string
  sizeXL?: number | string
  sizeXXL?: number | string
  paddingContentHorizontalSM?: number | string
  paddingContentHorizontal?: number | string
  paddingContentHorizontalLG?: number | string
  paddingContentVerticalSM?: number | string
  paddingContentVertical?: number | string
  paddingContentVerticalLG?: number | string
  motionDurationFast?: string
  motionDurationMid?: string
  motionDurationSlow?: string
  boxShadow?: string
  boxShadowSecondary?: string
  boxShadowTertiary?: string
  opacityDisabled?: number
  opacityLoading?: number
}

/** Any other key is converted with the same rule: `fooBarLG` -> `--am-foo-bar-lg`. */
export type AliasToken = SeedToken & MapToken & { [key: string]: string | number | undefined }

export type ThemeAlgorithmName = 'default' | 'dark' | 'compact'

export interface ThemeAlgorithm {
  (): ThemeAlgorithmName
  /** @internal */
  __amAlgorithm: ThemeAlgorithmName
}

export type ComponentToken = Record<string, string | number | undefined>

export interface ThemeConfig {
  /**
   * `theme.defaultAlgorithm` / `theme.darkAlgorithm` / `theme.compactAlgorithm`
   * (or the strings `'default' | 'dark' | 'compact'`). Arrays compose.
   */
  algorithm?: ThemeAlgorithm | ThemeAlgorithmName | Array<ThemeAlgorithm | ThemeAlgorithmName>
  /** Global tokens, same names as antdv-next. Written as CSS variables `--am-*`. */
  token?: AliasToken
  /** Component tokens: `{ Button: { borderRadius: 20 } }` -> `--am-button-border-radius: 20px`. */
  components?: Record<string, ComponentToken | undefined>
  /** Inherit the theme of the parent ConfigProvider. Default `true`. */
  inherit?: boolean
  /** Accepted for antdv-next compatibility. CSS variables are always on. */
  cssVar?: boolean | Record<string, any>
  /** Accepted for antdv-next compatibility. No hash is ever generated. */
  hashed?: boolean
}

export interface ResolvedTheme {
  /** class list for the theme scope element */
  className: string[]
  /** inline css variables for the theme scope element (global tokens) */
  style: Record<string, string>
  /**
   * Stylesheet text carrying the component tokens (`theme.components`). Components declare their
   * own tokens on their root class, so an inherited variable could never override them; a scoped
   * rule targeting the component root does.
   */
  css: string
  algorithms: ThemeAlgorithmName[]
  isDark: boolean
  token: AliasToken
}
