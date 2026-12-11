# x-ui-spec 待办执行计划

> 本文档是 `x-ui-spec-plan.md`（原始建设计划）的**续篇**，记录已完成进度与剩余待办。执行者：AI Agent（在 x-ui-spec 目录下开启会话，先读本文档与原计划）。
> 更新时间：2026-12-11。远端：`yeyongzhi/x-ui-spec`（develop 分支）。

---

## 一、已完成进度（不要重做）

| 阶段 | 状态 | 说明 |
|------|------|------|
| Phase 0 仓库初始化 | ✅ | 目录骨架、README、conventions 5 份、画像模板、系列占位（提交 c8757a6） |
| Phase 1 三组件打样 | ✅ | XButton/XSelect/XDataTable 契约 + vue-naive 基准画像 + 校验脚本，**用户已确认质量**（74efaa5） |
| 画像瘦身 | ✅ | 「组合级规则 + 例外」原则固化进 _template.md，vue-naive.md 约 80 行（4e5587a） |
| Phase 2 批量迁移 | ✅ | 31/31 契约齐备，校验全过；三批提交（b9bf803 / a5fb1e8 / 695d383），清单与画像收尾（d5af558） |
| Phase 3 第二画像 | ✅ | adapters/vue-element.md（草案，165 行）：28 种底层映射全覆盖、27 条缺口、5 个 P0 缺口附适配方案、6 项待核实（e203b06） |
| Phase 4 Skill 创建 | ✅ | generate-x-ui 已写入 aurora-skills（sort-skills/development/frameworks/generate-x-ui/），lint 通过，junction 同步到 5 个 Agent 目录 |
| Phase 4 测试项目 | ✅ | D:\Code\x-ui-test 就绪：Vue3 + TS + Vite + element-plus 2.14.9（满足画像全部版本门槛）+ Pinia + Tailwind 4 + @lucide/vue + Vitest |

### 已就绪的测试项目设施（不要重建）

- `src/stores/theme.ts`：useThemeStore（componentSize 响应式 + mode 明暗，html.dark 类已接）
- `src/components/ui/events.ts`：callEventHandlers（函数数组回调工具）
- `vitest.config.ts` + `src/test/setup.ts`：jsdom 环境、ElementPlus/Pinia 全局插件、ResizeObserver/canvas 兜底
- 组件目录约定：`src/components/ui/X<名>/`（index.ts + index.vue + constant.ts + api.md），统一出口 index.ts；demo 放 `src/views/test/`

---

## 二、待办任务（按顺序执行）

### Task 1：Phase 4 真实生成验证（核心待办）

**目标**：在 D:\Code\x-ui-test 按 generate-x-ui Skill 工作流真实生成一次 vue+element 实现，验收标准见原计划 Phase 4。

1. 先 `git -C D:\Code\x-ui-spec pull` 确保契约最新；跑 `node scripts/validate-specs.mjs` 确认 31 份合法。
2. 按 Skill 工作流生成 31 个组件（建议派子代理分批：基础组件 → 表单 → 展示 → 弹层复合；上次单代理全量生成被用户中止，**建议先小批量 3–5 个组件验证质量再铺开**）。
3. 生成依据：spec.json（主数据）+ vue-element.md 画像（映射/缺口适配方案）。画像 §8 的 5 个 P0 缺口适配方案必须落实：
   - XSelect 溢出 Tooltip 自实现（DOM 测宽 + ElTooltip）
   - 回调 option 反查补齐（element 单参数 → 契约双参数）
   - XDatePicker 草稿缓冲（点选即提交 → 确认提交/关闭丢弃）
   - XDialog 关闭分流（before-close 全路径 → 仅 close 路径可拦截）
   - XLoading 自绘 spinner（无内联库组件）
