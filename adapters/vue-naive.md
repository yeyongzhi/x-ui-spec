# 适配画像：Vue 3 + naive-ui（基准）

> 基准画像，从 FrontCore（develop 分支）现有实现提炼。本文件允许出现 naive-ui 专有 API 名。
> **书写原则**：只写组合级通用规则 + 例外；组件级事实（默认值、行为、合并例外、验收）一律以 `series/<系列>/<组件>/spec.json` 为单一事实源，本文不重复。无例外的组件不进表。
> 契约中的 `XProps` 对应现有实现的 `NProps`（存量改造为独立决策，见 conventions/xprops.md）。

## 0. 画像元信息

- 框架：Vue 3（`<script setup lang="ts">` + Composition API）+ Pinia + Tailwind CSS
- 组件库：naive-ui（模板全局注册使用；类型从 `naive-ui` 导入）
- 图标：`@lucide/vue`，经 XIcon 按名称字符串渲染
- 状态：基准（pc 系列参考实现即本组合，无能力缺口）
- 参考来源：`D:\Code\FrontCore`（只读）

## 1. 底层组件映射

默认规则：`X<名>` → `N<名>`（XButton→NButton、XSelect→NSelect、XDataTable→NDataTable…），XProps 类型为对应 `Partial<组件Props>`。**仅组合/特殊映射列出**：

| X 组件 | 底层组件 | 说明 |
|--------|----------|------|
| XIcon | @lucide/vue 图标 | 名称字符串 → 图标组件解析，非 naive-ui 组件 |
| XDataTable | NDataTable + 工具栏组合 | 工具栏用 XIcon/XTooltip/XText + NPopover/NCheckbox/NScrollbar；空态 XEmpty、加载 XLoading；默认导出依赖 `xlsx` 库 |
| XSelect | NSelect + NTooltip | 溢出提示用 NTooltip；外层包 `w-full` div 用于测宽 |

| XRadioBox / XSegmented / XEmpty | 原生元素自绘 | 无底层库组件，仅取主题 CSS 变量；XProps 保留统一契约但当前无透传目标 |
| XCharts | echarts | 非 naive-ui 组件；option 为引擎配置（库相关内容），容器行为见 spec |
| XCard | NCard + 根容器包裹 | attrs（含事件）落根容器，底层卡片事件需经 XProps 回调 |
| XFilePreview / XFilePreviewDialog | 组合实现 | 预览渲染 + 带登录态 Blob 下载；text 扩展名判定两者不一致（待决策统一，见各 spec notes） |
| XImagePreviewDialog | 原生 img + NTabs 等组合 | 不依赖 XImage；下载走 a 标签（不带登录态） |

## 2. 枚举映射

- 尺寸枚举与 naive-ui 一致，直传（tiny/small/medium/large）。不支持 tiny 的组件由 naive-ui 自行回落默认尺寸。
- 语义类型枚举（default/primary/success/warning/error/info）与 naive-ui 同名直传。
- **降级例外**：naive-ui 特有 `tertiary` 不在契约内，经 XProps.type 传入；其他画像降级为 default 并显式报告。
- options（label/value/disabled）与 SelectOption 同构直传；功能列 type 直传 columns。

## 3. 双向绑定约定

- **写法推荐（conventions/xprops.md「双向绑定写法推荐」）：Vue 组合新代码一律 `v-model`**；XProps.value/onChange 旧写法通道仅限存量迁移，demo 与示例必须以 v-model 为主用例。
- 契约 `model: true` → `modelValue` prop + `emit('update:modelValue')`，使用者 `v-model`。
- 通用接线模式：合并 XProps 时分离底层值字段与更新回调，避免与 v-model 冲突；拦截底层更新事件先 emit 契约事件、再调用用户回调。具体字段的优先级例外见各组件 spec.json 的 behaviors。
- naive-ui 更新回调支持**函数数组**；共享工具 `callEventHandlers`（`src/components/ui/events.ts`）逐个调用、保留原始参数、任一返回 false 视为拒绝。

## 4. 尺寸与主题对接

### 全局尺寸（契约哨兵 `$global.componentSize` 的落地）

- 来源：Pinia `useThemeStore().componentSize`（响应式 Ref，持久化 localStorage，默认 `small`）。
- 组件内 `storeToRefs` 取响应式引用参与 computed 合并；同时经 `NConfigProvider` 的 `component-options` 全局下发（工厂函数按尺寸生成，覆盖约 30 个组件；DatePicker 连带 timePickerSize、Pagination 连带 inputSize/selectSize）。

### 主题

- A 层语义色 → `themeOverrides.common`（基准品牌主色 `#1890FF`，仅参考，非契约值）。
- 暗色双轨：`NConfigProvider :theme="darkTheme | null"` + `<html data-theme>` 属性驱动自定义 CSS 变量与 Tailwind `dark:` 变体。
- 字号：`<html>` font-size 行内样式（默认 14px，区间 12–20px）驱动 rem 缩放。
- 组件内取色用 CSS 变量（如 `var(--primary-color)`），禁止硬编码。
- **库坑**：Select 圆角由 peer 组件 InternalSelection 控制，须写 `Select.peers.InternalSelection.borderRadius`；Button 圆角须按尺寸分别设 `borderRadiusTiny/Small/Medium/Large`。

## 5. 事件透传方式

- **单根组件**（如 XButton）：未声明 emits，`@click` 等经 Vue attrs 自动透传到底层组件。
- **包裹/多根组件**（如 XSelect、XDataTable）：attrs 不落到目标组件，契约外事件经 XProps 以 `onXxx` / `onUpdate:xxx` 形式传入。
- 判断使用者是否绑定某事件的基准手法：`getCurrentInstance().vnode.props?.onXxx`（XDataTable 用它决定 export 走事件还是默认下载；XDialog 用同手法决定内置确认/取消按钮是否渲染）。
- **例外**：XText/XEmpty/XCopyText 等自绘组件中 XProps 显式绑定与 attrs 自动继承并存，attrs 可覆盖 XProps 同名字段，与通用「XProps 最高」不同；精确顺序以各 spec 的 behaviors/notes 为准，生成实现须保持。
- **关闭拦截不对称**（弹层类）：XDialog 的 onClose 返回 false 仅拦截关闭按钮/底层 close 路径，ESC/遮罩走 update:show 不可阻止；XDrawer 无关闭拦截。生成实现不得自行补齐为全路径拦截。

## 6. 图标集

- Lucide 名称字符串（PascalCase，如 `Search`、`RefreshCw`），经 `<XIcon :name :size />` 渲染。
- 尺寸联动规则（如按钮尺寸→图标像素映射）属组件行为，见各 spec.json 的 defaults。

## 7. 已知能力缺口

无（契约即从本组合提炼，全部能力原生支持）。其他画像相对本基准的缺口在各自画像中列出。

## 8. 跨框架备注（供 react 画像对照）

- v-model → 受控 `value` + `onChange`；naive-ui 更新回调双参数 `(value, option)`，antd onChange 签名不同，需适配层补齐 option。
- 渲染函数（columns.render / renderOption / renderCell）返回 VNode，React 侧改为返回 ReactNode 的 render prop；契约只约束行为。
- Vue attrs 自动透传在 React 无对应机制，契约外事件需显式回调 prop。
- 函数数组回调是 naive-ui 特性，其他库不支持时由实现层模拟或显式降级。