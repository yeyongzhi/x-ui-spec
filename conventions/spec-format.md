# spec.md / spec.json 格式规范

每个组件的契约由两份配套文件组成，内容必须一致：

- `spec.md`：人读契约，按固定模板书写。
- `spec.json`：机器可读契约，供生成 Skill「按数据填模板」和一致性校验使用。

## 一、spec.md 模板

```markdown
# X<组件名>

- 系列：pc
- 分级：P0 | P1
- 一句话定位：<语义定位>
- 参考实现：FrontCore src/components/ui/X<组件名>（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|

## 默认行为与交互约定

- 逐条列出，全部来自参考实现的可观察行为，不臆造。

## 能力边界

- XProps 内容跨库不一致（每份 spec 必须包含此条）。
- 其他降级/不支持项，显式声明。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
```

书写规则：

1. **只提炼可观察行为**：逐条对照参考实现源码验证；api.md 与源码不一致时以源码为准，并在备注中记录差异。
2. **禁止组件库专有 API 名**出现在契约正文（NProps、NButton、DataTableColumns 等）；只允许出现在「参考实现」注记。类型用语义化描述（如「列配置数组」而非 `DataTableColumns`）。
3. **枚举取舍原则**：语义可跨库映射的枚举值进契约；纯库特有的值（如 naive-ui 的 `tertiary`）不进契约，放 XProps 或画像备注。
4. 所有「不支持/降级」显式声明，禁止静默省略能力。

## 二、spec.json 字段字典

### 顶层字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | 组件名，`X` 前缀 PascalCase，须与目录名一致 |
| `series` | enum | 是 | `pc` \| `mobile` \| `map` |
| `tier` | enum | 是 | `P0` \| `P1` |
| `description` | string | 是 | 一句话语义定位 |
| `reference` | string | 是 | 参考实现路径注记（唯一允许出现库名的字段） |
| `props` | Prop[] | 是 | 语义 props，可为空数组 |
| `events` | Event[] | 是 | 契约事件（不含经 XProps 透传的底层事件），可为空数组 |
| `slots` | Slot[] | 是 | 插槽/内容入口，可为空数组 |
| `behaviors` | string[] | 是 | 默认行为与交互约定，逐条对应 spec.md |
| `boundaries` | string[] | 是 | 能力边界，必须包含 XProps 跨库不一致声明 |
| `acceptance` | Acceptance[] | 是 | 验收用例，至少 1 条 |
| `defaults` | object | 否 | 组件内置默认行为的数据化描述（默认透传属性、默认分页等），供生成直接取值 |
| `notes` | string[] | 否 | 备注：api.md 与源码的差异、待决策项等 |

### Prop

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | prop 名，camelCase；逃生舱固定 `XProps` |
| `type` | enum | 是 | `string` \| `number` \| `boolean` \| `enum` \| `object` \| `array` \| `function` \| `union` |
| `values` | string[] | type=enum 时必填 | 枚举合法值 |
| `of` | Prop 片段 | type=array/union 时必填 | 数组：`{ "type": <元素类型> }`；联合：`{ "types": [<类型或 "null">, ...] }` |
| `default` | any | 是 | 默认值；无默认用 `null`；未传跟随全局用哨兵 `"$global.componentSize"`；「未传即 undefined」用 `"$undefined"` |
| `required` | boolean | 是 | 是否必填 |
| `semantic` | string | 是 | 框架无关语义说明 |
| `model` | boolean | 否 | true 表示双向绑定值（Vue `v-model` / React 受控 `value`+`onChange`） |
| `escapeHatch` | boolean | 否 | true 表示逃生舱（仅 `XProps`），须为 object 类型 |

### Event

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | 事件名；双向绑定更新事件为 `update:modelValue` |
| `payload` | string | 是 | 载荷的语义描述（如 `NativeEvent`、`XSelectValue`、`none`） |
| `semantic` | string | 否 | 触发时机与条件 |

### Slot

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | 插槽名，默认插槽为 `default` |
| `semantic` | string | 是 | 内容语义 |
| `scopedProps` | string[] | 否 | 作用域插槽对外提供的字段名 |
| `reactEquivalent` | string | 否 | React 对应形态（`children` / render prop 名） |

### Acceptance

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | number | 是 | 从 1 递增，组件内唯一 |
| `scene` | string | 是 | 场景（输入/操作） |
| `expect` | string | 是 | 可观察的期望结果 |

## 三、跨框架通用转换规则

生成 Skill 按以下规则把契约转成目标框架形态（各画像可补充细节，不得违背）：

| 契约形态 | Vue 实现 | React 实现 |
|----------|----------|------------|
| `model: true` 的 prop + `update:modelValue` 事件 | `modelValue` prop + `v-model` | 受控 `value` prop + `onChange` 回调 |
| `default` 插槽 | `<slot />` | `children` |
| 具名插槽 | `<slot name="x" />` | render prop（如 `renderHeader`）或组件 prop，命名由画像定 |
| 作用域插槽 | slot props | render prop 的函数参数 |
| 契约事件（如 `refresh`） | `emit('refresh')` / `@refresh` | 回调 prop `onRefresh` |
| `XProps` | `v-bind` 合并透传 | 展开合并到目标组件（事件需显式处理，见画像） |

## 四、一致性要求

- spec.md 与 spec.json 的 props/events/slots/behaviors/boundaries/acceptance 条目必须一一对应。
- 校验脚本：`node scripts/validate-specs.mjs`（校验必填字段、类型、枚举合法性、acceptance id 连续性、XProps 边界声明存在性）。
- 修改契约时两份文件同步改，提交信息说明契约变更点。