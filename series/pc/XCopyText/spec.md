# XCopyText

- 系列：pc
- 分级：P0
- 一句话定位：点击即复制的文本，统一剪贴板写入降级、成功图标反馈与消息提示。
- 参考实现：FrontCore src/components/ui/XCopyText（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| text | string | — | 是 | 要复制到剪贴板的文本内容 |
| showText | string | undefined（显示 text） | 否 | 页面展示文本；不传显示 text，显式空字符串则不显示文字（仅图标）；适用于展示与复制内容不同（脱敏、省略）的场景 |
| icon | string | 'Copy' | 否 | 复制图标名称（图标集由 adapter 决定，基准为 Lucide） |
| successIcon | string | 'Check' | 否 | 复制成功后的反馈图标名称 |
| size | 'xs'\|'sm'\|'base'\|'lg'\|'xl'\|'2xl'\|'3xl'\|'4xl' | 'base' | 否 | 尺寸阶梯，图标像素大小按阶梯自动匹配；与 XText 共用八级刻度 |
| feedbackDuration | number | 2000 | 否 | 成功图标显示时长（毫秒），到期恢复默认图标 |
| showMessage | boolean | true | 否 | 复制成功/失败时是否弹出全局消息提示 |
| successMessage | string | '复制成功' | 否 | 复制成功的提示文案 |
| errorMessage | string | '复制失败' | 否 | 复制失败的提示文案 |
| XProps | object | {} | 否 | 逃生舱：透传外层行内容器原生属性，见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| copy-success | 被复制的文本（string） | 剪贴板写入成功后触发 |
| copy-error | 错误对象（Error） | 剪贴板写入失败时触发；非 Error 异常会被包装为 Error |

> 组件显式声明上述两个事件。其余原生事件经 attrs 自动透传到外层容器；点击容器任意位置（含文字与图标）都会触发复制。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 自定义展示内容，直接渲染不包裹文字组件；未传时显示 showText ?? text | children |

## 默认行为与交互约定

- 点击整个行内容器（文字或图标区域）触发复制，复制的内容恒为 text prop（与展示内容无关）。
- 剪贴板写入策略：优先使用现代剪贴板 API（navigator.clipboard.writeText）；不可用时降级为隐藏文本域 + 文档复制命令（兼容 HTTP 等环境），降级失败视为复制失败。
- 成功后：图标切换为 successIcon 并着成功语义色，触发 copy-success(text)；showMessage 开启时弹成功消息（successMessage 文案）；feedbackDuration 毫秒后恢复默认图标。
- 反馈期间再次复制会重置计时器（重新计满 feedbackDuration）。
- 失败后：showMessage 开启时弹错误消息（errorMessage 文案），触发 copy-error(Error)；图标不切换。
- 图标像素尺寸随 size 阶梯联动：xs→12、sm→14、base→16、lg→18、xl→20、2xl→22、3xl→26、4xl→30；未知阶梯回落 base（16）。
- 默认图标平时为提示色，悬停变主题主色（带颜色过渡）；成功反馈期间为成功色。
- 容器为行内弹性布局、垂直居中、文字与图标间距 8px、文字不可选中（select-none）。
- 组件卸载时清理反馈计时器。
- 属性合并：内置默认（空对象）→ XProps → attrs（自动继承），作用于外层容器。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围。
- 全局消息提示依赖实现的消息通道（基准为项目全局 message 插件）；无消息通道的实现可降级为仅事件通知，须显式报告。
- 剪贴板能力依赖浏览器环境；非 DOM 环境（SSR 首屏交互前、小程序）不可用，降级策略由画像声明。
- 复制权限被浏览器拒绝时按失败处理，不做重试。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | text="192.168.1.1" 默认渲染 | 显示该文本 + Copy 图标（16px，提示色） |
| 2 | 点击文本区域 | 剪贴板写入 text，触发 copy-success("192.168.1.1")，弹「复制成功」消息 |
| 3 | 复制成功后观察图标 | 切换为 Check 图标（成功色），2000ms 后恢复 Copy |
| 4 | showText="sk-***" + text="sk-full" | 显示 sk-***，复制内容为 sk-full |
| 5 | showText=""（空字符串） | 不显示文字，仅图标；点击仍复制 text |
| 6 | showMessage=false + 复制成功 | 不弹消息，copy-success 仍触发 |
| 7 | 剪贴板写入失败 | 弹「复制失败」消息，触发 copy-error(Error)，图标不切换 |
| 8 | size="lg" | 图标 18px |
| 9 | feedbackDuration=500 + 连续两次复制 | 每次成功后 500ms 恢复；第二次复制重置计时器 |
| 10 | default 插槽传入自定义内容 | 插槽内容直接渲染（无文字组件包裹），点击仍复制 text |
| 11 | 反馈期间卸载组件 | 计时器被清理，无卸载后状态更新 |

## 备注

- api.md 与源码一致，未发现差异。
- 基准实现降级路径使用 document.execCommand('copy')（已废弃的浏览器 API），属实现细节；契约只约束「现代 API 优先、不可用时降级、降级失败按失败处理」的行为，各实现可选择等效降级手段。
- 消息提示与图标反馈相互独立：showMessage=false 只关闭消息，不影响图标反馈与事件。