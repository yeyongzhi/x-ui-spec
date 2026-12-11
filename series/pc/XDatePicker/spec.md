# XDatePicker

- 系列：pc
- 分级：P0
- 一句话定位：日期选择器，统一双向绑定、按类型的默认操作按钮与快捷预设侧栏。
- 参考实现：FrontCore src/components/ui/XDatePicker（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | number \| [number, number] \| null | undefined（未绑定） | 否 | 双向绑定值（`model: true`），毫秒时间戳；范围类型为起止时间戳对；null 是受控空值 |
| quickPresets | array（预设 key 字符串） | undefined（展示当前类型全部默认预设） | 否 | 指定显示的快捷预设 key 列表，顺序即渲染顺序；空数组隐藏所有预设；未知 key 忽略 |
| XProps | object | {} | 否 | 逃生舱：透传底层日期选择器属性（type、format、disabled、actions、placeholder 等），见 conventions/xprops.md |

### 选择类型（经 XProps.type 传入，枚举语义属于契约）

`date`（默认）、`datetime`、`week`、`month`、`year`、`quarter` 及对应范围类型 `daterange`、`datetimerange`、`monthrange`、`yearrange`、`quarterrange`。类型决定默认操作按钮与默认预设集合。

### 快捷预设 key 数据契约（结构属于契约）

预设 key → 显示文案 → 取值规则（点击时相对当前时间动态计算）：

| 适用类型 | key（文案） |
|----------|------------|
| date | today（今天）、yesterday（昨天）、weekAgo（一周前）、monthAgo（一个月前），取对应日 00:00 |
| datetime | now（此刻）、todayStart（今天 00:00）、yesterdayStart（昨天 00:00） |
| week | thisWeek（本周）、lastWeek（上周）、twoWeeksAgo（两周前），取周起点 |
| month | thisMonth（本月）、lastMonth（上月）、threeMonthsAgo（三个月前）、halfYearAgo（半年前），取月起点 |
| year | thisYear（今年）、lastYear（去年）、twoYearsAgo（前年），取年起点 |
| quarter | thisQuarter（本季度）、lastQuarter（上季度）、twoQuartersAgo（两季度前），取季度起点 |
| daterange | today（今日）、thisWeek（本周）、lastWeek（上周）、thisMonth（本月）、lastMonth（上月）、thisYear（本年）、lastYear（上年），取整段起止 |
| datetimerange | last30Minutes（30min）、last1Hour（1h）为「当前时刻往前推 N 分钟至今」；另含 daterange 的全部 key |
| monthrange | last3Months（近三个月）、last6Months（近半年）为往前推 N 个月至本月起点；thisYear（本年）、lastYear（上年）为整年月份区间 |
| yearrange | last2Years（近两年）、last3Years（近三年）、last5Years（近五年），为往前推 N−1 年至今年起点 |
| quarterrange | thisYear（本年）、lastYear（上年），取整年起止 |

> 预设集合与 key 命名属于契约保证范围（quickPresets 为语义 prop）；具体文案与取值公式以 defaults.presets 为准。

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | number \| [number, number] \| null | 值提交时触发（面板确认/无确认类型点选/清空/无确认模式下点预设）；单次提交只发出一次 |

> XProps 中的值更新回调被拦截转发后仍会被调用，完整接收 `(value, formattedValue)`；面板显隐更新回调同样被拦截转发（内部维护显隐状态后调用原回调），两种命名形式均支持函数数组。其余底层事件（focus/blur/clear 等）经 XProps 以回调形式传入，不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无契约插槽） | 面板底部（footer）插槽被组件占用渲染预设侧栏，使用者不可覆盖 | — |

## 默认行为与交互约定

### 属性合并

- 组件占满父容器宽度（100%）。
- 内置默认：可清空（clearable），可被 XProps 同名字段覆盖。
- **绑定值优先级（通用优先级的显式例外）**：`modelValue` ＞ `XProps.value`；未传 modelValue 时回退 XProps.value。
- **操作按钮**：XProps.actions 显式传入时优先（包括显式 null，表示不渲染操作区，不回退默认）；未传时按类型取默认：date→无操作区；datetime/daterange/datetimerange/monthrange/yearrange/quarterrange→清除+确认；month/year/quarter/week→仅确认。
- **范围占位符**：XProps.placeholder 传数组时拆为起止占位符；显式的 startPlaceholder/endPlaceholder 优先于数组对应项。
- 选择类型未传时默认 date。

### 草稿值与提交（通用「透传即生效」的显式例外）

