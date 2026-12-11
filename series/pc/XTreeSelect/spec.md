# XTreeSelect

- 系列：pc
- 分级：P0
- 一句话定位：树形选择器，统一双向绑定与默认过滤/清空，用于组织/区域等树数据。
- 参考实现：FrontCore src/components/ui/XTreeSelect（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | string \| number \| Array<string\|number> \| null | undefined（未绑定） | 否 | 双向绑定值（`model: true`），对应节点 key；多选为 key 数组；null 是受控空值 |
| XProps | object | {} | 否 | 逃生舱：透传底层树选择器属性（options、multiple、checkable、cascade、异步加载、placeholder、disabled、loading 等），见 conventions/xprops.md |

### options 数据契约（经 XProps 传入，但结构属于契约）

树节点数组是跨库一致的数据结构，各实现负责映射到目标库格式：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| key | string \| number | 是 | 节点唯一标识，与 modelValue 类型对应 |
| label | string | 是 | 节点显示文本 |
| children | array（同结构节点） | 否 | 子节点列表，构成层级 |
| disabled | boolean | 否 | 禁用该节点 |

> options 经 XProps 传入是基准实现的形态；其**结构**（key/label/children/disabled）属于契约保证范围，是 XProps 跨库边界的一个显式例外。字段重命名（keyField/labelField 等）、勾选/级联策略、异步加载等其余 XProps 字段跟随目标库，不在一致性保证内。

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | 新值（string \| number \| Array<string\|number> \| null） | 选择变化时触发；单次底层更新只发出一次 |

> XProps 中的值更新回调被拦截转发后仍会被调用（两种命名形式均支持，支持函数数组），完整接收 `(value, option, meta)` 三参数；option 为选中节点（多选为节点数组，可能含 null 项），meta 为操作元信息（操作类型及对应节点，结构跟随目标库）。其余底层事件与异步加载回调经 XProps 传入，不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （动态透传） | 使用者传入的所有插槽按底层同名插槽原样透传（如空态插槽），作用域参数保留；插槽名集合跟随目标库 | render prop（由画像定名） |

## 默认行为与交互约定

- 组件占满父容器宽度（100%）。
- 内置默认：可清空（clearable）、可关键字过滤（filterable），均可被 XProps 同名字段覆盖。
- **绑定值优先级（通用优先级的显式例外）**：`modelValue` ＞ `XProps.value`；显式传入的 modelValue（包括 null）优先生效，未传时回退到 XProps.value（兼容旧写法）。
- 值更新回调被拦截转发为 update:modelValue，同时原回调仍被调用；支持单函数或函数数组，参数完整转发 `(value, option, meta)`。
- 多选值为节点 key 数组；勾选（checkable）、级联（cascade）、勾选策略等行为遵循 XProps 配置，组件不在模式切换时擅自修改业务值，调用方应同步单选/多选模型形状。
- 清空后值为 null（受控空值）。
- 插槽按使用者传入的名称与作用域原样透传底层。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（options 结构为显式例外，见上）。
- 勾选、级联勾选策略、异步加载（onLoad）、虚拟滚动、字段重命名等能力不在契约内，经 XProps 按目标库能力使用。
- 插槽名集合跟随目标库，跨库不保证同名插槽存在。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传入 options 树 + v-model 选择叶子节点 | 触发 update:modelValue，载荷为该节点 key |
| 2 | 同时传 modelValue 与 XProps.value | 显示 modelValue 的值（modelValue 优先，含 null） |
| 3 | 仅传 XProps.value + 值更新回调（旧写法） | 正常受控显示；选择后原回调被调用且参数为 (value, option, meta) |
| 4 | 默认渲染后输入关键字 | 树节点按关键字过滤（内置 filterable） |
| 5 | XProps.filterable=false | 过滤关闭 |
| 6 | 选中后点击清空 | 值为 null，触发 update:modelValue(null) |
| 7 | 多选+勾选模式（经 XProps）勾选两个节点 | update:modelValue 载荷为 key 数组 |
| 8 | 单选/多选模式切换 | 组件不改写业务值，模型形状由调用方同步 |
| 9 | 值更新回调传函数数组（两种命名形式） | 每个回调都被调用且参数完整，update:modelValue 只发出一次 |
| 10 | 传入空态等底层支持的具名插槽 | 内容按同名插槽透传，作用域参数保留 |

## 备注

- api.md 与源码一致。meta 的内部结构（操作类型、节点）跟随目标库，契约只保证参数完整转发。