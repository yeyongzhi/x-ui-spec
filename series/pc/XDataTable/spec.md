# XDataTable

- 系列：pc
- 分级：P1
- 一句话定位：数据表格，统一标题/总数/工具栏（刷新、导出、列筛选）、分页、空态与加载态。
- 参考实现：FrontCore src/components/ui/XDataTable（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| columns | array（列配置） | — | 是 | 表格列配置，结构见下方数据契约 |
| data | array（行对象） | [] | 否 | 表格数据，每行为普通对象，按列 key 取值 |
| title | string | '' | 否 | 表格标题文本，优先级低于 header 插槽 |
| columnFilter | boolean | true | 否 | 是否开启列筛选（头部右侧列可见性切换按钮） |
| tableRefresh | boolean | true | 否 | 是否显示刷新按钮（头部右侧） |
| tableExport | boolean | false | 否 | 是否显示导出按钮（头部右侧） |
| pagination | object \| false | {} | 否 | 分页配置；默认启用分页，传 false 禁用 |
| showTotal | boolean | true | 否 | 是否在标题右侧显示数据总数（格式：共 N 条） |
| total | number | undefined | 否 | 手动指定显示的总数（服务端分页场景）；不传取最终生效数据的行数 |
| XProps | object | {} | 否 | 逃生舱：透传底层表格属性（rowKey、loading、行选择回调等），见 conventions/xprops.md |

### columns 数据契约（结构属于契约，渲染函数形态由画像定）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| key | string | 否* | 列标识，取行数据字段名；列筛选/导出依赖 key |
| title | string \| 渲染函数 | 是 | 列头显示内容 |
| width | number | 否 | 固定列宽（px），优先级最高 |
| minWidth | number | 否 | 最小列宽（px），优先于自动计算 |
| type | enum（功能列标记） | 否 | 功能列：selection（多选）/ expand（展开）/ index（序号）；功能列不参与列筛选、永不被筛掉 |
| render | 渲染函数 | 否 | 自定义单元格渲染（跨框架形态差异见画像，P1 可降级项） |

> *无 key 的普通列不参与导出；key 与 title 均缺失的列无法被列筛选标识。

### pagination 数据契约

| 字段 | 类型 | 说明 |
|------|------|------|
| page | number | 当前页码（受控） |
| pageSize | number | 每页条数 |
| itemCount | number | 总条数（服务端分页） |
| showSizePicker | boolean | 是否显示每页条数选择器（内置默认 true） |
| pageSizes | number[] | 每页条数候选（内置默认 [10, 20, 50]） |

> 其余分页字段跟随目标库，经 XProps.pagination 或本 prop 传入，不在契约保证内。

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| refresh | 无 | 点击刷新图标触发（需 tableRefresh 开启）；数据刷新由使用者实现 |
| export | 无 | 点击导出图标且使用者绑定了该事件时触发，此时不执行默认导出 |

> 分页变化（页码/每页条数）、行选择等底层事件经 XProps 以回调形式传入，不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| header | 头部左侧区域，传入时替代 title；总数与工具按钮仍渲染 | renderHeader |
| header-extra | 标题附加区（标题/总数之后、右侧操作区之前），作用域提供 total 与 data | renderHeaderExtra({ total, data }) |
| operator | 头部右侧自定义操作区，渲染在内置工具图标左侧 | renderOperator |
| empty | 自定义空状态；不传用内置空态组件显示「暂无数据」 | renderEmpty |
| loading | 自定义加载状态；不传用内置加载组件（无文案） | renderLoading |

## 默认行为与交互约定

### 属性合并

- `XProps.columns` / `XProps.data` 覆盖同名语义 prop；列筛选、总数、默认导出均基于**最终生效**的列与数据。
- `XProps.pagination` ＞ `pagination` prop ＞ 内置默认分页。
- `XProps.scrollX` 优先于自动计算的总列宽。
- 其余 XProps 字段覆盖内置默认值。

### 内置默认

- 表格带边框、单元格分隔线关闭（等价 bordered: true, singleLine: false）。
- 默认按服务端分页模式工作（等价 remote: true）：本地分页需显式关闭（经 XProps）。
- 空值单元格（null/undefined）显示 `-`；0、false、空字符串保持原值；复杂值（对象等）转为文本。可经 XProps 的单元格渲染字段覆盖。
- 默认分页：显示每页条数选择器，候选 [10, 20, 50]。

### 头部与总数

- 头部区域在「任一头部插槽存在 / title 非空 / 任一工具按钮开启」时渲染，否则整体不渲染。
- 总数优先取 total prop，未传取最终生效数据的行数；showTotal 关闭时不显示。
- header 插槽存在时替代 title 文本；标题与总数保持单行，标题附加区使用剩余空间，右侧操作区固定宽度。
- 工具按钮关闭时对应图标及其 Tooltip 整体不渲染。

