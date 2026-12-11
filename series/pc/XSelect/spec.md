# XSelect

- 系列：pc
- 分级：P0
- 一句话定位：下拉选择器，统一双向绑定、默认过滤/清空与选项溢出提示。
- 参考实现：FrontCore src/components/ui/XSelect（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | string \| number \| Array<string\|number> \| null | undefined（未绑定） | 否 | 双向绑定值（`model: true`）。null 是受控空值；不接受对象。多选时为数组 |
| XProps | object | {} | 否 | 逃生舱：透传底层选择器属性（options、placeholder、multiple、filterable、disabled 等），见 conventions/xprops.md |

### options 数据契约（经 XProps 传入，但结构属于契约）

选项数组是跨库一致的数据结构，各实现负责映射到目标库格式：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| label | string \| 渲染函数 | 是 | 选项显示内容；函数形式保持目标库原生渲染 |
| value | string \| number | 是 | 选项值，与 modelValue 类型对应 |
| disabled | boolean | 否 | 禁用该选项 |

> options 经 XProps 传入是基准实现的形态；其**结构**（label/value/disabled）属于契约保证范围，是 XProps 跨库边界的一个显式例外。其余 XProps 字段（placeholder、multiple 等常用字段语义相近但命名/行为跟随目标库）不在一致性保证内。

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | 新值（string \| number \| Array<string\|number> \| null） | 选中值变化时触发，双向绑定更新事件 |

> 其余底层事件（focus/blur/clear 等）经 XProps 以回调形式传入（如 `XProps: { onFocus }`），不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无契约插槽） | 选项自定义渲染经 XProps 的渲染函数字段传入 | render prop（由画像定名） |

## 默认行为与交互约定

- 组件占满父容器宽度（100%）。
- 内置默认：可清空（clearable）、可关键字过滤（filterable），均可被 XProps 同名字段覆盖。
- **绑定值优先级（通用优先级的显式例外）**：`modelValue` ＞ `XProps.value`。未传 modelValue 时回退到 XProps.value（兼容旧写法）；XProps 中的值更新回调会被拦截转发为 update:modelValue，同时原回调仍被调用。
- 值更新回调支持单函数或函数数组，完整转发 `(value, option)` 两个参数；多选时 option 为选项数组。
- **选项溢出提示**：按选择器实际宽度测量选项文本，文本超出可用宽度（宽度减去内边距/滚动条/状态图标预留）时，悬停该选项以 Tooltip 展示完整内容；未超出则原样渲染。容器宽度变化后自动重新测量。
- label 为渲染函数形式的选项不做溢出测量，保持原生渲染。
- 外部经 XProps 传入自定义选项渲染函数时，以外部实现为准（内置溢出提示不生效）。
- 清空后值为 null（受控空值）。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（options 结构为显式例外，见上）。
- 溢出提示依赖 DOM 文本测量（canvas measureText / ResizeObserver），非 DOM 环境（SSR 首屏、小程序）不可用，实现可降级为不提示，须显式报告。
- 选项分组、远程搜索、异步加载等能力不在契约内，经 XProps 按目标库能力使用。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传入 options + v-model 选中某项 | 触发 update:modelValue，载荷为该选项 value |
| 2 | 同时传 modelValue 与 XProps.value | 显示 modelValue 的值（modelValue 优先） |
| 3 | 仅传 XProps.value + 值更新回调（旧写法） | 正常受控显示；选择后原回调被调用且参数为 (value, option) |
| 4 | 默认渲染后输入关键字 | 选项按关键字过滤（内置 filterable） |
| 5 | XProps.filterable=false | 过滤关闭 |
| 6 | 选中后点击清空 | 值为 null，触发 update:modelValue(null) |
| 7 | 选项文本超出选择器宽度 | 悬停该选项出现 Tooltip 展示完整文本 |
| 8 | 选项文本未超出宽度 | 无 Tooltip，原样渲染 |
| 9 | 容器宽度变化使原本溢出的选项不再溢出 | Tooltip 不再出现（自动重测） |
| 10 | XProps 传入自定义选项渲染函数 | 以内置外的自定义渲染为准，无内置溢出 Tooltip |
| 11 | 多选模式选择两项 | update:modelValue 载荷为数组，option 参数为选项数组 |
| 12 | 值更新回调传函数数组 | 每个回调都被调用且参数完整 |

## 备注

- 溢出测量的预留宽度基准实现为「选择器宽度 − 48px」，属实现细节，契约只约束「按实际宽度判断溢出」的行为。