# 适配画像：Vue 3 + element-plus

> 「契约 → 目标组合」翻译规则，允许出现 element-plus 专有 API 名。
> **书写原则**：只写组合级通用规则 + 例外；组件级事实（默认值、行为、合并例外、验收）一律以 `series/<系列>/<组件>/spec.json` 为单一事实源，本文不重复。无例外的组件不进表。
> 对照基准：`adapters/vue-naive.md`。同框架（Vue 3），差异集中在组件形态、枚举、回调签名与主题机制。

## 0. 画像元信息

- 框架：Vue 3（`<script setup lang="ts">` + Composition API）+ Pinia + Tailwind CSS（同基准）
- 组件库：element-plus **≥ 2.14.5**（quarter/quarterrange 类型需 2.14.5；yearrange 需 2.8.0；Select options 数组 prop 需 2.10.5；show-confirm 需 2.11.0；Radio/Checkbox value prop 需 2.6.0）；核实基线 2.14.9
- 图标：沿用 `@lucide/vue`（决策见 §6）；echarts、xlsx、文档渲染器、项目请求层等非库依赖不变
- 状态：**可用**（2026-12-12 真实生成验证全批通过：31/31 组件、384 契约冒烟用例全绿、浏览器实测通过、覆盖矩阵显式留痕；§9 六项待核实全部完成源码级核实；真实生成中修正画像 2 处、沉淀通用手法 3 条）
- 参考来源：element-plus 官方中文文档（button/select/table/date-picker/datetime-picker/dialog/drawer/form/upload/config-provider/theming/dark-mode/image/loading/tooltip/popover/tree-select/cascader/pagination/input/input-number/radio/checkbox/switch/steps/card/text/skeleton/select-v2）+ GitHub dev 分支源码核实（dialog use-dialog、date-picker-panel、time-picker composables/utils、upload-content）；FrontCore 只读对照

## 1. 底层组件映射

默认规则：`X<名>` → `El<名>`（模板 kebab `el-<名>`），XProps 类型为对应 `Partial<El组件Props>`。**核心形态差异：element 多为子组件组合式**（el-option / el-table-column / el-radio / el-checkbox / el-step / el-col），契约的数据数组须由适配层 `v-for` 生成子组件（或改用新版数据 prop，见各行）。仅列组合/特殊映射：

