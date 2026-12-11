# x-ui-spec 规范仓库建设计划

> 本文档是一份**可移交的执行计划**。执行地点：`x-ui-spec` 仓库本地目录（建议 `D:\Code\x-ui-spec`，远端为 GitHub 私有仓库 `yeyongzhi/x-ui-spec`）。
> 执行者：AI Agent（在 x-ui-spec 目录下开启会话，让它先完整阅读本文档）。
> 参考源码仓库：`D:\Code\FrontCore`（Vue3 + naive-ui，分支 develop），组件位于 `src/components/ui/`，共 31 个 X 组件，每个组件目录含 `api.md`。

---

## 一、背景与目标

### 1.1 背景

FrontCore 项目沉淀了一套 X 系列通用组件（基于 Vue3 + naive-ui 二次封装）。希望把这套组件库升级为「**一份规范 + N 份实现**」的资产模式：

- **规范（契约）是资产**：框架无关、组件库无关，长期维护。
- **实现是产物**：在不同框架（Vue / React）× 不同组件库（naive-ui / element-plus / antd）组合下，由生成 Skill 按规范快速产出完全适配的组件库目录。

### 1.2 核心架构：三层分离

```
┌─ 第 1 层：组件契约（Spec）── 框架无关、组件库无关 ─────────────┐
│  语义 props / events / slots / 默认行为 / 交互约定 / 验收用例      │
├─ 第 2 层：适配画像（Adapter Profile）── 每个目标组合一份 ────────┤
│  vue+naive / vue+element / react+antd 的映射规则 + 主题/尺寸约定  │
├─ 第 3 层：实现（Generated）── 可再生成的产物 ──────────────────┤
│  具体代码目录 + api.md + demo + 冒烟测试 + 契约覆盖矩阵            │
└──────────────────────────────────────────────────────┘
```

换框架/换组件库时只需补充第 2 层画像，第 3 层由 Skill `generate-x-ui` 按规范生成。

### 1.3 已确定的设计决策（不要重新讨论）

1. **双文档制**：每个组件两份文档——`spec.md`（框架无关契约，本仓库维护）+ `api.md`（具体实现的 API 文档，随生成产物走）。现有 FrontCore 的 `api.md` 是 naive-ui 视角的实现文档，只能作为提炼 spec 的输入，不能直接当规范。
2. **逃生舱统一命名 `XProps`**：替代现有实现中的 `NProps`。契约定义为「透传给底层组件库原生组件的属性对象」，各实现自行解释透传目标（NButton / ElButton / antd Button…）。配套规则：
   - 合并优先级：`XProps.xxx` ＞ 语义 prop ＞ 全局默认（沿用现有 XButton 规则，如 `XProps.size` ＞ `size` prop ＞ 全局 componentSize）。
   - `XProps` 内部属性跟随目标组件库，**不属于跨库一致性保证范围**，spec 中必须显式声明此边界。
   - 事件透传方式（Vue attrs 自动透传 vs React 显式处理）写在各 adapter 画像中。
3. **按系列（series）分层**：`pc`（现有 31 个组件）、`mobile`（预留）、`map`（预留）。系列是独立的生成单元；map 系列的适配维度是「框架 × 地图 SDK（高德/OpenLayers）」而非组件库，结构不变、画像内容不同。
4. **组件分级**：P0 基础组件保证全平台核心能力一致；P1 复杂组件（XDataTable、XForm 等）允许声明能力子集，缺失能力必须显式报告，禁止静默阉割。
5. **机器可读契约 `spec.json`**：与 spec.md 配套，结构化描述 props 类型/枚举/默认值/events/slots，让生成是「按数据填模板」而非凭感觉重写，并支持契约一致性校验。
6. **仓库私有自用**，暂不需要 license；生成 Skill（`generate-x-ui`）放在 aurora-skills 体系（`C:\Users\18258\.agents\skills\`），不在本仓库内实现，本仓库只放规范数据。

---

## 二、仓库目录结构（目标态）

```
x-ui-spec/
├── README.md                     # 仓库定位、结构说明、使用方式（如何配合 generate-x-ui Skill）
├── conventions/                  # 全局约定（跨系列通用）
│   ├── naming.md                 # 命名规范：X 前缀、系列命名空间（mobile/map 前缀策略）、文件/目录命名
│   ├── xprops.md                 # XProps 逃生舱契约：语义、合并优先级、跨库边界、事件透传
│   ├── theming.md                # 主题分层（A 层语义色 / B 层组件库变量）、暗色适配、禁止硬编码颜色
│   ├── structure.md              # 生成产物的目录结构约定（组件目录 = index + api.md + constant.ts 等）
│   └── spec-format.md            # spec.md / spec.json 的格式规范（模板说明 + 字段字典）
├── adapters/                     # 适配画像（框架 × 组件库 / SDK）
│   ├── vue-naive.md              # 基准画像：从 FrontCore 现有实现提炼
│   ├── vue-element.md            # 后续阶段补充
│   ├── react-antd.md             # 后续阶段补充
│   └── _template.md              # 画像模板
├── series/
│   ├── pc/
│   │   ├── README.md             # pc 系列组件清单 + 分级（P0/P1）+ 迁移状态表
│   │   ├── XButton/
│   │   │   ├── spec.md
│   │   │   └── spec.json
│   │   ├── XSelect/…
│   │   ├── XDataTable/…
│   │   └── …（共 31 个）
│   ├── mobile/
│   │   └── README.md             # 占位：系列范围、命名空间决策记录
│   └── map/
│       └── README.md             # 占位：适配维度为框架 × 地图 SDK 的说明
└── scripts/                      # 可选：spec.json 校验脚本（Node，校验必填字段/枚举合法性）
```

---

## 三、spec 模板规范

### 3.1 spec.md 模板

```markdown
# XButton

