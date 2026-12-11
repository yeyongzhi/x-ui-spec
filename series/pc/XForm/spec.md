# XForm

- 系列：pc
- 分级：P1
- 一句话定位：配置驱动的动态表单，统一字段渲染、栅格布局、校验兜底与重置。
- 参考实现：FrontCore src/components/ui/XForm（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | object（表单数据） | {} | 否 | 双向绑定值（`model: true`），key 与 field.key 对应的数据对象 |
| fields | array（字段配置） | [] | 否 | 字段配置数组，结构见下方数据契约 |
| column | number | undefined（默认每字段占 6/24 栅格） | 否 | 每行列数快捷配置：默认 span = floor(24/column)，最小 1；field.span 可单独覆盖 |
| rules | object（校验规则） | undefined | 否 | 校验规则，key 与 field.key 对应；组件自动补充默认 trigger 与数字类型 |
| gap | boolean | true | 否 | 是否启用栅格行间距；false 时行间距为 0（列间距保留） |
| labelPlacement | 'left'\|'top' | undefined（内置默认 'top'） | 否 | 标签位置；XProps.labelPlacement 优先 |
| XProps | object | {} | 否 | 逃生舱：透传底层表单属性（尺寸、禁用、校验反馈等），见 conventions/xprops.md |

### fields 数据契约（结构属于契约）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| key | string | 是 | 字段唯一标识，对应 modelValue 属性名与校验路径；也是自定义插槽名 |
| label | string | 是 | 字段标签文本；title 类型时作为分组标题内容 |
| type | enum（字段类型） | 否（默认 input） | input / number / select / treeSelect / cascader / selectCoordinates / datepicker / radio / checkbox / switch / upload / slot / title |
| span | number | 否 | 占用栅格列数（共 24 列）；checkbox 与 title 默认 24，其余默认 6（或 column 推算值） |
| tooltip | string | 否 | 标签旁信息图标悬停提示文案 |
| fieldProps | object | 否 | 字段级属性，透传给该字段对应的输入/选择/日期等组件（基准实现字段名带库前缀，契约统一为字段级逃生舱；radio/checkbox/select 的选项经其 options 字段传入） |
| quickPresets | array（预设 key） | 否 | datepicker 字段专用：快捷预设 key 列表，空数组隐藏全部（同 XDatePicker） |
| upload | object | 否 | upload 字段专用：自动上传配置（autoUpload 默认 false、fieldName、data、resolveUrl、config，同 XUpload 上传配置） |
| waterMark | object | 否 | upload 字段专用：上传前图片水印配置（title/fields/config，同 XUpload 水印配置） |

> 字段级透传对象在基准实现中的字段名带库前缀，契约层面统一称字段级逃生舱（生成实现按画像定名，建议 fieldProps）；其内部字段跟随目标库，options 结构例外见各选择组件契约。

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | object（完整表单数据副本） | 任一字段更新时发出完整数据对象；reset() 恢复初始值时也发出 |

> 底层表单的其他事件经 attrs 自动透传或 XProps 回调传入，不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| {field.key} | type=slot 或 type=upload 时的同名自定义内容；作用域提供 field/value/update；slot 类型自动隐藏该项标签 | render prop，如 renderField({ field, value, update }) |
| {field.key}Option | checkbox 字段选项内容自定义，作用域提供 option；默认渲染选项 label | renderCheckboxOption({ option }) |

## 命令式方法（expose）

| 方法 | 说明 |
|------|------|
| validate() | 触发全部字段校验，返回 Promise |
| restoreValidation() | 清除校验状态，不清除数据 |
| reset() | 恢复 modelValue 到首次挂载时的初始值快照 + 清除校验状态，并发出 update:modelValue |

## 默认行为与交互约定

### 模型与布局