| X 组件 | 底层组件 | 说明 |
|--------|----------|------|
| XButton | ElButton | 无 focusable prop，内置「不可聚焦」以 `tabindex="-1"` attrs 模拟；icon 经 default 插槽左侧 XIcon 渲染（icon prop 虽可传组件，但尺寸联动走 XIcon） |
| XSelect | ElSelect + ElOption + ElTooltip | options 数组 `v-for` 生成 ElOption（≥2.10.5 可直接传 `options` prop，props 别名默认 label/value/disabled 同构）；溢出 Tooltip 无库对应，须自实现（§8）；外层 `w-full` 测宽容器同基准 |
| XDataTable | ElTable + ElTableColumn + ElPagination + 工具栏 | 列数组 → `v-for` ElTableColumn；**分页外置**独立 ElPagination；工具栏 XIcon/XTooltip/XText + ElPopover/ElCheckbox/ElScrollbar；空态 XEmpty、加载 XLoading（或 v-loading）；默认导出仍依赖 `xlsx` |
| XDatePicker | ElDatePicker | 11 种 type 全覆盖（版本门槛见 §2）；草稿/预设/footer 行为差异大，见 §3、§8 |
| XDialog | ElDialog | `show` → `modelValue` 改名接线；关闭拦截路径差异见 §5、§8；内容滚动/最大高度/loading 指示自实现 |
| XDrawer | ElDrawer | `placement` → `direction` 枚举映射；`width/height` 按方向合一为 `size`；footer 作用域回调自实现（无内置按钮，同契约） |
| XForm / XSearchForm | ElForm + ElFormItem + ElRow/ElCol | 无内置栅格（无 NGrid/NFormItemGi 对应），24 栅格用 ElRow `:gutter` + ElCol `:span` 组合；字段控件按 type 映射到对应 El 组件 |
| XUpload | ElUpload | 统一上传经 `http-request` 自定义；水印/压缩 canvas 工具链与库无关，沿用基准实现；端点适配见 §8 |
| XLoading | v-loading 指令 / ElLoading.service + 自绘 spinner | **无模板级内联加载组件**（el-skeleton 是骨架屏非转圈）；尺寸/插槽能力须自绘，见 §8 |
| XTooltip | ElTooltip | **插槽语义互换**：契约 trigger 插槽 → element default 插槽（触发元素，单根）；契约 default 插槽 → `#content`；trigger prop 默认 hover、支持 click，同契约 |
| XTreeSelect | ElTreeSelect | 数据 prop 名为 `data`（非 options）；契约 key 字段经 `node-key="key"` 绑定；filterable/clearable 继承 ElSelect（默认 false，须置 true）；过滤须配 `filter-node-method` |
| XCascader | ElCascader | `options` 同名直传；props 别名默认 value/label/children/disabled 与契约同构；**须置 `props.emitPath=false`**（默认 true 返回路径数组，契约单选为节点 value）；多选经 `props.multiple` |
| XApprovalTimeLine | ElSteps + ElStep | direction 默认 horizontal（契约默认 vertical 须显式传）；节点三态经各 ElStep `status` 显式指定（不依赖 active 索引推算）；勾选图标经 `:icon` 传 Lucide 组件；描述区经 description 插槽 |
| XCard | ElCard + 根容器包裹 | 无 title prop → header 插槽自绘标题（XTitle），强制清空 `header` prop 防双标题；hoverable → `shadow`（never/hover）；footer 插槽 ≥2.4.3；attrs 落根容器同基准 |
| XText / XTitle | ElText + 字号类 / 自绘装饰 | ElText size 仅三档，八级字号阶梯用 CSS 字号类自实现；XTitle 竖条/tooltip/extra 自绘；tips 提示色走主题变量 |
| XImage | ElImage（不启用 preview-src-list）或原生 img | 契约预览=新标签开原图，**不得**用 preview-src-list（那是灯箱）；fit 枚举同名直传；宽高/边框/点击自实现 |
| XDetail 图片字段 | ElImage `preview-src-list` + `initial-index` | 组内放大预览可用库灯箱（契约允许）；附件字段走 XFilePreview |
| XInput（number 字段） | ElInput / ElInputNumber | ElInputNumber 无 clearable（§8）；pair 双输入模式无对应（§8） |
| XCheckbox / XRadio / switch 字段 | ElCheckbox(Group) / ElRadio(Group) / ElSwitch | options → `v-for` 子组件，**用 `value` prop 传值**（≥2.6.0；label 兼作值已废弃，3.0 移除），label 只作显示文本 |
| XIcon / XCharts | @lucide/vue / echarts | 非 element 组件，跨库不变 |
| XRadioBox / XSegmented / XEmpty / XCopyText / XImagePreviewDialog | 原生自绘 | 无库映射问题，仅主题变量名随 B 层更换；XImagePreviewDialog 外壳随 XDialog |
| XFilePreview / XFilePreviewDialog | 组合实现 | 预览渲染器（pdf/docx/xlsx）、带登录态 Blob 下载、请求层均不变；外壳随 XDialog/XTooltip/XButton 等映射 |
| （基准 NScrollbar / NElement 使用处） | ElScrollbar / 原生元素或 ElText `tag` | 滚动容器与抽象元素包装的对应物 |

## 2. 枚举映射

默认规则：同名枚举直传（primary/success/warning/info、fit、trigger 等）。**降级例外**：

| 契约值 | element-plus 值 | 说明 |
|--------|-----------------|------|
| size `tiny` | `small` | **降级，生成时必须显式报告**（element 无 tiny 档） |
| size `medium` | `default`（不传/`'default'`） | element 三档 large/default/small，medium 语义对应默认档 |
| size `small` / `large` | 同名 | 直传 |
| type `default` | 不传 type | element 无 `'default'` 取值，默认外观=省略 type |
| type `error` | `danger` | 语义近似映射 |
| XProps.type `tertiary` | 无对应 | naive 特有，降级为 default 并显式报告（同基准画像约定） |
| 文字按钮（XProps） | `text` boolean prop | `type="text"` 已废弃（3.0 移除），不得生成 |
| XDrawer placement right/left/top/bottom | `rtl`/`ltr`/`ttb`/`btt` | direction 默认 rtl，与契约默认 right 一致 |
| XDialog size 档位 | `width` 像素值 | 映射表以 spec defaults.sizeToWidth 为准，不在此抄写 |
| XUpload status pending/uploading/finished/error | `ready`/`uploading`/`success`/`fail` | removed 无对应（元素从列表移除），见 §8 |
| XText/XTitle/XDetail 八级字号 | CSS 字号类 | ElText size 仅 large/default/small，阶梯自实现 |

