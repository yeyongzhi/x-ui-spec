# XInput

- 系列：pc
- 分级：P0
- 一句话定位：文本输入框，统一双向绑定、默认清空与空值规范化。
- 参考实现：FrontCore src/components/ui/XInput（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | string \| number \| [string, string] \| null | undefined（未绑定） | 否 | 双向绑定值（`model: true`）。数字按文本显示；成对文本用于双输入框模式；null 是受控空值 |
| XProps | object | {} | 否 | 逃生舱：透传底层输入框属性（placeholder、type、disabled、maxlength 等），见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | 规范化后的值（string \| [string, string]） | 输入/清空后触发；底层输出 null 时统一规范化为空字符串；单次底层更新只发出一次 |

> 其余底层事件（focus/blur/clear/keydown 等）经 XProps 以回调形式传入（如 `XProps: { onFocus }`），不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| prefix | 输入框头部内容，仅在传入时透传给底层同名插槽 | renderPrefix |
| suffix | 输入框尾部内容，仅在传入时透传给底层同名插槽 | renderSuffix |

## 默认行为与交互约定

- 组件占满父容器宽度（100%）。
- 内置默认：可清空（clearable），可被 XProps 同名字段覆盖。
- **绑定值优先级（通用优先级的显式例外）**：`modelValue` ＞ `XProps.value`。未传 modelValue 时回退到 XProps.value（兼容旧写法）；数字类型的 modelValue 转为字符串后交给底层显示。
- XProps 中的值更新回调被拦截转发为 update:modelValue，同时原回调仍被调用；两种回调命名形式均支持，且支持单函数或函数数组。
- 值更新回调完整接收 `(规范化后的值, 更新元信息)` 两个参数；元信息结构跟随目标库（含更新来源标记）。
- 底层输出 null 时，update:modelValue 与外部回调收到的都是空字符串 `''`。
- prefix/suffix 插槽仅在使用者传入时才向底层转发，不传则不占用底层插槽。
- 其余 XProps 字段覆盖内置默认值后整体透传底层输入框。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 输入模式（textarea、password、成对输入等）、字数统计、自动尺寸等能力不在契约内，经 XProps 按目标库能力使用。
- 更新元信息（meta）的内部结构跟随目标库，契约只保证回调参数完整转发。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | v-model 绑定后输入文本 | 触发 update:modelValue，载荷为输入文本 |
| 2 | modelValue 传数字 123 | 输入框显示文本 "123" |
| 3 | 点击清空 | 触发 update:modelValue('')（null 规范化为空串） |
| 4 | 同时传 modelValue 与 XProps.value | 显示 modelValue 的值（modelValue 优先） |
| 5 | 仅传 XProps.value + 值更新回调（旧写法） | 正常受控显示；输入后原回调被调用且参数为 (规范化值, meta) |
| 6 | 默认渲染 | 出现清空入口（内置 clearable）；XProps.clearable=false 时关闭 |
| 7 | 值更新回调传函数数组（两种命名形式各一组） | 每个回调都被调用且参数完整，update:modelValue 只发出一次 |
| 8 | 传入 prefix/suffix 插槽 | 内容渲染在输入框头部/尾部；不传则不渲染 |
| 9 | 放入固定宽度容器 | 输入框占满容器宽度（100%） |

## 备注

- 参考实现 api.md 称「统一最小宽度」，源码仅设置宽度 100%，无最小宽度约束；契约以源码为准。
- modelValue 类型中的 number 仅为兼容输入（显示时转字符串），输出值不含 number。