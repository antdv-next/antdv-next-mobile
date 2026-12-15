# Repository Guidelines

`@antdv-next/mobile` is the mobile UI component library of the antdv-next family (Vue 3).

## Core Objectives

1. **PC parity first.** Whenever a prop, event, slot, exposed method or static API exists in
   [antdv-next](https://github.com/antdv-next/antdv-next) for the same concept, use the *same name, type and
   semantics* (`open` / `v-model:open`, `value` / `v-model:value`, `checked`, `items`, `options`, `fieldNames`,
   `placement`, `size: 'small' | 'middle' | 'large'`, `status`, `variant`, `rootClass`, `classes`, `styles`,
   `destroyOnHidden`, `getContainer`, `Modal.confirm`, `message.success` ...). The PC source lives in
   `../antdv-next/packages/antdv-next/src/<component>` and its docs in `../antdv-next/docs/src/pages/components/<component>`.
   Read them before designing a component.
2. **Mobile first.** Touch targets ≥ 40px, `:active` feedback instead of hover, gestures (swipe / drag / momentum),
   bottom popups instead of dropdown panels, safe-area support. Drop PC-only features (hover, resize, keyboard-heavy
   navigation) and add mobile-only ones where they make the component genuinely useful. Every difference from PC is
   listed in the component doc under `## 与 PC 端的差异`.
3. **`<script setup lang="ts">` SFCs only** for components. No TSX, no Options API. (Tiny render helpers such as
   `_util/RenderNode.ts` are the only exception.)
4. **Pure CSS variables.** No CSS-in-JS, no preprocessor. Theming is done with `--am-*` variables only.

## Layout

```
packages/antdv-mobile/src/
  components.ts          # public export list (do not reorder / rename without updating docs); run `pnpm gen:components` after changing it
  index.ts               # install + re-exports
  style/                 # tokens.css (design tokens), base.css (helpers), motion.css (shared motions)
  _util/                 # shared helpers: type.ts, index.ts, vnode.ts, RenderNode.ts, withInstall.ts, mount.ts, hooks/
  _base/                 # internal primitives: Portal, Spinner, BaseBadge
  hooks/                 # public composables (useRequest, useLoadMore, useCountDown, useSwipe ...), re-exports _util/hooks
  config-provider/       # ConfigProvider + useConfig / useSize / useDisabled / usePopupTheme
  locale/                # interface.ts, zh_CN.ts, en_US.ts, useLocale()
  theme/                 # ThemeConfig, algorithms, applyTheme, useToken
  form/context.ts        # FormItem <-> field contract (useFormItemInputContext, useMergedStatus)
  resolver/              # `@antdv-next/mobile/resolver` for unplugin-vue-components; `components.ts` is generated
  <component>/
    <Component>.vue      # one SFC per (sub) component
    interface.ts         # Props / Emits / Slots / exposed types — the typed contract
    index.ts             # withInstall + `export type * from './interface'`
    style/index.css
    tests/<component>.test.ts
docs/
  plugins/markdown.ts    # md -> SFC, demo blocks, `virtual:am-docs` registry (one per locale)
  src/site/              # desktop documentation site
  src/mobile/            # demo app rendered inside the phone simulator (mobile.html)
  src/shared/            # theme + locale state / UI texts shared by the site and the simulator
  src/pages/components/<component>/index.zh-CN.md + index.en-US.md
  src/pages/components/<component>/demo/*.vue
  src/pages/docs/*.zh-CN.md + *.en-US.md
```

`button/`, `popup/`, `mask/` and `config-provider/` are the reference implementations. Copy their structure.

## Base Layer (build on it, never around it)

Upper-level components are **composed from the base layer**. Re-implementing something the base layer
already owns is a review blocker.

| Need | Use | Never |
| --- | --- | --- |
| Leave the normal flow (teleport) and keep the ConfigProvider theme | `_base/Portal.vue` (`v-slot="{ theme }"`) | a hand-written `<Teleport>` + `usePopupTheme()` |
| Popup with mask / animation / scroll lock / z-index / ESC | `popup/Popup.vue` | a custom fixed layer |
| Backdrop only | `mask/Mask.vue` | a custom overlay div |
| Field that opens a bottom sheet (trigger + header + commit / cancel) | `picker/PickerTrigger.vue`, `picker/PickerPopup.vue`, `picker/usePickerField.ts` | per-component trigger / header markup |
| Buttons inside components (footer actions ...) | `button/Button.vue` | styled `<button>` look-alikes |
| Loading indicator | `_base/Spinner.vue` | `LoadingOutlined` + `am-spin-icon` by hand |
| Count / dot bubble | `_base/BaseBadge.vue` | local `*-badge` markup + css |
| Take part in a `Space.Compact` group (bordered controls) | `useCompactItemContext()` from `_base/compact.ts`: put `classes` on the bordered root, merge `size` | per-component seam css (seams live in `space/style/compact.css`) |
| Long lists (options, data lists, months) | `virtual-list/VirtualList.vue`, or `useVirtualRange()` when the component owns scrolling (wheel, calendar) | rendering every item |
| Gestures | `useTouch()` (+ `useEventListener`) | ad-hoc `touchstart` bookkeeping |
| Outside tap | `useClickAway()` | a document listener per component |
| Scroll helpers / page scroll lock / stacking | `getScrollParent`, `getScrollTop`, `setScrollTop`, `useLockScroll`, `nextZIndex` | local copies |
| Render props, slot children, attrs style | `RenderNode`, `isRenderable`, `flattenChildren`, `mergeAttrsStyle` (`_util`) | local copies |
| Static APIs | `_util/mount.ts` | `createApp` by hand |
| Numeric sizes (props, constants) in styles or layout math | `addUnit` / `toDesignUnit` / `toUnit` (`_util`), `useUnit()` (`config-provider/unit`) | `` `${n}px` `` for anything that is not a measured value |
| Controlled state, size, disabled, locale, status, variant | `useControlled`, `useSize`, `useDisabled`, `useLocale`, `useMergedStatus`, `useVariant` | re-deriving them |

If a second component needs the same helper, move it into `_util` / `_base` instead of copying it.

### Virtual scrolling

Any list whose length is data-driven must stay cheap with thousands of rows:

- `Select`, `Cascader`, `List` (data mode) and similar render through `VirtualList` and expose the PC-aligned
  props `virtual` (default `true`), `listHeight`, `listItemHeight`.
- `PickerView` columns and `Calendar` months own their scrolling and use `useVirtualRange()`.
- `virtual: false` must keep the same DOM structure and behaviour (it only renders everything).

## Component Contract

```vue
<script setup lang="ts">
import type { FooEmits, FooProps, FooSlots } from './interface'
import { computed } from 'vue'
import RenderNode from '../_util/RenderNode'
import { useDisabled, useSize } from '../config-provider/context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmFoo', inheritAttrs: false })

const props = withDefaults(defineProps<FooProps>(), { disabled: undefined })
const emit = defineEmits<FooEmits>()
defineSlots<FooSlots>()
</script>
```

- **Names**: component `AmFoo` (tag `<am-foo>`), sub component `AmFooItem` + static `Foo.Item` + named export `FooItem`.
  Root class `am-foo`, modifiers `am-foo-<modifier>`, parts `am-foo-<part>`. Exported type names are prefixed with
  the component name (`FooProps`, `FooOption`) so `components.ts` never has collisions.
- **`interface.ts`** holds `FooProps`, `FooEmits` (`{ change: [value: string] }` tuple syntax), `FooSlots` and any public type.
  Keep prop interfaces *plain* (no mapped / conditional types, no index signatures) — the SFC compiler has to resolve them.
- **No `on*` props.** Events go through `defineEmits`. Two-way state always emits `update:<prop>` **and** the PC event
  (`change`, `openChange` ...).
- **Controlled / uncontrolled**: use `useControlled(props, 'value', { defaultValue, onChange })` from `_util/hooks`
  so components work with and without `v-model`. Support the PC `defaultValue` / `defaultOpen` / `defaultChecked` props.
  Boolean props that need a tri-state must default to `undefined` in `withDefaults` (Vue casts absent booleans to `false`).
- **Render props (`VueNode`)**: every render-type prop has a same-named slot; the slot wins:
  `<slot name="icon"><RenderNode :node="icon" /></slot>`. Type them as `VueNode` (or `RenderNodeFn<Ctx>` and pass `:params`).
  `VueNode` includes `boolean`, so Vue casts an absent prop to `false`: when `false` is meaningful (e.g. `icon: false`
  hides the icon) declare `undefined` as its default in `withDefaults`.
- **attrs**: `inheritAttrs: false` and `v-bind="$attrs"` on the root element so `class` / `style` / `data-*` land on the
  root and user values win. Support `rootClass`, and `classes` / `styles` for the meaningful semantic parts
  (always at least `root`).
- **Context**: size via `useSize(() => props.size)`, disabled via `useDisabled(() => props.disabled)`, texts via
  `useLocale('Foo')` (never hard-code Chinese / English in a component), validate status via
  `useMergedStatus(() => props.status)`. Data-entry components call `useFormItemInputContext().onFieldChange()` after
  the value changed and `.onFieldBlur()` on blur.
- **Popups** are built on `popup/Popup.vue` (or `usePopupTheme()` + `<Teleport>` for custom layers) so they keep the
  theme of their ConfigProvider, lock scroll and stack with `nextZIndex()`. Static APIs use `_util/mount.ts`.
- **Icons** come from `@antdv-next/icons`.
- **Shared code**: do not edit `_util/*`, `style/*`, `locale/*`, `config-provider/*`, `theme/*`, `components.ts`,
  `index.ts` as part of a component change unless that is the point of the change; add component-local helpers next
  to the component.
- SSR-safe: no `window` / `document` access at module top level or during `setup` (use `onMounted`, `inBrowser`).

## Styling

- Plain CSS in `style/index.css`, imported by the SFC after `import '../style'`.
- Use design tokens only: `var(--am-color-primary)`, `var(--am-color-text)`, `var(--am-color-bg-container)`,
  `var(--am-color-border)`, `var(--am-font-size)`, `var(--am-padding)`, `var(--am-border-radius)`,
  `var(--am-control-height)`, `var(--am-motion-duration-mid)` ... (full list: `src/style/tokens.css`).
  Never hard-code a brand / text / background color; dark mode must work with zero extra rules.
- Declare component tokens on the root class and consume them below:
  `.am-foo { --am-foo-height: var(--am-control-height); height: var(--am-foo-height); }`.
  They are overridable with CSS or `theme.components.Foo.height`. Document them under `## 主题变量`.
- **Units.** The library is drawn on a 375 wide design and every length scales with `--am-unit` (default `1px`).
  Write plain `px` in css: `build/unit.ts` (a Vite plugin shared by the library build and the docs) compiles
  `40px` to `calc(40 * var(--am-unit))`; `<= 1px` and `>= 999px` are kept, `/* am-unit: off */ ... /* am-unit: on */`
  opts out. In JS there are three kinds of numbers, never mix them:
  - **library constants** (defaults, gaps) are units: `toUnit()` in styles, `useUnit().toPx()` in layout math;
  - **numbers given by the user** (numeric props, theme tokens) are lengths on *their* design
    (`theme.token.designWidth`, css `--am-design-unit`): `addUnit()` / `toDesignUnit()` in styles,
    `useUnit().designToPx()` in math. A numeric size prop therefore has **no `withDefaults` default**: fall back to
    a unit constant (`props.itemHeight !== undefined ? designToPx(props.itemHeight) : toPx(DEFAULT)`), and use
    `unitsToDesign(DEFAULT)` when handing a constant to the numeric prop of a child component;
  - **values read from the DOM** (`getBoundingClientRect`, `offsetHeight`, touch deltas) are real pixels: `` `${n}px` ``.
- Root elements set their own `box-sizing`, `font-size`, `font-family`, `line-height` and `color` (no global reset exists).
- `-webkit-tap-highlight-color: transparent`, `touch-action` where gestures are handled, `:active` for press feedback,
  `[dir='rtl']` overrides for directional rules, `prefers-reduced-motion` respected for long animations.
- **Motion** (`src/style/motion.css`, aligned with antdv-next `style/motion`): durations and easings are tokens only
  (`var(--am-motion-duration-mid)`, `var(--am-motion-ease-out-circ)` ...), never hard-coded, so `theme.token.motion:
  false` and reduced motion (both zero the durations) reach every component.
  - Every element that paints a theme property (token color, background, border, radius, shadow) puts
    `var(--am-theme-transition)` first in its base rule's `transition`, so a theme switch eases instead of snapping:
    `transition: var(--am-theme-transition), transform var(--am-motion-duration-slow) var(--am-motion-ease-out);`.
  - Enter / leave: use the shared `<Transition name="am-fade | am-zoom | am-zoom-big | am-zoom-big-fast | am-move-up |
    am-move-down | am-move-left | am-move-right | am-slide-up | am-slide-down | am-slide-top | am-slide-bottom |
    am-slide-left | am-slide-right">` instead of a component-local copy; only write a local motion when none fits.
- Helpers: `.am-hairline-top`, `.am-hairline-bottom`, `.am-safe-area-bottom`, `.am-spin-icon`, `.am-glass`
  (a surface of your own that follows the glass switch; `.am-glass-elevated` for one above the page).

## Tests (Vitest + @vue/test-utils, jsdom)

`src/<component>/tests/<component>.test.ts`, run with `pnpm vitest run packages/antdv-mobile/src/<component>`.
Cover: default render + classes, every prop branch that changes structure, emits, controlled & uncontrolled state,
attrs / `rootClass` / `classes` passthrough, slot-over-prop priority, ConfigProvider size / disabled / locale,
gestures through `trigger('touchstart' | 'touchmove' | 'touchend', { touches: [{ clientX, clientY }] })`.
Wrappers are auto-unmounted and `document.body` is cleared after each test (`tests/setup.ts`).

## Docs

Docs are bilingual. Every page exists as `*.zh-CN.md` (source of truth) **and** `*.en-US.md`; change both in the
same commit. A page without an `en-US` file falls back to the Chinese one. URLs follow antdv-next: English at
`/components/button`, Chinese at `/components/button-cn`. Write internal links without the suffix
(`/components/popup#props`), the markdown plugin adds `-cn` for Chinese pages.

`docs/src/pages/components/<component>/index.zh-CN.md`:

```md
---
title: Button
subtitle: 按钮
description: 一句话描述。
group:
  title: 通用        # 通用 1 / 布局 2 / 导航 3 / 数据录入 4 / 数据展示 5 / 反馈 6 / 手势与其他 7
  order: 1
---

## 何时使用 {#when-to-use}
## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/list.vue" full>通栏展示</demo>

## API
### 属性 {#props}      (table: 属性 | 说明 | 类型 | 默认值)
### 事件 {#events}
### 插槽 {#slots}
### 方法 {#methods}
## 主题变量 {#design-token}
## 与 PC 端的差异 {#diff}
```

- `index.en-US.md` mirrors the Chinese file: no `subtitle`, group titles `General` / `Layout` / `Navigation` /
  `Data Entry` / `Data Display` / `Feedback` / `Gestures & Others`, headings `When To Use`, `Examples`, `API`,
  `Props`, `Events`, `Slots`, `Methods`, `Design Token`, `Differences from PC` with the **same `{#id}` anchors**,
  and the same `<demo>` list with translated titles.
- A demo is a small SFC with a `<docs lang="zh-CN">` and a `<docs lang="en-US">` description block. The demo itself is shared by both languages, so its
  sample text (labels, placeholders, data, comments) is written in English and kept short enough for a 375px phone.
  Components are globally registered
  (`<am-button>`), so demos only import icons / helpers. Demos render inside a 375px phone: by default in a padded
  card; add the `full` attribute for edge-to-edge content (lists, nav bars, tabs).
- Escape `|` inside table cells as `\|`.
- `pnpm dev` serves the site at http://localhost:5180 (`/components/<name>`, `/components/<name>-cn`), the simulator
  page is `/mobile.html#/<name>` (it follows the language of the site).
- Site / simulator UI texts live in `docs/src/shared/locale.ts`; never hard-code Chinese or English in
  `docs/src/site` or `docs/src/mobile`.
- `README.md` is English, `README.zh-CN.md` Chinese (root and `packages/antdv-mobile`); keep them in sync.

## Commands

```bash
pnpm install
pnpm dev                 # docs + simulator
pnpm test                # vitest
pnpm typecheck           # vue-tsc for the library and the docs
pnpm lint                # eslint --fix (@antfu/eslint-config)
pnpm check:base          # architecture guard: components must be built on the base layer
pnpm gen:components      # regenerate src/resolver/components.ts and global.d.ts from src/components.ts
pnpm check               # lint + check:base + typecheck + test (what CI runs)
pnpm build               # library -> packages/antdv-mobile/dist
```

## CI & Release

Workflows live in `.github/workflows` and mirror antdv-next:

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `test.yml` | push / PR | vitest (2 shards, merged report) + `check:base`, `typecheck`, library and site build |
| `lint.yml` | push / PR | `pnpm ci:lint` (changed files only on PRs) |
| `coverage.yml` | push | `pnpm test:coverage` -> Codecov (`CODECOV_TOKEN`) |
| `ci.yml` | PR | preview packages through `pkg-pr-new` |
| `semantic-pull-requests.yml` | PR | validates the PR title (`type(scope): subject`, lowercase subject) |
| `release.yml` | tag `@antdv-next/mobile@*` / package.json change on `main` | `scripts/release.mjs`: publishes tagged, unpublished versions with npm trusted publishing |
| `deploy.yml` | after `Test` passed on `main` | docs site -> 1Panel static sites through the panel API ([aibayanyu20/deploy-1panel](https://github.com/aibayanyu20/deploy-1panel)), served at https://m.antdv-next.com and https://m.antdv-next.cn (GitHub Environments `production` / `production-cn`: secrets `ONEPANEL_BASE_URL`, `ONEPANEL_API_KEY`; variables `ONEPANEL_SITE`, `ONEPANEL_SIGNATURE`, `ONEPANEL_VERIFY_URL`) |
| `rollback-site.yml` | manual (`workflow_dispatch`) | points `production` or `production-cn` back at an earlier release left by `deploy.yml` (default: the one before the live release) |
| `claude.yml`, `claude-code-review.yml` | `@claude` mention by a member / manual | Claude Code (`CLAUDE_CODE_OAUTH_TOKEN`) |

Release: `pnpm bump` (bumpp: picks the version, commits `chore(release): @antdv-next/mobile x.y.z`, tags
`@antdv-next/mobile@x.y.z`, pushes). The Release workflow does the rest; `pnpm release:plan` shows what it would publish.
A prerelease such as `1.0.0-rc.1` is published under the `rc` dist-tag.

Pull requests: use the `create-pr` skill (`.agents/skills/create-pr`) and the templates in `.github/`.

## Commit

Checked by `scripts/verify-commit.js` (commit-msg hook); staged files are linted by lint-staged.
Conventional commits: `feat(button): ...`, `fix(popup): ...`, `docs: ...`, `test: ...`, `chore: ...`.