**XDatePicker type 逐一映射**（element 枚举经官方文档 + 源码核实）：

| 契约 type | element type | 缺口 |
|-----------|--------------|------|
| date / datetime / week / month / year / daterange / datetimerange / monthrange | 同名 | 无（week 存在） |
| yearrange | `yearrange` | 需 ≥2.8.0 |
| quarter / quarterrange | `quarter` / `quarterrange` | 需 ≥2.14.5；低版本**不支持，必须报告或升级** |

- element 另有 dates/years/months/quarters 多选类型，不在契约内，经 XProps.type 使用。
- options（label/value/disabled）结构：ElSelect options prop / ElOption、ElCascader props 默认别名均与契约同构；ElTreeSelect 契约 key 字段经 node-key 绑定；功能列 type（selection/expand/index）→ ElTableColumn `type` 同名直传。
- XForm/XSearchForm 的 showFeedback:false → ElForm `:show-message="false"`；labelPlacement left → `label-position="left"` 且须配 `label-width`（可用 auto）。

## 3. 双向绑定约定

- **写法推荐（conventions/xprops.md「双向绑定写法推荐」）：Vue 组合新代码一律 `v-model`**；XProps.value/onChange 旧写法通道仅限存量迁移，demo 与示例必须以 v-model 为主用例。
- 契约 `model: true` → `modelValue` + `update:modelValue`，与 element v-model 一致；**弹层类改名接线**：XDialog/XDrawer/XFilePreviewDialog/XImagePreviewDialog 的 `show` → 内部 `:model-value="show"`，底层 `update:model-value` 转发为 `update:show`。
- 值优先级例外（`modelValue` ＞ `XProps.value` 等）以各 spec behaviors 为准；element 无独立 `value` prop，XProps.value 回退须由适配层并入 modelValue 计算。
- **回调签名差异（核心）**：element 的 change/update:modelValue 多为单参数 `(value)`，naive 为 `(value, option[, path/meta])`。适配层须按 value 从 options/data 反查补齐 option（多选为数组）、path（Cascader 可查 options 树或 getCheckedNodes）、meta（TreeSelect 操作元信息无对应，降级为可构造的节点信息并报告），再完整转发原回调。
- **清空空值**：element `value-on-clear` 默认 undefined（日期类默认 null）；选择类组件统一置 `value-on-clear=null`（可经 ElConfigProvider 全局下发）以符合契约 null 受控空值；ElInput 清空输出 `''`，与 XInput 规范化一致。
- **函数数组回调**：element 不支持，沿用共享工具 `callEventHandlers` 模拟（逐个调用、保留参数、任一返回 false 视为拒绝）。
- **XDatePicker 草稿机制**：element 点选即经 pick 立即提交 update:modelValue（datetime 保持面板打开但值已外发），**无契约草稿语义**；shortcuts 点击同样立即提交并关闭面板（源码核实，不受 show-confirm 影响）。适配层须内部缓冲草稿、按确认/关闭路径决定提交或丢弃，方案见 §8。值格式：内部置 `value-format="x"` 得毫秒时间戳**数字**（源码 `if (format === 'x') return +date`；大写 X 无此转换，禁用）；XProps.valueFormat/format 按 spec 优先级覆盖。
- **XDatePicker 面板显隐**：无 visible/open prop，经 expose `handleOpen/handleClose`（≥2.2.16）+ `visible-change` 事件接线 XProps.show 受控。
- ElPagination：`v-model:current-page` / `v-model:page-size`；`current-change/size-change` 官方已标注废弃，生成实现用 `update:current-page/update:page-size`。
- XDialog `before-close` 为 `(done) => void` 形态（调 done 才关闭），与契约 onClose 返回 false 拦截的转换见 §5。
- **弹层类关闭管线通用手法（真实生成沉淀）**：element 弹层的 `update:modelValue(false)` 在过渡 afterLeave 才发出（jsdom 中过渡不完成，测试监听不到）→ 实现应**自监听 ESC/同步直发 `update:show`**，并对底层回发的 `update:model-value` 做去重（相同值忽略），避免双发与测试盲区。

