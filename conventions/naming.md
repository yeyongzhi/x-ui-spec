# 命名规范

跨系列通用的命名约定。生成产物、契约文件、目录结构均遵循本文档。

## 组件命名

- **X 前缀 + PascalCase**：所有组件以 `X` 开头，如 `XButton`、`XSelect`、`XDataTable`。
- 组件名即目录名：`src/components/ui/XButton/`（生成产物的位置见 `structure.md`）。
- 语义命名，不带组件库痕迹：禁止 `XNButton`、`XElSelect` 这类把底层库名写进组件名的做法。

## 系列命名空间

系列（series）是独立的生成单元：

| 系列 | 范围 | 适配维度 | 前缀策略 |
|------|------|----------|----------|
| `pc` | 桌面端通用组件（现有 31 个） | 框架 × 组件库 | `X` 前缀，已定 |
| `mobile` | 移动端组件（预留） | 框架 × 移动端组件库 | **开放问题**，见下 |
| `map` | 地图组件（预留） | 框架 × 地图 SDK（高德 / OpenLayers） | **开放问题**，见下 |

### 开放问题（不阻塞 pc 系列）

1. **mobile 系列前缀**：沿用 `X` 前缀（如 `XMobileButton`）还是独立前缀（如 `MButton`）？
   - 沿用 X：品牌统一，但名字变长，且与 pc 组件同名概念（Button）需要靠系列区分。
   - 独立前缀：短且一眼可辨系列，但破坏「X 系列」的统一心智。
   - **决策时机**：mobile 系列启动第一个组件契约前。
2. **map 系列前缀**：同上（如 `XMapMarker` vs `MapMarker`）。地图组件的适配维度是「框架 × 地图 SDK」而非组件库，画像内容不同、结构不变。
   - **决策时机**：map 系列启动前。

> 开放问题统一记录在本文档与 `series/*/README.md`，决策后更新对应表格并删除问题条目。

## 逃生舱命名

- 统一为 **`XProps`**，替代现有实现中的 `NProps`（详见 `xprops.md`）。
- 契约层只允许 `XProps`；`NProps` 只允许出现在 `adapters/vue-naive.md` 及历史注记中。

## 文件与目录命名

| 对象 | 规则 | 示例 |
|------|------|------|
| 组件目录 | PascalCase，同组件名 | `XDataTable/` |
| 契约文档 | 固定小写名 | `spec.md`、`spec.json` |
| 实现文档 | 固定小写名 | `api.md` |
| 组件入口 | 小写 | `index.ts`、`index.vue` |
| 常量文件 | 小写 | `constant.ts` |
| 常量标识符 | `X_<组件蛇形大写>_<用途>` | `X_BUTTON_DEFAULT_PROPS`、`X_DATA_TABLE_DEFAULT_PAGINATION` |
| 画像文件 | `<框架>-<组件库或SDK>.md`，小写中划线 | `vue-naive.md`、`react-antd.md` |
| 约定文档 | 小写单词/中划线 | `spec-format.md` |
| 类型导出 | `X<组件名><用途>` | `XSelectValue` |

## 事件与插槽命名

- 事件：小写 camelCase（`click`、`refresh`）；双向绑定事件为 `update:modelValue`（Vue）/ `onChange`（React），转换规则见 `spec-format.md`。
- 插槽：小写中划线（`header-extra`），默认插槽为 `default`（React 对应 `children`）。