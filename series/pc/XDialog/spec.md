# XDialog

- 系列：pc
- 分级：P0
- 一句话定位：模态对话框，统一标题/内容加载态/确认取消按钮、固定宽度档位与关闭拦截。
- 参考实现：FrontCore src/components/ui/XDialog（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| show | boolean | false | 否 | 双向绑定显隐（`model: true`），对应 `update:show` 事件 |
| title | string | '' | 否 | 对话框标题文本，优先级低于 header 插槽 |
| confirmText | string | '确认' | 否 | 确认按钮文本；仅绑定 confirm 事件时渲染该按钮 |
| cancelText | string | '取消' | 否 | 取消按钮文本；仅绑定 cancel 事件时渲染该按钮 |
| confirmLoading | boolean | false | 否 | 确认按钮加载状态，用于异步提交场景 |
| loading | boolean | false | 否 | 内容区加载状态，由组件内部展示加载指示，调用方无需自行包裹 |
| showFooter | boolean | true | 否 | 是否允许渲染底部区域（还需满足底部渲染条件，见行为） |
| showClose | boolean | true | 否 | 是否显示右上角关闭按钮 |
| size | 'xs'\|'sm'\|'base'\|'lg'\|'xl'\|'2xl'\|'3xl'\|'4xl' | 'base' | 否 | 宽度档位，映射固定像素宽度（见 defaults.sizeToWidth） |
| contentMaxHeight | string \| number | '80vh' | 否 | 内容区最大高度；数字按 px，字符串原样使用（如 '60vh'）；仅 contentScroll=true 时生效 |
| contentScroll | boolean | true | 否 | true：内容区带内边距、超高自动滚动；false：内容占满宽高、无内边距（适合地图/图表铺满） |
| XProps | object | {} | 否 | 逃生舱：透传底层对话框组件属性（遮罩/ESC 行为、关闭回调等），见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:show | boolean | 显隐变化时触发（取消按钮、关闭按钮、ESC、遮罩点击等），双向绑定更新事件 |
| confirm | 无 | 点击确认按钮触发；**不自动关闭**，由调用方在业务完成后置 show=false |
| cancel | 无 | 点击取消按钮触发；随后自动关闭（触发 update:show(false)） |

> XProps 中的显隐更新回调（两种命名形式，支持函数数组）会在 update:show 时被组合调用；XProps 的关闭回调（onClose）在关闭路径上被调用且返回 false 可阻止关闭。这些回调不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 对话框主体内容 | children |
| header | 自定义头部左侧区域，传入时替代 title 文本 | renderHeader |
| header-extra | 标题行右侧附加区（关闭按钮左侧） | renderHeaderExtra |
| footer | 自定义底部内容，渲染在内置取消/确认按钮左侧 | renderFooter |

## 默认行为与交互约定

- 内置默认：点击遮罩不关闭（防误操作）、ESC 可关闭、显示遮罩；均可被 XProps 同名字段覆盖。
- **显隐优先级（通用优先级的显式例外）**：`show` prop ＞ `XProps.show`，显隐始终以绑定值为准；底层原生关闭按钮固定禁用（等价 closable: false），统一使用组件封装的右上角关闭按钮，XProps 无法开启第二个关闭按钮。
- 宽度由 size 档位映射为固定像素：xs→320、sm→400、base→520、lg→640、xl→800、2xl→960、3xl→1200、4xl→1440。
- 底部区域渲染条件：showFooter=true 且（footer 插槽存在 或 绑定了 cancel 或 绑定了 confirm）；内置取消/确认按钮分别仅在绑定对应事件时渲染，确认按钮为主按钮并受 confirmLoading 控制。
- 点击确认：只触发 confirm，不关闭；点击取消：触发 cancel 后关闭。
- **关闭拦截**：XProps 的关闭回调（onClose，支持单函数或函数数组）在关闭按钮点击与底层关闭路径上被调用；任一回调返回 false 则阻止本次关闭（不触发 update:show(false)）。
- ESC / 遮罩（若经 XProps 开启遮罩关闭）等底层显隐变化：触发 update:show，并组合调用 XProps 中两种命名形式的显隐更新回调（支持函数数组，完整转发新值）；该路径不支持返回 false 阻止。
- 内容区：loading=true 时展示加载指示并保证最小高度；contentScroll=true 时内容带内边距、受 contentMaxHeight 约束超高滚动（数字按 px、字符串原样）；false 时内容占满宽高、无内边距。
- 头部、内容区、底部之间的分割线使用主题边框色，自动适配明暗主题。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 底层对话框的卡片化预设、动画细节等库特有能力不进契约，经 XProps 按目标库能力使用。
- 确认后的业务请求与关闭时机由调用方负责，组件不发起请求、不自动关闭确认路径。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | show=false 默认渲染 | 对话框不可见；置 show=true 后可见并显示 title |
| 2 | 打开后按 ESC | 触发 update:show(false)，对话框关闭（内置默认 ESC 可关闭） |
| 3 | 默认点击遮罩 | 不关闭；XProps 开启遮罩关闭后点击遮罩触发 update:show(false) |
| 4 | show=false 且 XProps.show=true | 保持隐藏（show prop 优先，XProps.show 不生效） |
| 5 | 绑定 confirm 后点击确认按钮 | 触发 confirm，对话框不关闭 |
| 6 | 绑定 cancel 后点击取消按钮 | 触发 cancel，随后触发 update:show(false) |
| 7 | 未绑定 confirm/cancel 且无 footer 插槽 | 底部区域整体不渲染 |
| 8 | 仅传 footer 插槽（showFooter=true） | 底部渲染插槽内容，无内置按钮 |
| 9 | confirmLoading=true | 确认按钮呈加载态 |
| 10 | loading=true | 内容区展示加载指示 |
| 11 | header 插槽 + title 同时传 | 显示插槽内容，title 不显示；header-extra 与关闭按钮仍渲染 |
| 12 | showClose=false | 右上角关闭按钮不渲染；showClose=true 时点击关闭触发 update:show(false) |
| 13 | XProps.onClose 返回 false 后点击关闭按钮 | 关闭被阻止，不触发 update:show(false) |
| 14 | size="xl" | 弹窗宽度 800px；默认 base 为 520px |
| 15 | contentMaxHeight=500 且内容超高 | 内容区最大高度 500px 并出现滚动；传 '60vh' 原样生效 |
| 16 | contentScroll=false | 内容占满宽高、无内边距、无内置滚动容器 |
| 17 | ESC 关闭且 XProps 传两种形式的显隐更新回调（含数组） | update:show 触发，且每个回调都被调用、参数为新值 |

## 备注

- 参考实现 api.md 的 Slots 表列有 `action` 插槽（头部与内容之间的操作区），源码中不存在该插槽；源码实际存在 `header-extra` 插槽而 api.md Slots 表未列出。契约以源码为准。
- 参考实现 api.md 称宽度「直接通过底层对话框的 width 参数设置」，与源码不符：源码通过根节点 style 的 width（px）设置。契约只约束「size 映射固定像素宽度」的行为。
- 关闭拦截（回调返回 false 阻止关闭）仅作用于关闭回调路径（关闭按钮/底层关闭事件）；ESC、遮罩等显隐更新路径不支持阻止，与参考实现一致。