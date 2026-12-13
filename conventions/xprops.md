# XProps 逃生舱契约

`XProps` 是所有 X 组件统一的**底层属性透传逃生舱**，替代现有实现中的 `NProps`。

## 语义定义

> `XProps`：透传给底层组件库原生组件的属性对象。

- 契约层（spec）只定义「有这么一个 object 类型的逃生舱」，**不定义其内部字段**。
- 各实现自行解释透传目标：vue+naive → NButton / NSelect / NDataTable…；vue+element → ElButton…；react+antd → antd Button…。
- 类型上，各实现将 `XProps` 声明为目标库对应组件 Props 的 Partial（如 `Partial<ButtonProps>`）。

## 合并优先级

统一规则（沿用现有 XButton 行为）：

```
XProps.xxx ＞ 语义 prop ＞ 组件内置默认值 / 全局默认
```

示例：

- 尺寸：`XProps.size` ＞ `size` prop ＞ 全局组件尺寸（`$global.componentSize`）。
- 类型：`XProps.type` ＞ `type` prop ＞ 内置默认 `'default'`。
- 内置默认值（如 XSelect 的 `clearable: true, filterable: true`）可被 `XProps` 同名字段覆盖。

**例外必须显式声明**：个别组件对特定字段有特殊合并规则（如 XSelect 的 `value` 由 `modelValue` 优先、`renderOption` 外部传入优先于内置溢出 Tooltip），必须写进该组件 spec 的「默认行为与交互约定」，不允许隐式偏离通用优先级。

## 跨库边界（必须在每份 spec 显式声明）

- **`XProps` 内部属性跟随目标组件库，不属于跨库一致性保证范围。**
- 换库后 `XProps` 内容需要按新库 API 重写；生成 Skill 的契约覆盖矩阵不对 `XProps` 内部字段做一致性承诺。
- spec 的「能力边界」一节必须包含这条声明（spec.json 中体现为 `boundaries` 字段）。

## 事件透传

事件如何进入底层组件由各 adapter 画像决定，契约不统一规定实现方式：

- **Vue**：未声明为 emits 的原生事件经 attrs 自动透传（`v-on` 直接可用）；或按组件设计通过 `XProps` 以 `onXxx` 形式传入。每个组件的实际方式以参考实现为准，写入画像。
- **React**：无 attrs 自动透传机制，需要显式处理（展开到目标组件或转换为回调 prop），规则写在 react 画像中。

## 双向绑定写法推荐（Vue 组合，2026-12-12 定）

- **新代码一律使用 `v-model`**（`modelValue` / `update:modelValue`）。
- XProps 中的 `value` / `onChange` / `'onUpdate:modelValue'` 是**存量迁移兼容通道**（旧调用处不改写法原样接入），**仅用于迁移期，不得在新代码中使用**；类型层面允许它存在是为了兼容，不是第二种推荐写法。
- 两种写法同时传入时契约保证 `modelValue` 优先（各组件 spec 验收用例覆盖此行为）。
- 本推荐不适用于 React 组合（无 v-model 概念，`value`/`onChange` 即标准受控写法，写法规则由 react 画像定义）。
- 生成 Skill 产出的 demo 与示例代码必须以 `v-model` 为主用例；旧写法仅允许出现在标注「迁移兼容/旧写法」的验收用例中。

## 迁移注记（仅历史记录，不属于契约）

现有 FrontCore 实现使用 `NProps`。`NProps` → `XProps` 属不兼容变更，存量改造（deprecated 别名过渡或 0.x 直接改）是独立决策，不在本仓库建设范围内。