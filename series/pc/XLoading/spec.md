# XLoading

- 系列：pc
- 分级：P0
- 一句话定位：加载指示器，统一图标尺寸/描述文本入口，可独立使用或包裹内容。
- 参考实现：FrontCore src/components/ui/XLoading（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| size | 'small'\|'medium'\|'large'\|number | 'medium' | 否 | 加载图标尺寸；数字按 px。固定默认 medium，不跟随全局组件尺寸 |
| description | string | '加载中...' | 否 | 加载描述文本 |
| showDescription | boolean | true | 否 | 是否展示描述文本与 description 插槽；false 时无条件隐藏（含 XProps 传入的描述） |
| XProps | object | {} | 否 | 逃生舱：透传底层加载组件属性（显隐 show、延迟 delay 等），见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| （无契约事件） | — | 组件不显式声明事件 |

> 底层加载组件的事件经 attrs 自动透传或 XProps 回调形式传入，不属于契约事件，透传方式见画像。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 被加载态包裹的内容；不传则为独立加载指示器 | children |
| icon | 自定义加载图标，传入时替代内置图标 | renderIcon |
| description | 自定义描述内容，传入时替代 description 文本；showDescription=false 时不渲染 | renderDescription |

## 默认行为与交互约定

- 组件占满父容器宽高（100%）。
- 尺寸优先级：`XProps.size` ＞ `size` prop ＞ 内置默认 `'medium'`。
- 描述优先级：`XProps.description` ＞ `description` prop ＞ 内置默认 `'加载中...'`。
- **描述隐藏（通用优先级的显式例外）**：`showDescription=false` 时无条件移除描述文本（即使 XProps.description 已传入），且不渲染 description 插槽。
- icon / description 插槽仅在传入时透传给底层组件，替代对应内置内容。
- default 插槽存在时作为被包裹内容，加载指示覆盖其上；包裹模式的加载显隐经 XProps 的显隐字段（基准为 show）控制，无独立语义 prop。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 加载动画形态（旋转图标样式）、延迟显示、遮罩透明度等库特有表现不进契约，经 XProps 按目标库能力使用。
- 包裹模式的显隐控制字段名跟随目标库（经 XProps），不属于跨库一致性保证。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 默认独立渲染 | medium 尺寸加载图标 + 描述「加载中...」 |
| 2 | size="large" | 图标为 large 尺寸 |
| 3 | size=40 | 图标按 40px 渲染 |
| 4 | size="large" 且 XProps.size="small" | 生效 small（XProps 优先） |
| 5 | description="数据加载中" | 描述显示「数据加载中」 |
| 6 | description="A" 且 XProps.description="B" | 显示 B（XProps 优先） |
| 7 | showDescription=false 且 XProps.description="B" | 不显示任何描述文本（无条件隐藏） |
| 8 | showDescription=false + description 插槽 | description 插槽不渲染 |
| 9 | 传入 icon 插槽 | 自定义图标替代内置加载图标 |
| 10 | default 插槽包裹内容 + XProps.show=false | 内容正常展示，无加载指示 |

## 备注

- size 默认值为固定 'medium'，与 XButton 等跟随全局尺寸（$global.componentSize）的组件不同，参考实现如此，生成实现保持一致。
- 参考实现 api.md 与源码行为一致（XProps 覆盖同名 prop、showDescription=false 无条件隐藏描述），未发现差异。