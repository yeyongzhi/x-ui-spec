# XRadioBox

- 系列：pc
- 分级：P0
- 一句话定位：胶囊按钮式单选组，原生实现，适合轻量筛选。
- 参考实现：FrontCore src/components/ui/XRadioBox（vue + naive-ui，组件本体为原生元素实现，仅取用主题色变量）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | string \| number | undefined（未选中） | 否 | 双向绑定值（`model: true`），当前选中项 value；未传/未匹配时无选中项 |
| options | array（选项配置） | [] | 否 | 选项数组，结构见下方数据契约 |
| size | 'small'\|'medium'\|'large' | 'medium' | 否 | 尺寸，控制选项内边距与字号（固定值，不跟随全局尺寸） |
| block | boolean | false | 否 | 是否撑满父容器宽度；开启后各选项等分宽度 |
| disabled | boolean | false | 否 | 整组禁用 |
| XProps | object | {} | 否 | 逃生舱：本组件无底层库组件，XProps 当前不产生任何效果（保留统一契约），见 conventions/xprops.md |

### options 数据契约（结构属于契约）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| label | string | 是 | 选项显示文本 |
| value | string \| number | 是 | 选项值，与 modelValue 类型对应 |
| disabled | boolean | 否 | 单独禁用该选项 |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | string \| number | 选中值变化时触发 |
| change | string \| number | 与 update:modelValue 同时触发，载荷相同 |

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无契约插槽） | 选项内容由 options.label 文本渲染 | — |

## 默认行为与交互约定

- 选项渲染为胶囊形按钮（圆角全径、无边框），横向排列，间距统一（基准 8px）。
- 选中项使用主题主色背景 + 白色文字；未选中项使用主题动作色浅底 + 次级文字色，悬停时文字色加深；随明暗主题自动适配。
- 点击未选中的可用选项：先触发 update:modelValue，再触发 change，载荷均为该选项 value。
- 点击当前已选中项、整组禁用或选项禁用时，不触发任何事件。
- disabled=true 时整组不可交互并降低透明度（基准 60%）；禁用选项自身透明度更低（基准 50%）且指针为禁用样式。
- 语义上为单选组（radiogroup / radio 角色），选中项带选中态无障碍标记。
- 尺寸只影响内边距与字号：small/medium/large 逐级增大；block 开启时容器占满宽度、各选项等分。
- 无底层库组件，XProps 不参与合并、不产生效果。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围；本组件参考实现为原生元素、无底层库组件，XProps 当前无透传目标（保留逃生舱以维持统一契约，未来接入底层实现时生效）。
- 不提供插槽、命令式方法（expose）与图标选项；需要图标分段选择时使用 XSegmented。
- 不支持取消选中（点击已选中项无操作），无「清空为未选中」入口。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传入 options 默认渲染 | 胶囊按钮横向排列，均未选中（modelValue 默认 undefined） |
| 2 | 点击某未选中选项 | 依次触发 update:modelValue 与 change，载荷为该选项 value |
| 3 | 再次点击当前已选中项 | 不触发任何事件，选中状态不变 |
| 4 | 选中项与未选中项外观 | 选中项主题主色背景白字；未选中项动作色浅底，随明暗主题适配 |
| 5 | options 中某项 disabled=true，点击该项 | 不触发事件；该项呈禁用样式 |
| 6 | disabled=true | 整组不可交互、透明度降低，点击不触发事件 |
| 7 | block=true | 容器占满父宽度，各选项等分宽度 |
| 8 | size="small" / "large" | 选项内边距与字号相应变小/变大，默认 medium |
| 9 | 传入 XProps 任意字段 | 不产生效果（无底层透传目标），组件行为不变 |

## 备注

- api.md 与源码一致。api.md 提到「适合移动端」，本契约仍归 pc 系列（系列归属由仓库划分决定）。
- 尺寸内边距/字号的具体像素值属实现细节（基准为 Tailwind 类），契约只约束三档递增行为。