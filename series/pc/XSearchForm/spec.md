# XSearchForm

- 系列：pc
- 分级：P1
- 一句话定位：查询条件区，基于动态表单统一查询/重置/展开收起与 Enter 查询。
- 参考实现：FrontCore src/components/ui/XSearchForm（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | object（查询条件） | {} | 否 | 双向绑定值（`model: true`），完整查询条件；折叠隐藏字段的值也保留 |
| fields | array（字段配置） | [] | 否 | 复用 XForm 的字段配置结构（含 treeSelect/cascader/slot 等） |
| column | number | 4 | 否 | 每行字段列数（传给内部表单的栅格推算） |
| collapsedCount | number | 4 | 否 | 收起时可见的字段数，按字段数量（非行数）计算，最小 1（向下取整） |
| expanded | boolean | undefined（非受控） | 否 | 受控展开状态（第二双向绑定，`model: true`）；不传时内部管理 |
| defaultExpanded | boolean | false | 否 | 非受控模式的初始展开状态 |
| resetValue | object | undefined（恢复首次挂载快照） | 否 | 显式重置目标；不传则恢复首次挂载时的模型快照，异步回填不改变快照 |
| rules | object（校验规则） | undefined | 否 | 查询校验规则（结构同 XForm.rules），由内部表单执行 |
| validateBeforeSearch | boolean | true | 否 | 查询前是否校验规则；开启且有规则时先展开全部字段再校验 |
| loading | boolean | false | 否 | 业务查询加载态：查询按钮转加载、重置/展开禁用、重复查询被拒绝 |
| disabled | boolean | false | 否 | 禁用整个查询区；XProps.disabled 优先（显式 false 可覆盖本 prop） |
| submitOnEnter | boolean | true | 否 | 单行文本/数字输入框 Enter 触发查询；不接管输入法组合、多行输入、选择器的 Enter |
| labelPlacement | 'left'\|'top' | undefined（内置默认 'top'） | 否 | 标签位置；XProps.labelPlacement 优先 |
| XProps | object | {} | 否 | 逃生舱：透传底层表单外观/行为属性；模型与规则由组件接管（XProps 中的 model/rules 被剔除），见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | object（完整模型副本） | 条件编辑或重置时发出完整查询条件的深副本 |
| update:expanded | boolean | 展开/收起时发出；校验隐藏字段前请求展开也会发出 |
| search | object（完整模型副本） | 通过校验后发出完整查询条件（含隐藏字段）；组件不执行 HTTP 请求 |
| reset | object（重置后模型副本） | 恢复模型并清除校验后触发；不自动触发 search |
| validation-error | 校验错误对象 | 查询校验失败时触发；不产生未处理的 Promise 拒绝 |

> 模型类事件载荷（update:modelValue / search / reset）为深副本（保留 Date 值），事件接收方修改载荷不影响组件状态。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| {field.key} | 字段自定义内容，原样转交内部表单（作用域 field/value/update 等，同 XForm）；actions 为保留名不可用作字段 key | renderField({ field, value, update }) |
| actions | 完全替换默认操作区；作用域提供 search/reset/expanded/toggle；自定义按钮需自行遵守 loading/disabled 状态 | renderActions({ search, reset, expanded, toggle }) |

## 命令式方法（expose）

| 方法 | 返回 | 说明 |
|------|------|------|
| search() | Promise\<boolean> | 触发查询；通过且发出 search 时 true，被拒绝/校验失败/竞态失效时 false |
| reset() | Promise\<void> | 恢复重置目标并清除校验；禁用状态下也可主动调用 |
| toggle() | void | 请求切换展开状态 |

## 默认行为与交互约定

### 布局与折叠

- 基于 XForm 渲染字段，下方为右对齐操作区（间距 8px），整体纵向间距 12px。
- 收起时只渲染前 N 个字段（N = max(1, floor(collapsedCount) 或 1)）；字段数 > N 才显示「展开/收起」按钮；折叠只影响展示，不删除隐藏字段的值，也不自动触发查询。
- 展开状态优先级：`expanded` prop ＞ 内部状态（初始化自 defaultExpanded）；切换时发出 update:expanded（受控模式须由外部回写）。
- 默认操作区：主色「查询」按钮（搜索图标）、默认「重置」按钮（旋转箭头图标）、可折叠时追加文字型「展开/收起」按钮（箭头图标随状态切换）。
- 内置表单外观默认：标签在上方、不预留校验反馈区（等价 showFeedback: false）；需要显示字段错误时经 XProps 显式开启。XProps 覆盖内置默认与 labelPlacement prop。
- 整区禁用生效值：XProps.disabled ?? disabled prop（XProps 显式传值优先，含 false）。

