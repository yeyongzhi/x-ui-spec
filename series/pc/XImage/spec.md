# XImage

- 系列：pc
- 分级：P0
- 一句话定位：统一尺寸/圆角/填充方式的图片展示，内置点击新标签页打开原图。
- 参考实现：FrontCore src/components/ui/XImage（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| src | string | — | 是 | 图片地址 |
| alt | string | '' | 否 | 替代文本 |
| size | number \| string | 28 | 否 | 图片边长刻度：宽高相等，均为该值 × 4px（数字字符串按数字解析） |
| rounded | boolean | true | 否 | 是否圆角 |
| fit | 'cover'\|'contain'\|'fill'\|'none'\|'scale-down' | 'cover' | 否 | 图片填充方式（对应 CSS object-fit 语义） |
| preview | boolean | true | 否 | 是否可点击预览：点击在新标签页打开最终生效的图片地址 |
| XProps | object | {} | 否 | 逃生舱：透传底层图片元素属性（src、alt、loading、onLoad/onError 等原生属性），见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| （无显式声明事件） | — | — |

> 组件未显式声明事件。原生加载/失败事件经 XProps 以回调形式传入（onLoad/onError）；使用者绑定的原生 click 与内部预览点击并存触发（attrs 合并），透传方式见画像。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无插槽） | 图片元素为叶子节点，不接受子内容 | — |

## 默认行为与交互约定

- 渲染为原生图片元素，宽高恒相等（size × 4px），带 1px 浅灰边框。
- **src/alt 优先级（通用优先级的显式例外）**：`XProps.src` ＞ `src` prop，`XProps.alt` ＞ `alt` prop；页面展示与点击预览均使用最终生效的 src。
- 宽高由 size 换算的内联样式决定，优先于 XProps 中同名的宽高样式字段。
- preview 开启时：图片带手型光标，点击调用浏览器新窗口能力打开最终生效 src（携带 noopener/noreferrer 安全参数）；src 为空时不打开。
- preview 关闭时：无手型光标，点击无预览行为。
- fit 映射为对应的 object-fit 填充样式；rounded 开启时使用小圆角。
- 内置默认透传属性为空对象；XProps 其余字段透传底层图片元素。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 预览方式为「新标签页打开原图」，不是灯箱/放大弹窗；图片放大、多图切换等能力不在契约内（由其他组件承担）。
- 加载失败占位、懒加载等能力不在语义契约内，经 XProps 按原生图片元素/目标库能力使用。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 仅传 src 默认渲染 | 112×112px（28×4）图片，圆角、cover 填充、浅灰边框、手型光标 |
| 2 | size=48 | 图片 192×192px |
| 3 | 默认点击图片 | 新标签页打开 src（noopener/noreferrer） |
| 4 | XProps.src 覆盖 src prop 后点击 | 展示与预览均使用 XProps.src |
| 5 | preview=false | 无手型光标，点击不打开新标签页 |
| 6 | rounded=false | 图片无圆角 |
| 7 | fit="contain" | 图片按 contain 方式填充 |
| 8 | 传 alt；再经 XProps.alt 覆盖 | 替代文本先为 alt prop，后被 XProps.alt 覆盖 |

## 备注

- api.md 与源码一致，未发现差异。
- 边框颜色为固定浅灰（基准实现用固定色阶类，不随暗色主题变化），是否需要主题化属待决策项；契约只约束「带 1px 浅灰边框」的基准行为。
- size 刻度 ×4px 与原子 CSS 尺寸体系对应，属实现细节；契约约束「宽高相等、随 size 线性换算」的行为。