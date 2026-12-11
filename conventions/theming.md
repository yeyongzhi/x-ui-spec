# 主题约定

主题分为两层，契约只约束 A 层语义，B 层由各 adapter 画像对接目标组件库。

## A 层：语义色（契约层，跨库一致）

- 契约中的颜色只允许出现**语义名**：`primary` / `success` / `warning` / `error` / `info` / `default`。
- 语义色到具体色值的映射由目标项目的主题配置决定，不属于组件契约。
- 基准项目的品牌主色为 `#1890FF`（记录于 vue-naive 画像，仅作参考，不是契约值）。

## B 层：组件库变量（实现层，各画像自行对接）

- 组件库自身的主题变量体系（naive-ui themeOverrides / element-plus CSS 变量 / antd token）由各 adapter 画像描述对接方式。
- 组件实现内部需要取色时，只允许引用主题变量（如 CSS 自定义属性 `var(--primary-color)` 或目标库的主题 API），**禁止硬编码颜色**。
- 布局尺寸（间距、字号）优先使用相对单位（rem），跟随全局字号缩放；基准项目通过 `<html>` 的 font-size 驱动 rem 缩放（默认 14px，可调区间 12–20px）。

## 暗色适配

- 主题模式为 `light` / `dark` 两态，全局切换、响应式生效。
- 基准实现的驱动方式（写入画像，不是契约）：
  - `<html data-theme="dark">` 属性驱动自定义 CSS 变量与 Tailwind `dark:` 变体；
  - 组件库层由全局 Provider 切换暗色主题（naive-ui 为 `darkTheme`）。
- 组件不得自行维护独立的明暗状态；暗色下的观感由 A 层语义色 + B 层库变量共同保证。

## 全局尺寸

- 全局组件尺寸 `$global.componentSize`：枚举 `tiny` / `small` / `medium` / `large`，基准默认 `small`。
- 组件未显式传 `size` 时**响应式跟随**全局尺寸，全局切换后即时更新（不是仅初始化时读取一次）。
- 不支持某档尺寸的底层组件由实现自行回落到默认尺寸，回落行为写入画像备注。
- 优先级恒为：`XProps.size` ＞ `size` prop ＞ 全局尺寸（见 `xprops.md`）。

## 圆角等风格约定（基准，供画像参考）

基准项目按容器层级分三档圆角（大容器 1rem / 浮层 0.5rem / 行内控件 0.5rem），属于 B 层风格约定，记录在 vue-naive 画像中，不进入契约。