### 列宽与横向滚动

- 表头标题单行不折行。
- 未配置 width/minWidth 的列自动计算最小列宽：按列头文本与单元格原始内容估算显示宽度（中文按双宽字符计），结果限制在 96–320px。
- 总列宽（各列最小宽度之和）交给底层横向滚动管理，固定表头与表体共用同一套列宽；超出容器时表格区域横向滚动。
- 显式 width/minWidth/XProps.scrollX 优先于自动计算。

### 列筛选

- 列标识优先取 key，其次取 title；功能列（type 标记）不出现在筛选面板、永不被筛掉。
- 至少保留一列可见：仅剩一列时不允许再隐藏。
- 全选切换：当前全选 → 仅保留第一列；非全选 → 全部显示。
- columns 源数据变化时重置为全部可见。

### 导出

- 使用者绑定 export 事件 → 只触发事件，不执行默认下载。
- 未绑定 → 默认将当前**可见且有 key** 的列导出为 xlsx 文件：列头取 title（无 title 用 key），null/undefined 单元格导出为空字符串，文件名为 `{title || '导出数据'}.xlsx`。

### 弹性高度

- 使用者开启弹性高度模式（经 XProps，基准为 flexHeight: true）并提供明确高度的纵向 Flex 父容器时：标题固定、表格填充剩余高度、表体内部滚动、分页固定底部。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（columns/pagination 的契约字段为显式例外）。
- **P1 能力子集**：
  - 核心能力（各实现必须保证）：columns/data 渲染、标题/总数、分页、空态/加载态、空值单元格 `-`、refresh/export 事件、列筛选。
  - 可降级能力（缺失必须显式报告）：单元格/列头渲染函数（跨框架形态差异大）、默认 xlsx 导出（依赖第三方库）、自动列宽估算、弹性高度模式、功能列（selection/expand/index）。
- 服务端分页的数据获取由使用者负责，组件不发起请求。
- 树形数据、虚拟滚动、拖拽排序等不在契约内，经 XProps 按目标库能力使用。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传 columns + data 默认渲染 | 表格渲染数据，带边框，空值单元格显示 `-`，0/false/空串保持原值 |
| 2 | title="设备台账" | 头部显示标题，右侧显示「共 N 条」（N=data.length） |
| 3 | 传 total=100 且 data 仅 10 行 | 总数显示 100 |
| 4 | showTotal=false | 不显示总数 |
| 5 | header 插槽 + title 同时传 | 显示插槽内容，title 不显示；工具按钮仍在右侧 |
| 6 | 点击刷新图标 | 触发 refresh 事件 |
| 7 | tableRefresh=false | 刷新图标及其 Tooltip 不渲染 |
| 8 | 绑定 export 事件后点击导出 | 只触发 export 事件，不下载文件 |
| 9 | 未绑定 export，tableExport=true，点击导出 | 下载 xlsx，含可见列，文件名为 {title}.xlsx |
| 10 | 列筛选面板隐藏某列 | 该列从表格消失；仅剩一列时无法再隐藏 |
| 11 | 全选状态下点击全选切换 | 仅保留第一列可见 |
| 12 | columns 源数据变化 | 列筛选重置为全部可见 |
| 13 | 含 selection 功能列 | 功能列不出现在筛选面板且永不被筛掉 |
| 14 | pagination=false | 分页不渲染 |
| 15 | 默认分页 | 显示每页条数选择器，候选 [10, 20, 50] |
| 16 | XProps.pagination 传对象 | 覆盖 pagination prop 与内置默认 |
| 17 | XProps.data 覆盖 data prop | 表格、总数、默认导出均基于 XProps.data |
| 18 | 数据为空 | 显示内置空态「暂无数据」；empty 插槽传入时以插槽为准 |
| 19 | XProps.loading=true | 显示内置加载态；loading 插槽传入时以插槽为准 |
| 20 | 列未配置宽度且内容超宽 | 自动计算最小列宽（96–320px），表格区域横向滚动，表头不折行 |

## 备注

- 参考实现 api.md 称空态文案「有标题时显示暂无{title}数据」，与源码不符：源码恒显示「暂无数据」。契约以源码为准。
- header-extra 作用域的 data 为语义 prop 的原始数据（非 XProps.data 覆盖后的数据），基准实现如此；生成实现保持一致。
- 自动列宽的估算公式（字符宽度 ×7 + 32）属实现细节，契约只约束「按内容估算、限制 96–320px」的行为。