## 4. 尺寸与主题对接

### 全局尺寸（契约哨兵 `$global.componentSize` 的落地）

- 来源沿用 Pinia `useThemeStore().componentSize`（响应式、持久化），经根级 `ElConfigProvider :size` 响应式下发；枚举映射见 §2（tiny→small 降级须报告）。
- element 尺寸经 provide/inject 自动级联到子组件，**无需** naive 式 component-options 工厂（约 30 组件逐个配置）；DatePicker/Pagination 连带尺寸问题不存在。
- ElConfigProvider 仅有 button/link/card/dialog/message/table 等有限分组配置，无逐组件默认值入口；组件内置默认仍在各 X 组件合并层实现。

### 主题

- A 层语义色 → `:root` 下 `--el-color-primary / --el-color-success / --el-color-warning / --el-color-danger / --el-color-info`；自绘组件取色用自建语义变量（如 `--primary-color`），禁止硬编码。
- **库坑**：运行时只改基础色变量**不会联动** light-3…light-9 / dark-2 派生档与 `-rgb` 伴生变量，须一并设置各派生档，或编译期 SCSS `@forward 'element-plus/theme-chalk/src/common/var.scss' with ($colors: ...)` 覆盖。
- 暗色：`html` 加 `dark` 类 + 入口 `import 'element-plus/theme-chalk/dark/css-vars.css'`（官方推荐，可配 VueUse useDark）；与基准 `html[data-theme]` 双轨并存（Tailwind `dark:` 变体改按 `.dark` 类策略）。无 darkTheme prop 对应物。
- 字号 rem 缩放：`<html>` font-size 行内样式驱动，同基准。
- 圆角等风格：组件级 CSS 变量（如 `--el-border-radius-base`）覆盖；无 naive peers/InternalSelection 类库坑。
- Provider 级默认清单：`size`、`locale`（zh-cn）、`empty-values`/`value-on-clear`（null）、**`button.autoInsertSpace=false`**（element 默认对两字中文按钮自动插空格，「确定」会变「确 定」，必须关闭以保持契约文案）、dialog/table 分组按需。

## 5. 事件透传方式

- 单根组件 attrs 自动透传、包裹/多根组件经 XProps `onXxx`、`getCurrentInstance().vnode.props?.onXxx` 判断绑定（XDataTable export、XDialog 内置按钮渲染）——均同基准。
- **element 关键事件名差异**：Select `visible-change`/`clear`/`remove-tag`；Table `selection-change(newSelection[])`/`current-change(currentRow, oldCurrentRow)`/`sort-change`；Dialog/Drawer `open/opened/close/closed`（显隐绑定是 update:modelValue，无 update:show）；DatePicker `visible-change(boolean)`/`calendar-change`；Pagination 见 §3。
- **Upload 钩子是 props 不是 emits**（on-success/on-error/on-change/on-remove/on-progress/on-preview/on-exceed），`@success` 等 v-on 写法无效，必须经 XProps 传入。
- **XDialog 关闭拦截不对称的接线（P0）**：源码核实 element `before-close` 统一拦截关闭按钮、ESC、遮罩三条路径（外部 modelValue=false 绕过）。契约要求仅 close 路径可拦截、ESC/遮罩不可阻止 → 适配方案：置 `close-on-press-escape=false` 并自监听 ESC 直接 emit update:show(false)；`close-on-click-modal` 默认 false（契约遮罩不关闭）；before-close 仅承接关闭按钮路径，onClose 返回 false → 不调用 done()。使用者经 XProps 开启遮罩关闭时 before-close 会连带拦截遮罩路径，与契约不符，须显式报告该行为差异（或在 before-close 内按触发源分流，方案生成前定案）。
- XDrawer 无关闭拦截（契约如此）：不接 before-close，除非 XProps 显式传入；`close-on-click-modal` 同样默认 true，须按契约置 false（Dialog/Drawer 通用）。
- 自绘组件 attrs/XProps 层叠例外（XText/XEmpty/XCopyText 等）同基准，精确顺序以各 spec behaviors 为准。

## 6. 图标集