### 查询

- search 流程：loading / 整区禁用 / 校验进行中时直接拒绝（返回 false 不发事件）。
- validateBeforeSearch=true 且配置 rules：先请求展开全部字段（发出 update:expanded）、等待渲染完成后执行全字段校验；失败发出 validation-error、不发 search。
- 校验/等待期间模型变化、调用 reset 或组件卸载时，该次查询作废（不发出 search / validation-error）。
- 通过后发出 search，载荷为完整模型深副本（含折叠隐藏字段）。
- Enter 查询：仅当事件目标为单行文本类原生输入框（text/search/password/email/url/tel/number）且非输入法组合、非重复按键、未被 preventDefault、不在选择器（combobox）内时触发；触发时阻止默认行为并走 search 流程。原生表单 submit 事件同样被拦截转为查询。

### 重置

- 重置目标：resetValue prop ＞ 首次挂载时的模型深快照；恢复后发出 update:modelValue、清除校验状态、发出 reset；不自动查询。
- reset 会使进行中的查询校验作废；重置在禁用状态下仍可通过 expose 主动调用。
- 外部 modelValue 深度变化时同步到内部模型（深副本）。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（fields 结构复用 XForm 契约，为显式例外）。
- **P1 能力子集**：
  - 核心能力（各实现必须保证）：字段渲染与 v-model、查询/重置按钮与 search/reset 事件、折叠展开与 update:expanded、resetValue/初始快照重置、查询前校验与 validation-error、loading/disabled 状态约束、事件载荷深副本。
  - 可降级能力（缺失必须显式报告）：Enter 查询的目标识别细节（依赖 DOM 输入框类型判断）、校验期间竞态作废的精确时序、actions 作用域插槽、字段级插槽转交（依赖 XForm 对应能力）。
- 组件不请求业务接口；查询/重置后的数据获取由使用者在事件回调中实现。
- XForm 的可降级字段能力（地图选点、上传链路等）同样适用于本组件字段。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 6 个字段默认渲染 | 只显示前 4 个字段 + 查询/重置/展开按钮（右对齐） |
| 2 | 字段数 ≤ collapsedCount | 不渲染展开/收起按钮 |
| 3 | 点击展开 | 全部字段显示，发出 update:expanded(true)；隐藏字段的值保留 |
| 4 | 点击查询（无规则） | 发出 search，载荷为含隐藏字段的完整模型副本 |
| 5 | 编辑条件后修改 search 事件载荷对象 | 组件内部状态不受影响（载荷为深副本） |
| 6 | 配置 rules + 收起状态点击查询，校验失败 | 自动展开（update:expanded(true)）并校验，发出 validation-error，不发 search |
| 7 | validateBeforeSearch=false + 配置 rules | 不校验直接发出 search |
| 8 | loading=true | 查询按钮加载态，重置/展开禁用；调用 search() 返回 false |
| 9 | disabled=true 且 XProps.disabled=false | 查询区可用（XProps.disabled 显式值优先） |
| 10 | 点击重置（未传 resetValue） | 模型恢复首次挂载快照，发出 update:modelValue 与 reset，校验清除，不发 search |
| 11 | 传 resetValue={} 后点击重置 | 模型清空为 {} |
| 12 | 文本输入框内按 Enter | 触发查询流程；选择器/多行输入内 Enter 不触发；输入法组合中不触发 |
| 13 | submitOnEnter=false + Enter | 不触发查询 |
| 14 | 校验等待期间修改条件或调用 reset | 该次查询作废，不发出 search / validation-error |
| 15 | v-model:expanded 受控 + 点击展开 | 发出 update:expanded，展示状态跟随外部回写 |
| 16 | actions 插槽传入自定义按钮 | 默认操作区整体替换；作用域提供 search/reset/expanded/toggle |
| 17 | 默认校验失败场景 | 字段下方不预留反馈区（内置 showFeedback:false）；XProps.showFeedback=true 时显示 |
| 18 | 禁用状态下调用 expose reset() | 仍执行重置并发出 reset 事件 |

## 备注

- api.md 与源码一致。
- Enter 目标识别在基准实现中依赖原生输入框 type 与选择器样式类判断，属实现细节；契约约束「单行文本/数字输入框触发、选择器与多行不触发」行为。
- 查询防重与竞态作废基于请求序号 + 模型版本号实现，属实现细节；契约约束可观察的「旧查询不再发出事件」行为。