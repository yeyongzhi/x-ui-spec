# XRadio

- 系列：pc
- 分级：P0
- 一句话定位：单选框组，options 驱动单选并统一双向绑定。
- 参考实现：FrontCore src/components/ui/XRadio（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | string \| number \| boolean \| null | null | 否 | 双向绑定值（`model: true`），当前选中项的 value；null 表示未选中 |
| options | array（选项配置） | [] | 否 | 选项数组，结构见下方数据契约 |
| disabled | boolean | false | 否 | 禁用整组；与 XProps.disabled 任一为真即禁用 |
| XProps | object | {} | 否 | 逃生舱：透传底层单选组属性（尺寸等），见 conventions/xprops.md |

### options 数据契约（结构属于契约）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| label | string | 是 | 选项显示文本 |
| value | string \| number \| boolean | 是 | 选项值，与 modelValue 类型对应 |
| disabled | boolean | 否 | 单独禁用该选项 |

> options 是组件语义 prop，其结构属于契约保证范围。其余 XProps 字段跟随目标库。

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | string \| number \| boolean \| null | 选中项变化时触发，载荷为该选项 value |

> 底层单选组的其他事件经 attrs 自动透传（Vue 中 `@xxx` 直接可用）或经 XProps 以回调形式传入，不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无契约插槽） | 选项内容由 options.label 文本渲染，不支持插槽自定义 | — |

## 默认行为与交互约定

- 按 options 顺序渲染单选框；选项横向排列、可换行，间距统一（基准 12px）。
- modelValue 等于某选项 value 时该项选中；点击其他选项后触发 update:modelValue（单选组内互斥）。
- **绑定值优先级（通用优先级的显式例外）**：`modelValue` ＞ `XProps.value`；XProps 中的值更新回调不会接到更新（绑定由组件接管）。
- 整组禁用取 `disabled` prop 与 `XProps.disabled` 的逻辑或：任一为真即整组禁用（XProps.disabled=false 不能解除 disabled prop 的禁用）。
- 选项级 disabled 单独禁用该选项，不影响其他选项。
- 其余 XProps 字段覆盖内置默认值（当前无内置默认属性）后透传底层单选组。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围；options 结构（label/value/disabled）为契约保证的数据结构。
- 不提供插槽与命令式方法（expose）；选项自定义渲染不在契约内。
- 按钮形态单选（按钮组外观）不在契约内，经 XProps 按目标库能力使用；胶囊按钮外观使用 XRadioBox、分段外观使用 XSegmented。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传入 options 默认渲染 | 按顺序渲染单选框，横向排列可换行，均未选中（modelValue 默认 null） |
| 2 | 点击某选项 | 触发 update:modelValue，载荷为该选项 value |
| 3 | 已有选中项时点击另一选项 | 载荷为新选项 value，组内互斥（旧项取消选中） |
| 4 | options 中某项 disabled=true | 该选项禁用，其余可正常选择 |
| 5 | disabled=true | 整组禁用，点击不触发更新 |
| 6 | disabled=false 且 XProps.disabled=true | 整组仍禁用（任一为真即禁用） |
| 7 | 同时传 modelValue 与 XProps.value | 选中状态以 modelValue 为准 |
| 8 | 选项 value 为 boolean | 可正常选中并回传 boolean 值 |

## 备注

- 参考实现内置默认透传属性为空对象，无额外默认行为；契约如实记录。