- 系列：pc
- 分级：P0
- 一句话定位：语义化按钮，统一类型/尺寸/图标入口。
- 参考实现：FrontCore src/components/ui/XButton（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| type | 'default'\|'primary'\|'success'\|'warning'\|'error'\|'info' | 'default' | 否 | 按钮语义类型，各实现映射到目标库近似类型 |
| size | 'tiny'\|'small'\|'medium'\|'large' | 全局组件尺寸 | 否 | 未传时响应式跟随全局主题尺寸 |
| icon | string | null | 否 | 图标名称字符串（图标集由 adapter 决定，基准为 Lucide） |
| XProps | object | {} | 否 | 逃生舱：透传底层组件属性，见 conventions/xprops.md |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| click | 原生事件对象 | 点击（disabled/loading 时不触发） |

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 按钮内容 | children |

## 默认行为与交互约定

- 尺寸优先级：XProps.size ＞ size prop ＞ 全局尺寸。
- loading 状态下点击不触发 click。
- （逐条列出，全部来自参考实现的可观察行为，不臆造）

## 能力边界

- XProps 内容跨库不一致（显式声明）。
- （其他降级/不支持项）

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 默认渲染 | 显示 default 类型按钮，内容来自 default slot |
| 2 | type="error" + click | 触发 click 回调 |
| 3 | 未传 size | 跟随全局尺寸，全局切换后响应式更新 |
| … | | |
```

### 3.2 spec.json 结构（示意，字段字典写在 conventions/spec-format.md）

```json
{
  "name": "XButton",
  "series": "pc",
  "tier": "P0",
  "description": "语义化按钮",
  "reference": "FrontCore/src/components/ui/XButton",
  "props": [
    {
      "name": "type",
      "type": "enum",
      "values": ["default", "primary", "success", "warning", "error", "info"],
      "default": "default",
      "required": false,
      "semantic": "按钮语义类型"
    },
    {
      "name": "size",
      "type": "enum",
      "values": ["tiny", "small", "medium", "large"],
      "default": "$global.componentSize",
      "required": false,
      "semantic": "尺寸，未传跟随全局"
    },
    { "name": "icon", "type": "string", "default": null, "required": false },
    { "name": "XProps", "type": "object", "default": {}, "escapeHatch": true }
  ],
  "events": [{ "name": "click", "payload": "NativeEvent" }],
  "slots": [{ "name": "default", "reactEquivalent": "children" }],
  "behaviors": ["尺寸优先级 XProps.size > size > 全局", "loading 时不触发 click"],
  "acceptance": [
    { "id": 1, "scene": "默认渲染", "expect": "default 类型，内容来自 default slot" }
  ]
}
```

> 注意：`tertiary` 这类 naive-ui 特有枚举值是否进入契约，打样时决策——原则：**语义可跨库映射的进契约，纯库特有的放 XProps 或画像备注**。

---

## 四、执行阶段（按顺序，每阶段有验收）

### Phase 0：仓库初始化

1. clone 私有仓库到本地（如 `D:\Code\x-ui-spec`）。
2. 建立第二节的全部目录骨架 + README + conventions 5 份文档 + `adapters/_template.md` + mobile/map 占位 README。
3. `conventions/naming.md` 中记录待决策项：mobile 系列前缀（沿用 X 如 `XMobileButton` vs 独立前缀如 `MButton`）、map 系列前缀。**先记录为开放问题，不阻塞 pc 系列**。
4. 提交推送。

**验收**：目录结构与第二节一致；conventions 内容完整覆盖 1.3 节全部决策。

### Phase 1：三组件打样（关键阶段）

从 FrontCore（develop 分支）读取源码 + api.md，提炼框架无关契约：

| 组件 | 代表的问题域 | 分级 |
|------|-------------|------|
| XButton | 简单语义组件、XProps、全局尺寸联动 | P0 |
| XSelect | 枚举映射、v-model 双向绑定、options 数据契约 | P0 |
| XDataTable | 最复杂：分页/列渲染/slots/渲染函数跨框架差异 | P1 |

产出：3 × (spec.md + spec.json)，并同步完善 `conventions/spec-format.md` 和 `adapters/vue-naive.md`（基准画像：type/size 枚举映射表、事件透传方式、主题变量对接、全局尺寸来源）。

**打样要点**：
- 只提炼「可观察行为」，逐条对照源码验证，不臆造能力。
- XDataTable 允许声明能力子集，把「哪些能力核心、哪些可降级」写清楚。
- v-model → React value/onChange 的转换规则写入 vue-naive 画像的「跨框架备注」或 spec-format 通用规则。

**验收（需用户确认后才进入 Phase 2）**：用户审阅 3 份 spec，确认模板粒度、字段设计、能力边界表述可用。

### Phase 2：批量迁移其余 28 个 pc 组件

组件清单（FrontCore `src/components/ui/`）：
XApprovalTimeLine、XCard、XCascader、XCharts、XCheckbox、XCopyText、XDatePicker、XDetail、XDialog、XDrawer、XEmpty、XFilePreview、XFilePreviewDialog、XForm、XIcon、XImage、XImagePreviewDialog、XInput、XLoading、XRadio、XRadioBox、XSearchForm、XSegmented、XText、XTitle、XTooltip、XTreeSelect、XUpload。

- 按打样模板逐个提炼；建议按复杂度分批提交（表单类 / 展示类 / 弹层反馈类）。
- 维护 `series/pc/README.md` 的清单表：组件 | 分级 | 状态（待迁移/已完成）| 备注。
- XForm、XCharts 等重组件标 P1，明确能力子集。
- 若写了校验脚本，对全部 spec.json 跑一遍校验。

**验收**：31/31 完成；清单表无遗漏；spec.json 全部通过格式校验（或人工核对字段齐全）。

### Phase 3：补充第二适配画像

- 完成 `adapters/vue-element.md`（推荐先做，同框架换库，差异集中在枚举映射/API 命名/主题变量）。
- 或 `adapters/react-antd.md`（跨框架，需覆盖 slots→children/render props、v-model→受控组件、事件透传差异）。
- 用 _template.md 保证画像结构一致：枚举映射表、双向绑定约定、尺寸/主题对接、事件透传、图标集、已知能力缺口。

**验收**：画像覆盖 31 个组件涉及的底层组件映射；缺口显式列出。

### Phase 4：生成 Skill（在 aurora-skills 仓库执行，不在本仓库）

- 用 `maintain-aurora-skills` 流程创建 `generate-x-ui` Skill。
- Skill 工作流：确认系列 + 框架 + 组件库 → 读本仓库 spec + adapter → 逐组件生成实现 + api.md + demo → 类型检查/构建 → 按 spec 验收用例冒烟 → 输出契约覆盖矩阵（已实现/降级/缺失）。
- Skill 中写明本仓库本地路径（如 `D:\Code\x-ui-spec`）。

**验收**：在一个测试项目（vue+element 或 react+antd）真实生成一次，P0 组件验收用例全过，缺口有显式报告。

### Phase 5：FrontCore 存量改造（可选，独立决策）

- 现有实现 `NProps` → `XProps` 属不兼容变更：可保留 `NProps` 为 deprecated 别名过渡，或 0.x 阶段直接改并同步全部使用处。
- 此阶段改动 FrontCore 业务代码，**须用户单独确认后另行执行**，不属于本仓库建设范围。

---

## 五、约束与注意事项

1. 本仓库是**纯规范数据仓库**：Markdown + JSON 为主，不放组件实现代码；校验脚本可选（Node）。
2. 提炼 spec 时**只读** FrontCore 源码，不修改 FrontCore 任何文件、不切它的分支（当前 develop）。
3. 契约中禁止出现 naive-ui 专有 API 名（NProps、NButton 等）——它们只允许出现在 `adapters/vue-naive.md` 和 spec 的「参考实现」注记里。
4. 所有「不支持/降级」必须显式声明，禁止静默省略能力。
5. 每阶段完成即 commit + push（私有仓库）；提交信息用中文，说明阶段与内容。
6. 开放问题集中记录在 conventions/naming.md 与 series/*/README.md，不阻塞主线。
7. Phase 1 结束必须停下等用户确认打样质量，再进 Phase 2。