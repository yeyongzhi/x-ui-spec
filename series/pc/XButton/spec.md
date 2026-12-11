# XButton

- 系列：pc
- 分级：P0
- 一句话定位：语义化按钮，统一类型/尺寸/图标入口。
- 参考实现：FrontCore src/components/ui/XButton（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| type | 'default'\|'primary'\|'success'\|'warning'\|'error'\|'info' | 'default' | 否 | 按钮语义类型，各实现映射到目标库近似类型 |
| size | 'tiny'\|'small'\|'medium'\|'large' | 全局组件尺寸（`$global.componentSize`） | 否 | 未传时响应式跟随全局主题尺寸 |
| icon | string | null | 否 | 图标名称字符串（图标集由 adapter 决定，基准为 Lucide），渲染在内容左侧 |
| XProps | object | {} | 否 | 逃生舱：透传底层组件属性，见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| click | 原生事件对象 | 点击按钮触发；disabled / loading 时不触发（由底层按钮组件保证） |

> click 不是组件显式声明的事件，而是经底层透传到达使用者（Vue 中 attrs 自动透传，`@click` 直接可用）；其余底层事件（focus/blur 等）同样可用，透传方式见画像。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 按钮内容（文本或任意内容），与 icon 并存时 icon 在左 | children |

## 默认行为与交互约定

- 尺寸优先级：`XProps.size` ＞ `size` prop ＞ 全局组件尺寸；全局尺寸切换后响应式更新。
- 类型优先级：`XProps.type` ＞ `type` prop ＞ 默认 `'default'`。
- 内置默认属性：按钮不可聚焦（等价 `focusable: false`），可被 `XProps` 覆盖。
- 传入 `icon` 时渲染图标，图标像素尺寸随最终生效的按钮尺寸联动：tiny→12、small→14、medium→16、large→20；未知尺寸回落 16。
- `XProps` 与语义 prop、内置默认值合并后整体透传底层按钮，`XProps` 同名字段优先级最高。
- disabled / loading 状态下点击不触发 click。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 参考实现中的 `tertiary` 类型为 naive-ui 特有，不进契约；需要时经 XProps 传入（仅 vue-naive 实现可用），其他实现按画像降级。
- 图标名称的合法性由图标集决定，传入未知名称的行为（空白/占位）由实现的图标组件定义，不属于本契约。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 默认渲染 `<XButton>确定</XButton>` | default 类型按钮，内容来自 default 插槽 |
| 2 | type="error" + 点击 | 触发 click 回调，载荷为原生事件对象 |
| 3 | 未传 size，全局尺寸切换 | 跟随全局尺寸，切换后响应式更新 |
| 4 | size="large" 且 XProps.size="tiny" | 生效 tiny（XProps 优先） |
| 5 | XProps.type="warning" 且 type="primary" | 生效 warning（XProps 优先） |
| 6 | icon="Search" + size="medium" | 内容左侧渲染 16px 图标 |
| 7 | XProps.disabled=true + 点击 | 不触发 click |
| 8 | XProps.loading=true + 点击 | 不触发 click |
| 9 | XProps.focusable=true | 覆盖内置默认，按钮可聚焦 |

## 备注

- 参考实现的 api.md 称 default 插槽「未传 icon 时显示」，与源码不符：源码中 default 插槽始终渲染，icon 经独立图标插槽渲染在左侧。契约以源码为准。