- 内部维护本地响应式模型：字段更新先写本地再发出 update:modelValue（保证校验读到最新值）；外部 modelValue 深度变化时同步到本地，并删除新对象中不存在的旧字段（支持复用同一对象回填不同记录）。
- 24 列栅格布局；默认每字段占 6 列（一行 4 个），checkbox/title 默认整行；column 推算 span = max(1, floor(24/max(1, column)))；field.span 显式值优先。
- 标签默认在字段上方（labelPlacement='top'）；优先级 XProps.labelPlacement ＞ labelPlacement prop ＞ 内置默认。
- gap=true 时栅格间距 1rem；false 时行间距 0、列间距 1rem。

### 字段渲染

- input（默认）：文本输入框（XInput 行为）；未显式传占位符时默认「请输入{label}」。
- number：数字输入框；未显式传占位符时默认隐藏步进按钮、可清空、占位符「请选择{label}」（源码如此）；显式传入占位符时不再注入上述默认。
- select / treeSelect / cascader：对应选择组件；未显式传占位符时默认「请选择{label}」；选项经字段级逃生舱 options 传入。
- datepicker：日期选择组件（XDatePicker 行为），quickPresets 透传；不注入默认占位符。
- radio：单选组，选项经字段级逃生舱 options（{label,value}[]）传入，其余字段级属性透传组。
- switch：开关。
- checkbox：整行、选项两列网格；顶部显示「当前已选择 N 个」与全选框；全选只统计未禁用选项，部分选中呈半选态，无可用选项时全选禁用；取消全选保留不在选项列表中的已选值；选项文本超长省略并悬停提示完整内容；支持 {key}Option 插槽自定义选项。
- upload：上传组件（XUpload 行为）；autoUpload 取 field.upload.autoUpload，默认 false（仅选择文件）；waterMark 与当前表单数据作为水印上下文传入；{key} 插槽可覆盖上传触发区。
- slot：渲染 {key} 同名插槽（作用域 field/value/update），隐藏该项标签，内容自行组织。
- title：整行分组标题（带前缀装饰的大号标题），不生成表单项、不参与数据与校验。
- selectCoordinates：坐标输入框 + 「地图选点」按钮；值为「经度,纬度」字符串；未显式传占位符时默认「请输入经度,纬度」；地图弹窗内点击移动选点标记，确认后坐标保留 6 位小数回填；手动输入的合法坐标（经度 −180~180、纬度 −90~90）作为下次打开地图的初始中心，否则用默认中心；自动追加格式校验规则（仅「数字,数字」，支持负数与小数，空值放行）。
- tooltip 配置后标签旁渲染信息图标悬停提示；未配置 tooltip 但配置 waterMark 时，提示展示水印说明（能解析出水印字段列表时为「图片将添加以下水印信息：…」，否则为「上传图片时将自动添加水印」）；tooltip 优先于水印说明。

### 校验规则兜底

- number 字段的规则自动补充值类型为数字；规则未显式指定触发时机时按字段类型补默认：input→输入时；selectCoordinates→输入+变更；number/select/treeSelect/cascader/datepicker/radio/checkbox/switch/upload→变更时；slot/title 无默认。
- 显式设置的规则属性优先于自动补充；规则数组形式只处理第一条的触发时机兜底。
- selectCoordinates 字段在已有规则后追加坐标格式校验（提示「请输入正确的坐标格式，例如：120.2,30.3」）。
- 无任何规则时不向底层传规则对象。

### 重置

- 初始值快照在组件创建时对 modelValue 深拷贝（仅支持 JSON 可序列化值）；reset() 用快照替换本地模型、发出 update:modelValue 并清除校验状态；后续外部回填不改变快照。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（fields 结构与规则兜底行为为显式例外，属于契约）。
- **P1 能力子集**：
  - 核心能力（各实现必须保证）：fields 配置渲染（input/number/select/treeSelect/cascader/datepicker/radio/checkbox/switch/slot/title）、v-model 完整数据更新、24 栅格与 column/span、默认占位符、规则 trigger/类型兜底、validate/restoreValidation/reset、tooltip 提示。
  - 可降级能力（缺失必须显式报告）：upload 字段的自动上传/水印/压缩链路（依赖项目统一上传接口与图片处理工具）、selectCoordinates 地图选点（依赖地图 SDK；可降级为仅手动输入+格式校验）、checkbox 全选统计条、{key}Option 选项插槽、深层字段自定义渲染。
