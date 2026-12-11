# pc 系列

桌面端通用 X 组件契约，共 **31 个**，提炼自 FrontCore（Vue3 + naive-ui，develop 分支）`src/components/ui/`。

- 分级：**P0** 基础组件保证全平台核心能力一致；**P1** 复杂组件允许声明能力子集，缺失能力必须显式报告。
- 状态：`待迁移`（契约未建）/ `打样中` / `已完成`（spec.md + spec.json 齐备并通过校验）。

## 组件清单

| 组件 | 分级 | 状态 | 备注 |
|------|------|------|------|
| XButton | P0 | 打样中 | 简单语义组件、XProps、全局尺寸联动 |
| XSelect | P0 | 打样中 | 枚举映射、v-model、options 数据契约 |
| XDataTable | P1 | 打样中 | 分页/列渲染/slots/渲染函数跨框架差异 |
| XApprovalTimeLine | P1 | 待迁移 | 审批流时间线，业务复合组件 |
| XCard | P0 | 待迁移 | |
| XCascader | P0 | 待迁移 | 级联选择，v-model |
| XCharts | P1 | 待迁移 | 图表，能力子集需明确 |
| XCheckbox | P0 | 待迁移 | |
| XCopyText | P0 | 待迁移 | |
| XDatePicker | P0 | 待迁移 | |
| XDetail | P1 | 待迁移 | 详情描述复合组件 |
| XDialog | P0 | 待迁移 | |
| XDrawer | P0 | 待迁移 | |
| XEmpty | P0 | 待迁移 | |
| XFilePreview | P1 | 待迁移 | 文件预览，能力子集需明确 |
| XFilePreviewDialog | P1 | 待迁移 | 依赖 XFilePreview |
| XForm | P1 | 待迁移 | 表单，能力子集需明确 |
| XIcon | P0 | 待迁移 | 图标集基准 Lucide |
| XImage | P0 | 待迁移 | |
| XImagePreviewDialog | P0 | 待迁移 | |
| XInput | P0 | 待迁移 | |
| XLoading | P0 | 待迁移 | |
| XRadio | P0 | 待迁移 | |
| XRadioBox | P0 | 待迁移 | |
| XSearchForm | P1 | 待迁移 | 依赖 XForm |
| XSegmented | P0 | 待迁移 | |
| XText | P0 | 待迁移 | |
| XTitle | P0 | 待迁移 | |
| XTooltip | P0 | 待迁移 | |
| XTreeSelect | P0 | 待迁移 | |
| XUpload | P1 | 待迁移 | 上传，能力子集需明确 |

> 分级为初判，迁移时按实际复杂度复核；P1 组件必须在 spec 中写清「哪些能力核心、哪些可降级」。

## 迁移批次（Phase 2）

1. 表单类：XInput、XCheckbox、XRadio、XRadioBox、XCascader、XDatePicker、XTreeSelect、XSegmented、XForm、XSearchForm、XUpload
2. 展示类：XText、XTitle、XIcon、XImage、XCard、XDetail、XEmpty、XCopyText、XApprovalTimeLine、XCharts
3. 弹层反馈类：XDialog、XDrawer、XTooltip、XLoading、XFilePreview、XFilePreviewDialog、XImagePreviewDialog

## 开放问题

- 无（pc 系列命名空间已定：`X` 前缀）。