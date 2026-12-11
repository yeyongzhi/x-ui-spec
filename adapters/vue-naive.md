# 适配画像：Vue 3 + naive-ui（基准）

> 基准画像，从 FrontCore（develop 分支）现有实现提炼。本文件允许出现 naive-ui 专有 API 名。
> 契约中的 `XProps` 在本画像对应现有实现的 `NProps`（存量改造为独立决策，见 conventions/xprops.md 迁移注记）。

## 0. 画像元信息

- 框架：Vue 3（`<script setup lang="ts">` + Composition API）
- 组件库：naive-ui（模板中全局注册使用，如 `<NButton>`；类型从 `naive-ui` 导入）
- 状态管理：Pinia（主题 store）
- 图标：`@lucide/vue`（经 XIcon 组件按名称字符串渲染）
- 样式：Tailwind CSS（rem 基准）+ SCSS scoped
- 状态：基准（pc 系列 31 组件的参考实现即本组合）
- 参考来源：`D:\Code\FrontCore`（只读）

## 1. 底层组件映射表（打样组件，Phase 2/3 逐步补全 31 个）

| X 组件 | 底层组件 | 备注 |
|--------|----------|------|
| XButton | NButton | icon 经 NButton 的 `#icon` 插槽渲染 XIcon |
| XSelect | NSelect | 溢出提示用 NTooltip；外层包一个 `w-full` div 用于测宽 |
| XDataTable | NDataTable | 工具栏用 XIcon/XTooltip/XText + NPopover/NCheckbox/NScrollbar；空态 XEmpty、加载 XLoading；导出用 `xlsx` 库 |
| XIcon | @lucide/vue 图标 | 名称字符串 → 图标组件解析 |

## 2. 枚举映射表

### 尺寸（全组件通用）

契约尺寸枚举与 naive-ui 一致，直传：`tiny` / `small` / `medium` / `large`。
不支持 `tiny` 的组件（Card/Table/AutoComplete 等）由 naive-ui 自行回落默认尺寸（全局下发时统一传，各组件自行消化）。

### XButton.type

| 契约值 | naive-ui NButton type | 说明 |
|--------|----------------------|------|
| default | default | 直传 |
| primary | primary | 直传 |
| success | success | 直传 |
| warning | warning | 直传 |
| error | error | 直传 |
| info | info | 直传 |
| （契约外） | tertiary | naive-ui 特有，经 XProps.type 传入；其他画像降级为 default 并显式报告 |

### XSelect / XDataTable

无契约枚举 prop；options 的 label/value/disabled 与 naive-ui SelectOption 同构，直传。
XDataTable 功能列 `type: 'selection' | 'expand'`（naive-ui 另有 index 类功能列形态）直传 columns。

## 3. 双向绑定约定

- 契约 `model: true` prop → `modelValue` prop + `emit('update:modelValue')`，使用者 `v-model`。
- **XSelect 接线**（基准实现）：
  - 合并时从 XProps 分离 `value`、`onUpdate:value`、`onUpdateValue`，避免与 v-model 冲突。
  - `value = modelValue !== undefined ? modelValue : XProps.value`（modelValue 优先，兼容旧写法）。
  - 拦截 `onUpdate:value`：先 `emit('update:modelValue', val)`，再经 `callEventHandlers` 调用用户回调（支持函数数组，完整转发 `(value, option)`）。
- XDataTable 无契约双向绑定；分页/行选择受控经 `XProps` 的 `onUpdate:page`、`onUpdate:pageSize`、`onUpdate:checkedRowKeys` 等回调。

## 4. 尺寸与主题对接

### 全局尺寸来源

- Pinia `useThemeStore().componentSize`（`Ref<ComponentSize>`），持久化于 localStorage key `app-theme-config`，默认 `small`。
- 组件内 `storeToRefs` 取响应式引用，computed 合并：`XProps.size ?? props.size ?? componentSize.value`。
- 同时经 `NConfigProvider` 的 `component-options` 全局下发（`createGlobalComponentConfig(size)` 工厂，覆盖 Button/Select/DataTable/Input/Form 等约 30 个组件；DatePicker 连带 timePickerSize、Pagination 连带 inputSize/selectSize）。

### 主题变量对接

