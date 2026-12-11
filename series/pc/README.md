# pc 系列

桌面端通用 X 组件契约，共 **31 个**，提炼自 FrontCore（Vue3 + naive-ui，develop 分支）`src/components/ui/`。

- 分级：**P0** 基础组件保证全平台核心能力一致；**P1** 复杂组件允许声明能力子集，缺失能力必须显式报告。
- 状态：`待迁移`（契约未建）/ `打样中` / `已完成`（spec.md + spec.json 齐备并通过校验）。

## 组件清单

| 组件 | 分级 | 状态 | 备注 |
|------|------|------|------|
| XButton | P0 | 已完成 | 简单语义组件、XProps、全局尺寸联动 |
| XSelect | P0 | 已完成 | 枚举映射、v-model、options 数据契约 |
| XDataTable | P1 | 已完成 | 分页/列渲染/slots/渲染函数跨框架差异 |
| XApprovalTimeLine | P1 | 已完成 | 节点数据结构入契约；自动查询为 P1 可降级能力 |
| XCard | P0 | 已完成 | attrs 落根容器，底层卡片事件需经 XProps 回调 |
| XCascader | P0 | 已完成 | v-model；options 结构入契约 |
| XCharts | P1 | 已完成 | option 为库相关内容；自动区间缩放为 P1 可降级能力 |
| XCheckbox | P0 | 已完成 | 禁用合并为逻辑或（显式例外） |
| XCopyText | P0 | 已完成 | 剪贴板 API 优先降级；copy-success/copy-error 事件 |
| XDatePicker | P0 | 已完成 | 11 种 type；草稿值确认提交机制；预设侧栏位置可降级 |
| XDetail | P1 | 已完成 | fields/data 结构入契约；图片/附件字段可降级 |
| XDialog | P0 | 已完成 | 关闭拦截仅 close 路径；ESC/遮罩不可阻止（显式边界） |
| XDrawer | P0 | 已完成 | 无内置按钮，confirm/cancel 经 footer 作用域回调 |
| XEmpty | P0 | 已完成 | 纯自绘，无底层库组件 |
| XFilePreview | P1 | 已完成 | 格式子集入契约；text 扩展名与弹窗版不一致（待决策） |
| XFilePreviewDialog | P1 | 已完成 | 依赖 XFilePreview；不支持类型自动关闭 |
| XForm | P1 | 已完成 | 字段级逃生舱建议命名 fieldProps（待决策）；trigger 表以源码为准 |
| XIcon | P0 | 已完成 | 名称解析或直渲组件；悬浮色变量以源码为准 |
| XImage | P0 | 已完成 | 边框不随暗色变化（待决策）；点击新标签开原图 |
| XImagePreviewDialog | P0 | 已完成 | 原生 img 实现；下载不带登录态（待决策） |
| XInput | P0 | 已完成 | width:100%，无 min-width（api.md 差异已记录） |
| XLoading | P0 | 已完成 | size 固定 medium 不跟全局；showDescription=false 压过 XProps（例外） |
| XRadio | P0 | 已完成 | 禁用合并为逻辑或（显式例外） |
| XRadioBox | P0 | 已完成 | 原生实现，XProps 保留统一契约但当前无透传目标 |
| XSearchForm | P1 | 已完成 | 依赖 XForm；禁用合并为空值合并（例外） |
| XSegmented | P0 | 已完成 | 原生实现，XProps 保留统一契约但当前无透传目标 |
| XText | P0 | 已完成 | 八级字号阶梯；attrs 与 XProps 层叠顺序例外已记录 |
| XTitle | P0 | 已完成 | info 色仅经 XProps.type 可达（枚举收四值） |
| XTooltip | P0 | 已完成 | api.md 与源码一致 |
| XTreeSelect | P0 | 已完成 | v-model；options 结构入契约 |
| XUpload | P1 | 已完成 | 统一上传端点为 P1 可替换依赖；水印/压缩非 DOM 须降级 |

> 分级为初判，迁移时按实际复杂度复核；P1 组件必须在 spec 中写清「哪些能力核心、哪些可降级」。

## 迁移批次（Phase 2）

1. 表单类：XInput、XCheckbox、XRadio、XRadioBox、XCascader、XDatePicker、XTreeSelect、XSegmented、XForm、XSearchForm、XUpload
2. 展示类：XText、XTitle、XIcon、XImage、XCard、XDetail、XEmpty、XCopyText、XApprovalTimeLine、XCharts
3. 弹层反馈类：XDialog、XDrawer、XTooltip、XLoading、XFilePreview、XFilePreviewDialog、XImagePreviewDialog

## 开放问题

- 无（pc 系列命名空间已定：`X` 前缀）。