- 校验规则的具体表达格式（规则对象结构）跟随目标校验库，契约只保证兜底行为与 key 对应关系。
- 组件不发起业务请求（上传字段的统一上传除外，见 XUpload 契约）。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传入 fields（input/select/number）+ v-model | 按类型渲染控件，标签在上方，默认一行 4 个（span 6） |
| 2 | 编辑任一字段 | 触发 update:modelValue，载荷为含最新值的完整数据对象 |
| 3 | input/select 字段未传占位符 | 分别显示「请输入{label}」「请选择{label}」；显式传入时以外部为准 |
| 4 | column=3 | 各字段默认 span=8；field.span 显式值仍优先 |
| 5 | column=5 | span=floor(24/5)=4（向下取整，最小 1） |
| 6 | checkbox 字段默认渲染 | 占整行、选项两列；顶部显示已选数量与全选框 |
| 7 | checkbox 勾选部分可用选项后点全选/取消全选 | 全选选中全部未禁用选项（半选态正确）；取消全选保留不在选项列表中的已选值 |
| 8 | title 字段 | 整行分组标题，不生成表单项、不进入数据与校验 |
| 9 | slot 字段 + 同名插槽 | 渲染插槽内容（作用域 field/value/update），该项标签隐藏；调用 update 更新数据 |
| 10 | number 字段 rules 只写 required | 校验按数字类型进行（自动补 type），触发时机为变更时 |
| 11 | input 字段规则未写触发时机 | 输入时即触发校验（默认 trigger） |
| 12 | selectCoordinates 输入 "abc" 后校验 | 校验失败，提示坐标格式错误；输入 "120.2,30.3" 通过 |
| 13 | selectCoordinates 地图选点确认 | 值回填为 6 位小数「经度,纬度」；再次打开地图以已选坐标为中心 |
| 14 | upload 字段默认（不配 autoUpload） | 仅选择文件不发请求；autoUpload=true 时走统一上传（含水印/压缩，若配置） |
| 15 | 配置 tooltip / 仅配置 waterMark | 标签旁信息图标悬停分别显示 tooltip 文案 / 水印说明；两者都配时 tooltip 优先 |
| 16 | 调用 reset() | 数据恢复首次挂载快照、发出 update:modelValue、校验状态清除 |
| 17 | 外部用同一对象回填不同记录（删除部分 key） | 本地模型同步且删除不存在的旧字段 |
| 18 | labelPlacement="left" 且 XProps.labelPlacement="top" | 生效 top（XProps 优先） |
| 19 | gap=false | 行间无垂直间距，列间距保留 |
| 20 | 调用 validate() / restoreValidation() | 全字段校验返回 Promise / 校验提示清除且数据不变 |

## 备注

- api.md 称 number 字段默认占位符为「请输入{label}」，源码为「请选择{label}」（且仅在未显式传占位符时连同隐藏步进按钮、可清空一起注入）；契约以源码为准。
- api.md 的默认 trigger 表遗漏 treeSelect/cascader/switch/selectCoordinates；源码均有默认（前三者变更时，坐标为输入+变更）；契约按源码收录。
- api.md 称 title「带底部分隔线」，源码为带前缀装饰的大号标题组件 + 底部外边距，无分隔线元素；契约按源码描述。
- api.md 称 upload 字段「单文件统一限制 20MB、accept 含 image/* 时额外图片校验、onBeforeUpload 在通用校验后执行」：源码将字段级属性原样传给 XUpload，由 XUpload 的默认 maxSizeMB=20 与 accept/onBeforeUpload 逻辑实现，行为成立但实现位置在 XUpload；契约在 XUpload 侧约束。
- 字段级透传对象在源码中使用库前缀命名，契约正文以「字段级逃生舱」描述，生成实现的字段名由画像决定（建议 fieldProps），属待决策项。
- 初始值快照的深拷贝不处理 Date/Map/Set 等特殊类型，表单数据以 JSON 可序列化值为主。