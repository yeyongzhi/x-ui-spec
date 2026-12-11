# XDrawer

- 系列：pc
- 分级：P0
- 一句话定位：边缘滑出抽屉，统一四方向弹出、按方向取用尺寸、按需底栏与作用域操作回调。
- 参考实现：FrontCore src/components/ui/XDrawer（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| show | boolean | false | 否 | 双向绑定显隐（`model: true`），对应 `update:show` 事件 |
| title | string | '' | 否 | 抽屉标题文本，优先级低于 header 插槽 |
| placement | 'left'\|'right'\|'top'\|'bottom' | 'right' | 否 | 弹出方向 |
| width | string \| number | 400 | 否 | 抽屉宽度，仅 left/right 方向生效；数字按 px，字符串原样（如 '50vw'） |
| height | string \| number | 400 | 否 | 抽屉高度，仅 top/bottom 方向生效；数字按 px，字符串原样（如 '50vh'） |
| showClose | boolean | true | 否 | 是否显示右上角关闭按钮 |
| contentScroll | boolean | true | 否 | true：内容区带内边距、超出自动滚动；false：内容占满宽高、无内边距、关闭滚动 |
| XProps | object | {} | 否 | 逃生舱：透传底层抽屉组件属性（方向、尺寸、遮罩/ESC 行为等），见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:show | boolean | 显隐变化时触发（关闭按钮、footer 作用域 cancel/close、ESC、遮罩等），双向绑定更新事件 |
| confirm | 无 | footer 作用域 confirm 回调被调用时触发；**不自动关闭**，由调用方控制 |
| cancel | 无 | footer 作用域 cancel 回调被调用时触发；随后自动关闭 |

> XProps 中两种命名形式的显隐更新回调（支持函数数组）会在 update:show 时被组合调用，不属于契约事件。组件不内置底部按钮，confirm/cancel 事件仅由 footer 作用域回调触发。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 抽屉主体内容 | children |
| header | 自定义标题区域，传入时替代 title 文本 | renderHeader |
| header-extra | 标题下方的补充信息区域（始终渲染容器） | renderHeaderExtra |
| footer | 底部操作区，传入后才渲染底栏；作用域提供 confirm / cancel / close 三个操作回调 | renderFooter({ confirm, cancel, close }) |

## 默认行为与交互约定

- 内置默认：点击遮罩不关闭（防误操作）、ESC 可关闭、显示遮罩；均可被 XProps 同名字段覆盖。
- **显隐优先级（通用优先级的显式例外）**：`show` prop ＞ `XProps.show`，显隐始终以绑定值为准。
- 方向与尺寸：`XProps.placement` ＞ `placement` prop；左右方向取 `XProps.width` ＞ `width`，上下方向取 `XProps.height` ＞ `height`；只绑定与最终方向对应的尺寸，数字统一转为 px。
- 底栏按需渲染：仅当传入 footer 插槽时渲染底部区域，避免空白底栏；组件不内置任何按钮。
- footer 作用域回调语义：confirm 只触发 confirm 事件不关闭；cancel 触发 cancel 事件并关闭；close 仅关闭（触发 update:show(false)，不触发 confirm/cancel）。
- 右上角关闭按钮：点击直接关闭；showClose=false 时不渲染。
- ESC / 遮罩（若经 XProps 开启遮罩关闭）等底层显隐变化：触发 update:show，并组合调用 XProps 中两种命名形式的显隐更新回调（支持函数数组，完整转发新值）；不支持返回 false 阻止关闭。
- 内容区：contentScroll=true 时带内边距、内容超出由抽屉内容容器自动滚动（无需手动设置最大高度）；false 时内容占满宽高、无内边距，且关闭内容容器的滚动与溢出，适合地图/图表铺满。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 抽屉圆角、动画、内容容器滚动条样式等库特有表现不进契约，经 XProps 或主题按目标库能力使用。
- 无关闭拦截机制：与 XDialog 不同，参考实现的关闭按钮路径不调用可返回 false 的关闭回调；需要拦截时经 XProps 的底层能力实现，不属于跨库一致性保证。
- 确认后的业务请求与关闭时机由调用方负责，组件不发起请求。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 默认打开（show=true） | 从右侧弹出，宽度 400px，显示 title |
| 2 | placement="bottom" + height="50vh" | 从底部弹出，高度 50vh（字符串原样生效） |
| 3 | placement="left" + width=320 | 从左侧弹出，宽度 320px |
| 4 | show=false 且 XProps.show=true | 保持隐藏（show prop 优先） |
| 5 | XProps.placement="top" 且 placement="right" | 从顶部弹出，取 height 而非 width（XProps 方向优先） |
| 6 | XProps.width=600 且 width=400（左右方向） | 生效 600（XProps 尺寸优先） |
| 7 | 默认点击遮罩 | 不关闭；按 ESC 触发 update:show(false) 关闭 |
| 8 | 点击右上角关闭按钮 | 触发 update:show(false)，不触发 confirm/cancel |
| 9 | showClose=false | 关闭按钮不渲染 |
| 10 | 未传 footer 插槽 | 底部区域不渲染 |
| 11 | footer 插槽内调用作用域 confirm | 触发 confirm 事件，抽屉不关闭 |
| 12 | footer 插槽内调用作用域 cancel | 触发 cancel 事件并触发 update:show(false) |
| 13 | footer 插槽内调用作用域 close | 仅触发 update:show(false)，不触发 confirm/cancel |
| 14 | header 插槽 + title 同时传 | 显示插槽内容，title 不显示；header-extra 仍渲染 |
| 15 | contentScroll=false | 内容占满宽高、无内边距、无滚动条 |
| 16 | ESC 关闭且 XProps 传两种形式的显隐更新回调（含数组） | update:show 触发，且每个回调都被调用、参数为新值 |

## 备注

- 参考实现 api.md 称 contentScroll=true 时「带 p-4 内边距」：源码中该模式仅挂语义样式类（x-drawer-content），组件内未见对应内边距样式定义，实际内边距依赖全局样式；契约按「带内边距」的设计语义提炼，生成实现需自行保证内边距。
- 参考实现的 confirm/cancel 事件由 footer 作用域回调触发（组件无内置按钮），与 XDialog 的「绑定事件才显示内置按钮」机制不同，生成实现保持一致。
- 依赖共享工具 callEventHandlers（回调数组组合调用），本组件仅用于显隐更新回调转发，未接入返回 false 的关闭拦截。