- 面板内部维护草稿值：面板打开期间预设/点选可先更新草稿，不立即影响外部绑定；只有底层触发值提交（确认按钮或无确认类型的点选）才发出 update:modelValue。
- 面板关闭时草稿丢弃、恢复为已提交值；外部绑定值变化在面板关闭状态下同步到显示。
- 面板显隐由组件内部接管（初始关闭，可经 XProps.show 受控）；显隐变化会调用 XProps 中的显隐更新回调（支持函数数组）。

### 快捷预设侧栏

- 预设渲染在面板左侧竖排侧栏（右侧分隔线），按钮为小号文字型主色按钮；无预设时侧栏不渲染。
- quickPresets 未传 → 当前类型全部默认预设；传数组 → 按传入 key 顺序过滤（未知 key 忽略）；空数组 → 隐藏全部。
- 当前操作按钮含「确认」时：点击预设只更新面板草稿值，等确认后才提交。
- 无「确认」时（如 date 默认无操作区）：点击预设立即提交（与点选同一事件路径，formattedValue 按生效格式生成）并关闭面板。
- 预设取值在点击时动态计算，始终相对当前时间。
- 格式化值优先取 XProps.valueFormat，其次 XProps.format，最后按类型默认（含 time→yyyy-MM-dd HH:mm:ss、year→yyyy、month→yyyy-MM、其余→yyyy-MM-dd）。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（选择类型枚举与预设 key 集合为显式例外，属于契约）。
- 预设侧栏布局在基准实现中依赖对底层面板布局的样式覆写；其他实现可按画像降级为面板底部/顶部预设区，但预设行为（草稿/提交规则）必须保证，降级须显式报告。
- 禁用日期、面板自定义渲染、时区处理等能力不在契约内，经 XProps 按目标库能力使用。
- 组件不处理字符串日期输入，模型统一为毫秒时间戳。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 默认渲染（date）点选某日 | 立即触发 update:modelValue，载荷为该日 00:00 时间戳；无操作按钮区 |
| 2 | type=datetime 面板选择后点确认 | 确认后触发 update:modelValue；确认前外部值不变 |
| 3 | 同时传 modelValue 与 XProps.value | 显示 modelValue 的值（modelValue 优先，含 null） |
| 4 | 仅传 XProps.value + 值更新回调（旧写法） | 正常受控显示；提交后原回调被调用且参数为 (value, formattedValue) |
| 5 | 点击清空 | 值为 null，触发 update:modelValue(null) |
| 6 | date 类型点击「今天」预设 | 立即提交今日 00:00 并关闭面板（无确认按钮） |
| 7 | daterange 类型点击「本月」预设后点确认 | 点击预设仅更新面板显示，确认后 update:modelValue 载荷为本月起止时间戳对 |
| 8 | 有确认按钮时点预设后直接关闭面板（不确认） | 外部值不变，重新打开面板恢复已提交值 |
| 9 | quickPresets=['last1Hour','last30Minutes'] + datetimerange | 侧栏按传入顺序只渲染 1h、30min 两项 |
| 10 | quickPresets=[] | 预设侧栏不渲染 |
| 11 | quickPresets 含未知 key | 未知 key 忽略，其余按序渲染 |
| 12 | XProps.actions=null | 不渲染操作按钮区（不回退类型默认） |
| 13 | XProps.placeholder=['开始','结束'] + daterange | 起止输入框分别显示「开始」「结束」；显式 startPlaceholder 优先 |
| 14 | XProps.show 受控 + 显隐更新回调 | 显隐跟随传入值；变化时原回调被调用（支持函数数组） |
| 15 | datetimerange 点击 30min 预设（有确认） | 草稿为 [当前−30分钟, 当前]，确认后提交 |
| 16 | 面板打开时外部 modelValue 变化 | 面板内草稿不被外部覆盖；关闭后显示同步为新值 |

## 备注

- api.md 称「统一最小宽度」，源码仅设置宽度 100%，无最小宽度约束；契约以源码为准。
- api.md 的 type 常用值只列了 4 种，源码支持全部 11 种类型（含 week/quarter/monthrange/yearrange/quarterrange）；契约按源码收录。
- 预设侧栏的位置覆写依赖基准库面板的网格布局类名，属实现细节；契约约束「预设竖排侧栏 + 草稿/提交规则」行为，布局形态允许按画像降级。
- 格式化值内部把 yyyy/dd 记法转换为日期库大写记法后格式化，属实现细节。