- A 层语义色 → `themeOverrides.common`：基准品牌主色 `primaryColor: '#1890FF'`（Hover `#54aaff` / Pressed `#0966d6` / Suppl `#54aaff`）。
- 暗色：`NConfigProvider :theme="mode === 'dark' ? darkTheme : null"`；同时在 `<html>` 写 `data-theme` 属性驱动自定义 CSS 变量与 Tailwind `dark:` 变体。
- 字号：`<html>` font-size 行内样式（默认 14px，区间 12–20px），驱动 rem 缩放。
- 圆角三档（B 层风格）：大容器（Card/Dialog/Modal/Drawer/Notification/Alert）1rem；浮层（Dropdown/Popover/Tooltip/Message）0.5rem；行内控件（Input/Select/Button/Tag）0.5rem。
  - **坑**：Select 圆角由 peer 组件 InternalSelection 控制，须写 `Select.peers.InternalSelection.borderRadius`；Button 须按尺寸分别设 `borderRadiusTiny/Small/Medium/Large`。
- 组件内取色用 CSS 变量（如 `var(--primary-color)`），禁止硬编码。

## 5. 事件透传方式

- **XButton**：未声明 emits，`@click`/`@focus` 等经 Vue attrs 自动透传到 NButton（单根组件）。
- **XSelect / XDataTable**：多根/包裹结构，attrs 不落到目标组件；契约外事件经 `XProps` 以 `onXxx` / `onUpdate:xxx` 形式传入。
- naive-ui 事件回调支持**函数数组**；共享工具 `callEventHandlers`（`src/components/ui/events.ts`）逐个调用、保留原始参数、任一返回 false 则视为拒绝（用于阻止关闭类场景）。
- XDataTable 的 `export` 事件用 `getCurrentInstance().vnode.props?.onExport` 判断使用者是否绑定，决定是否执行默认导出。

## 6. 图标集

- Lucide（`@lucide/vue`），契约 `icon` 为图标名称字符串（PascalCase，如 `Search`、`RefreshCw`、`SlidersHorizontal`、`Download`、`Plus`）。
- 经 XIcon 组件解析渲染：`<XIcon :name="icon" :size="px" />`。
- XButton 尺寸→图标像素映射：`{ tiny: 12, small: 14, medium: 16, large: 20 }`，未知尺寸回落 16；取**最终生效**尺寸（XProps.size 优先）计算。
- XDataTable 工具图标固定 18px。

## 7. XProps 透传目标

| 组件 | XProps 类型 | 合并方式 | 特殊例外 |
|------|-------------|----------|----------|
| XButton | `Partial<ButtonProps>` | `{ ...默认, type, size: effectiveSize, ...XProps }` 后 v-bind | 无 |
| XSelect | `Partial<SelectProps>` | 分离 value/onUpdate:value/renderOption 后合并 | value：modelValue 优先；renderOption：外部传入优先于内置溢出 Tooltip；onUpdate:value 被拦截转发 |
| XDataTable | `Partial<DataTableProps>` | 分离 columns/data/pagination 后合并 | columns/data：XProps 覆盖语义 prop；pagination：XProps.pagination > prop > 默认；scrollX：XProps 优先于自动计算；flexHeight 开启时表格加 `min-h-0 flex-1` |

内置默认值（constant.ts）：

- XButton：`{ focusable: false }`
- XSelect：`{ clearable: true, filterable: true }`
- XDataTable：`{ bordered: true, singleLine: false, remote: true, renderCell: 空值→'-'、原始类型原样、复杂值 String() }`；默认分页 `{ showSizePicker: true, pageSizes: [10, 20, 50] }`

## 8. 已知能力缺口

| 组件 | 契约能力 | 缺口类型 | 说明与降级方案 |
|------|----------|----------|----------------|
| （基准组合无缺口） | — | — | 契约即从本组合提炼，全部能力原生支持 |

> 其他画像（vue-element / react-antd）相对本基准的缺口在各自画像中列出。

## 9. 跨框架备注（供 react 画像对照）

- v-model → React 受控 `value` + `onChange`；naive-ui 的 `onUpdate:value` 双参数 `(value, option)` 在 antd 中 onChange 签名不同，需适配层补齐 option。
- 渲染函数（columns.render / renderOption / renderCell）返回 VNode，React 侧需改为返回 ReactNode 的 render prop；契约只约束行为，形态由各自画像定。
- Vue attrs 自动透传在 React 无对应机制，契约外事件需显式回调 prop。
- 函数数组回调是 naive-ui 特性，其他库不支持时由实现层模拟或显式降级。