- **决策：沿用 Lucide（`@lucide/vue`）**，不强制换 `@element-plus/icons-vue`——图标集与组件库解耦，契约 icon 为名称字符串，换集会破坏名称一致性。
- element 接受组件的图标入口（ElButton `icon`、ElStep `icon`、`prefix-icon` 等）可直接传 Lucide 组件对象；名称字符串仍经 XIcon 解析渲染。
- 尺寸联动规则（按钮尺寸→图标像素等）属组件行为，见各 spec defaults。

## 7. XProps 透传目标

- 组合级规则：`XProps` 声明为 `Partial<对应 El 组件 Props>`（类型从 element-plus 导入）；合并优先级 `XProps ＞ 语义 prop ＞ 内置默认/全局` 同 conventions/xprops.md；字段级拦截例外以各 spec behaviors 为准。
- **数据数组 → 子组件生成是本画像核心落地手法**：columns → `v-for` ElTableColumn（`key→prop`、`title→label`、width/minWidth 同名、功能列 type 同名、`render` → `#default` 作用域插槽 `{ row, column, $index }`，仍返回 VNode；纯文本 render 可走 `formatter(row, column)`）；options → `v-for` ElOption/ElRadio/ElCheckbox（value prop）；fields 栅格 → ElRow/ElCol。
- pagination 契约字段映射：`page→current-page`、`pageSize→page-size`、`itemCount→total`、`showSizePicker→layout 含 sizes`、`pageSizes→page-sizes`（element 默认 [10,20,30,40,50,100]，须按契约内置默认覆盖）。
- 空值单元格 `-`：element 默认渲染空，经统一 formatter/插槽兜底实现（0/false/空串保持原值，规则见 spec）。
- XProps 中 naive 专有字段（`scrollX`、`flexHeight`、`remote`、`renderOption`、`defaultUpload`、`customRequest`、`fileList` 等）**不自动转换**：XProps 内容跟随目标库（契约边界）；但契约数据结构的适配对应物必须接线——customRequest→`http-request`、defaultUpload=false→`auto-upload=false`、fileList→`file-list`、show→modelValue。无法对应的字段忽略并报告（§8）。
- 动态插槽透传同基准，插槽名集合跟随 element（如 ElUpload trigger/tip/file、ElCascader default `{ node, data }`）。
- **外壳组件复用语义组件时的接线规则（真实生成沉淀）**：语义 prop（如 XDialog 的 `size`/`contentScroll`/`showFooter`）对 element 是**惰性属性而非库 prop**，经 XProps 透传不会生效——外壳固定语义组件的值必须走语义 prop 接线（组件内部绑定），不能指望经 XProps 落到底层。
- XForm reset() 沿用组件内深快照实现（不依赖 ElForm resetFields 的初始值机制），validate/restoreValidation 经 ElForm `validate()`（返回 Promise）/`clearValidate()` 接线。

## 8. 已知能力缺口

缺口类型：不支持 / 降级 / 行为差异。**P0 组件核心缺口标注「生成前须解决」**。

