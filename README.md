# x-ui-spec

X 系列组件的**规范数据仓库**：一份规范（契约）+ N 份实现。

- **规范是资产**：框架无关、组件库无关，长期维护。
- **实现是产物**：在不同框架（Vue / React）× 不同组件库（naive-ui / element-plus / antd）组合下，由生成 Skill `generate-x-ui` 按规范快速产出完全适配的组件库目录。

> 本仓库只放规范数据（Markdown + JSON），不放组件实现代码。私有自用，暂无 license。

## 三层架构

```
┌─ 第 1 层：组件契约（Spec）── 框架无关、组件库无关 ─────────────┐
│  语义 props / events / slots / 默认行为 / 交互约定 / 验收用例      │
│  → series/<系列>/<组件>/spec.md + spec.json                    │
├─ 第 2 层：适配画像（Adapter Profile）── 每个目标组合一份 ────────┤
│  vue+naive / vue+element / react+antd 的映射规则 + 主题/尺寸约定  │
│  → adapters/<框架>-<组件库>.md                                 │
├─ 第 3 层：实现（Generated）── 可再生成的产物 ──────────────────┤
│  具体代码目录 + api.md + demo + 冒烟测试 + 契约覆盖矩阵            │
│  → 由 generate-x-ui Skill 在目标项目中生成，不在本仓库           │
└──────────────────────────────────────────────────────┘
```

换框架/换组件库时只需补充第 2 层画像，第 3 层由 Skill 按规范生成。

## 目录结构

```
x-ui-spec/
├── README.md
├── conventions/                  # 全局约定（跨系列通用）
│   ├── naming.md                 # 命名规范 + 开放问题（mobile/map 前缀策略）
│   ├── xprops.md                 # XProps 逃生舱契约
│   ├── theming.md                # 主题分层、暗色适配、禁止硬编码颜色
│   ├── structure.md              # 生成产物的目录结构约定
│   └── spec-format.md            # spec.md / spec.json 格式规范（字段字典）
├── adapters/                     # 适配画像（框架 × 组件库 / SDK）
│   ├── _template.md              # 画像模板
│   ├── vue-naive.md              # 基准画像（从 FrontCore 现有实现提炼）
│   ├── vue-element.md            # 后续阶段补充
│   └── react-antd.md             # 后续阶段补充
├── series/
│   ├── pc/                       # pc 系列：31 个组件的契约 + 清单/分级/状态表
│   ├── mobile/                   # 预留
│   └── map/                      # 预留（适配维度为框架 × 地图 SDK）
└── scripts/                      # spec.json 校验脚本（Node）
```

## 双文档制

每个组件两份文档，职责严格分离：

| 文档 | 位置 | 视角 | 职责 |
|------|------|------|------|
| `spec.md` + `spec.json` | 本仓库 `series/<系列>/<组件>/` | 框架无关契约 | 语义 props / events / slots / 默认行为 / 能力边界 / 验收用例 |
| `api.md` | 随生成产物走（目标项目组件目录内） | 具体实现视角 | 目标库的具体 API、类型、示例 |

契约中**禁止出现组件库专有 API 名**（NProps、NButton 等）——它们只允许出现在对应 adapter 画像和 spec 的「参考实现」注记里。

## 使用方式（配合 generate-x-ui Skill）

生成 Skill 位于 aurora-skills 体系（`C:\Users\18258\.agents\skills\generate-x-ui`），不在本仓库内实现。工作流：

1. 确认系列 + 框架 + 组件库（如 pc × vue × element-plus）。
2. 读本仓库对应系列的 `spec.md` / `spec.json` + `adapters/<框架>-<组件库>.md` + `conventions/`。
3. 逐组件生成实现 + `api.md` + demo（目录结构遵循 `conventions/structure.md`）。
4. 类型检查 / 构建 → 按 spec 验收用例冒烟。
5. 输出契约覆盖矩阵（已实现 / 降级 / 缺失），缺失能力必须显式报告，禁止静默阉割。

## 校验

```bash
node scripts/validate-specs.mjs
```

校验全部 `spec.json` 的必填字段、类型、枚举合法性（字段字典见 `conventions/spec-format.md`）。

## 组件分级

- **P0 基础组件**：保证全平台核心能力一致。
- **P1 复杂组件**（XDataTable、XForm、XCharts 等）：允许声明能力子集，缺失能力必须显式报告。

## 参考源码

契约提炼自 FrontCore 项目（Vue3 + naive-ui，develop 分支）`src/components/ui/` 的 31 个 X 组件。提炼时只读源码与 `api.md`，只记录可观察行为，不臆造能力。