4. 依赖补装：echarts（XCharts）、xlsx（XDataTable 导出）；XFilePreview 系重型渲染器可降级为下载/新标签打开并显式记录。
5. XUpload 测试项目无真实端点：http-request 接 mock 上传函数，api.md 注明。
6. demo 页按批次建 3 个（表单/展示/弹层），覆盖各组件 spec 全部验收用例并标注编号；加全局尺寸/明暗切换控件。
7. 类型检查与构建零错误：`pnpm exec vue-tsc --noEmit` + `pnpm build`。
8. dev server 真实访问验证 + Vitest 冒烟：**P0 组件验收用例全过**，P1 核心能力用例全过。

**验收**：P0 验收用例全过；缺口有显式报告（契约覆盖矩阵）。

### Task 2：契约覆盖矩阵报告

生成完成后输出逐组件矩阵（组件 | 契约项 | 已实现/降级/缺失 | 原因），降级与缺失禁止静默。报告放测试项目（如 `D:\Code\x-ui-test\coverage-report.md`），不放规范仓库。

### Task 3：画像待核实点回写

vue-element.md §9 的 6 项待核实，在生成对应组件时用 element-plus 源码/文档核实，结论回写画像（x-ui-spec 仓库提交推送，中文提交信息）：

1. ElInput 触发 change 校验的精确时机
2. ElInputNumber change 事件参数签名
3. ElTreeSelect props.disabled 字段重映射
4. ElTooltip 关闭过渡动画方式
5. month/year/quarter/week 单选面板确认按钮渲染条件
6. ElSelect options 数组 prop 在 2.10.5 边界版本行为

核实后画像状态可从「草案」升「可用」（以真实生成验证通过为前提）。

### Task 4：aurora-skills 仓库提交（需用户确认）

generate-x-ui Skill 新目录目前在工作区未提交（维护流程约定不主动 commit）。用户确认后在 D:\aurora-skills 提交：`sort-skills/development/frameworks/generate-x-ui/`。若真实生成暴露 Skill 工作流问题，先修 SKILL.md 再提交，并重跑 `python scripts/lint-skills.py --strict` 与 `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\link-skills.ps1`。

### Task 5（可选，独立决策）：react-antd 第三画像

原计划 Phase 3 的备选路线。跨框架画像需覆盖 slots→children/render props、v-model→受控、事件透传差异。用 _template.md 结构，遵守「组合级规则 + 例外」原则。**启动前问用户是否需要**。

### Task 6（可选，须用户单独确认）：Phase 5 FrontCore 存量改造

原计划 Phase 5，**不属于本仓库建设范围，改动 FrontCore 业务代码须用户单独确认后另行执行**。内容：NProps → XProps 不兼容变更（deprecated 别名过渡或 0.x 直接改）。

另有 Phase 2 提炼发现的 FrontCore 存量问题（已记录在各 spec notes，修复属 Phase 5 决策范围）：

- text 扩展名双重标准：XFilePreview 支持 md/json/yaml 等，XFilePreviewDialog 只认 txt 且解析算法不同（md 分流到弹窗会提示不支持并自动关闭）
- 禁用合并三种规则并存：XCheckbox/XRadio 逻辑或、XSearchForm 空值合并、其余 XProps 优先
- 下载登录态不统一：文件预览带登录态 Blob，图片预览裸 a 标签
- 关闭拦截不对称：XDialog ESC/遮罩不可阻止，XDrawer 无拦截
- XImage 边框不随暗色变化

---

## 三、约束（沿用原计划第五节）

1. 规范仓库只放 Markdown + JSON + 校验脚本，不放组件实现。
2. FrontCore 全程只读，不切分支。
3. 契约正文禁 naive-ui 专有名词（校验脚本会查）。
4. 所有不支持/降级显式声明，禁止静默阉割。
5. 每阶段完成即 commit + push（develop），中文提交信息。
6. 开放问题记录在 conventions/naming.md 与 series/*/README.md，不阻塞主线。
7. 测试项目与 aurora-skills 的 git 操作须用户明确要求才做。