| 组件 | 契约能力 | 缺口类型 | 说明与降级方案 |
|------|----------|----------|----------------|
| 全局（XButton 等） | tiny 尺寸档 | 降级 | element 无 tiny，tiny→small，**生成时必须显式报告**；medium→default |
| XButton | 内置 focusable:false | 行为差异 | 无 focusable prop，以 tabindex="-1" attrs 模拟，XProps 可覆盖 |
| XDataTable | 分页内置、remote 模式 | 行为差异 | ElPagination 外置组合、受控接线；element 无 remote 概念，默认不切片即服务端分页语义，本地分页须自行切片 |
| XDataTable | columns 数组 + render 渲染函数 | 行为差异 | v-for ElTableColumn 生成；render→#default 作用域插槽（VNode 形态不变，P1 可降级须报告） |
| XDataTable | scrollX / flexHeight / 自动列宽 | 不支持/降级 | 无 scrollX prop→列宽合计超容器自然横向滚动；flexHeight→height/max-height + flex 布局自实现；96–320px 自动列宽估算自实现 min-width（P1 可降级） |
| XSelect | 选项溢出 Tooltip、renderOption | 不支持 | 无 renderOption prop→ElOption default 插槽内自实现 DOM 测宽 + ElTooltip；外部自定义渲染经插槽传入时内置提示不生效（**P0，生成前须解决**） |
| XSelect/XCascader/XTreeSelect | 回调 (value, option[, path/meta]) | 行为差异 | element 单参数，适配层按 value 反查 options/data 补齐；TreeSelect meta 无对应物，降级构造并报告（**P0，生成前须解决**） |
| XDatePicker | 草稿值/确认提交 | 行为差异 | element 点选即提交（datetime 亦然）、shortcuts 点击立即提交并关闭（源码核实）→适配层缓冲草稿：面板打开期间拦截 update:modelValue 存草稿，确认路径提交、关闭丢弃；有确认类型**不用原生 shortcuts**，自绘预设区（面板外或 popper-class 注入）（**P0，生成前须解决**） |
| XDatePicker | 非 datetime range 的「清除+确认」操作区 | 不支持 | 源码核实 daterange/monthrange/yearrange/quarterrange 面板无 footer（仅 showTime 类型渲染）→自绘操作区或降级为选完即提交并显式报告；XProps.actions=null→show-footer=false；**已核实（§9-5）：month/year/quarter/week 单选面板 footer（含确认按钮）永不渲染，show-confirm 无效，确认机制完全自绘** |
| XDatePicker | XProps.show 面板显隐受控 | 不支持 | 无 visible prop→expose handleOpen/handleClose + visible-change 接线 |
| XDatePicker | quarter/quarterrange 类型 | 版本缺口 | 需 element-plus ≥2.14.5（yearrange ≥2.8.0）；低版本不支持，必须报告 |
| XDialog | 关闭拦截仅 close 路径 | 行为差异 | before-close 全路径拦截（含 ESC/遮罩）→§5 分流方案（**P0，生成前须解决**）；XProps 开启遮罩关闭时的拦截不对称须报告 |
| XDrawer | width/height 字符串（'50vw'/'50vh'） | 已核实无需降级 | ~~size 仅接受 px 数字或百分比字符串~~ **修正（2026-12-12，element-plus 2.14.9 源码）：size 直接作为 style 值原样生效，'50vw'/'50vh' 可直传**（仅 resizable 模式才解析为数字） |
| XForm | 栅格布局 / trigger 兜底 | 行为差异 | ElRow/ElCol 组合，gap 行间距用 CSS 自实现（gutter 仅横向）；input→trigger:'change'（**已核实（§9-1）：element 由 watch(modelValue) 驱动 validate('change')，值变即校验，与 blur/Enter 的 change 事件解耦**，trigger:'blur' 兜底须适配层实现或显式报告）；label left 须配 label-width |
| XForm number 字段 | 默认 clearable | 不支持 | ElInputNumber 无 clearable prop→外包清空入口或降级报告（P1 可降级） |
| XUpload | 统一上传端点 POST /upload | 可替换依赖 | http-request 内接项目请求层（令牌/解包/错误提示）；跨项目生成必须替换端点与封装，水印/压缩 canvas 链路沿用 |
| XUpload | 校验失败不入库 | 行为差异 | element before-upload 返回 false 时文件**先入列表再 onRemove**（源码核实）→适配层抑制多余 remove 回调与 on-change 双触发，净效果保持契约 |
| XUpload | 文件项 id/status/removed、openOpenFileDialog | 行为差异/不支持 | uid(number)↔id(string) 双向映射；removed 无对应（从列表移除）；无打开文件对话框 expose→触发区 DOM click 自实现 |
| XLoading | 内联组件、size 数字、icon/description 插槽 | 不支持 | 无模板级 loading 组件、v-loading 无尺寸控制→自绘 spinner 遮罩（主题变量取色），v-loading 仅用于简单包裹场景（**P0，生成前须解决**） |
| XText/XTitle/XDetail | 八级字号阶梯 | 降级 | ElText 仅三档→CSS 字号类自实现阶梯，语义色仍走 ElText/变量 |
| XInput | 成对输入 [string,string] | 不支持 | 无 pair 模式→双 ElInput 组合或降级报告（经 XProps 的库特有模式，不在核心契约） |
| XCard | hoverable / title | 行为差异 | shadow never/hover 映射；无 title prop→header 插槽自绘、强制清空 header prop |
| 函数数组回调 | naive 多回调特性 | 降级 | callEventHandlers 模拟（共享工具与库无关，沿用） |
| XCharts | 全部能力 | 不受影响 | echarts 跨库不变，option/自动缩放/暴露方法原样 |
| XRadioBox/XSegmented/XEmpty/XCopyText/XImagePreviewDialog/XFilePreview 系 | 全部能力 | 不受影响 | 原生自绘/组合实现与第三方渲染器不变，仅主题变量名与外壳组件随本画像映射 |

## 9. 跨框架备注（本画像同框架：与基准画像的行为差异备注）

- Vue 3 心智不变：attrs 自动透传、v-model、expose、渲染函数返回 VNode 均同基准；无 slots→children 转换问题。
- 相对基准的关键行为差异汇总：① 子组件组合式 vs 数据数组 prop（生成手法差异，非能力差异）；② CSS 变量 + html.dark vs themeOverrides + darkTheme（派生色不联动是新库坑）；③ before-close 全路径 vs 仅 close 路径拦截；④ DatePicker 点选即提交 vs 草稿确认；⑤ 单参数回调 vs (value, option) 双参数；⑥ 分页外置 vs 内置；⑦ Upload 钩子为 props 而非事件。
- 沿用不变的基准设施：callEventHandlers、vnode.props 绑定判断、Pinia 主题 store、html font-size rem 缩放、Lucide 图标、xlsx 导出、canvas 水印/压缩、项目请求层。
- **待核实清单 → 已核实结论**（2026-12-12，element-plus 2.14.9 本地源码逐项核实；官网/源码原疑点与结论对照）：
  1. **ElInput 触发 change 校验的精确时机**：由 `watch(modelValue)` 回调驱动 `elFormItem.validate('change')`——值一变即校验（含输入过程每一次变更），与 ElInput 自身的 change 事件（blur/Enter 时发）解耦；受 `validate-event` prop 开关。⇒ XForm 接线：element 下 input 类字段「输入即校验」，契约 `trigger:'blur'` 兜底语义须适配层在 XForm 层实现（如暂缓校验）或显式报告行为差异。
  2. **ElInputNumber change 事件签名**：`(currentValue, oldValue)` 双参数（`emit(CHANGE_EVENT, newVal, oldVal)`，文档未列）；且 setCurrentValue 内直接 `validate('change')`。⇒ 适配层转发契约回调时按 spec 决定是否携带 oldValue。
  3. **ElTreeSelect props.disabled 重映射**：内部 propsMap 默认 `{ value: 'value'（nodeKey/valueKey 优先）, label: 'label', children: 'children', disabled: 'disabled', isLeaf: 'isLeaf' }`，用户 `props` 对象浅合并覆盖；字段取值支持字符串字段名或函数。⇒ 契约 options 的 disabled 同名，无需适配；重映射路径为 `props: { disabled: '字段名' }`。
  4. **ElTooltip 关闭过渡动画方式**：content 源码 `props.transition || 'el-fade-in-linear'`——**置空字符串为 falsy，回落默认过渡，无法关闭动画**；无动画须传一个无 CSS 定义的过渡名（生成实现已采用 `x-ui-transition-none`，浏览器实测显隐瞬时、无样式残留）。⇒ 生成实现禁用 `transition=''` 写法。
  5. **month/year/quarter/week 单选面板确认按钮渲染条件**：panel-date-pick 的 footer 渲染须 `showFooter && footerVisible && footerFilled`，而 `footerVisible` 仅覆盖 showTime 类型（datetime/datetimerange）与复数多选模式（dates/years/months/quarters）且按当前视图配对；week/month/quarter/year **单数 selectionMode 不在任何分支，footer（含确认按钮）永不渲染**，`show-confirm` 对其无效。⇒ XDatePicker 契约「确认提交/关闭丢弃」草稿机制在这些类型必须完全由适配层自绘操作区。
  6. **ElSelect options 数组 prop 边界行为**：2.14.9 源码确认 `options` Array prop 与 `el-options` 渲染路径稳定存在；2.10.5 边界版本无法离线复测，**生成实现统一走 v-for ElOption 稳态手法**（不依赖 options prop），options prop 仅在锁定 ≥2.14 的项目里经 XProps 使用。
  7. **ElCard footer 插槽**（真实生成补充核实）：2.14.9 源码确认 `#footer` 插槽存在（≥2.4.3），XCard footer 直接可用。
  8. **ElImage jsdom 限制**（真实生成补充）：jsdom 中 `new Image()` 永不触发 load → 永不渲染内部 `<img>`，涉及图片加载态的断言只能在浏览器验证；测试宜降为 props 级断言。