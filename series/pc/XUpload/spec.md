# XUpload

- 系列：pc
- 分级：P1
- 一句话定位：附件上传组件，统一文件列表绑定、格式/大小校验、统一上传流程与图片水印/压缩。
- 参考实现：FrontCore src/components/ui/XUpload（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| modelValue | array（文件项） | undefined（非受控） | 否 | 双向绑定值（`model: true`），文件列表；[] 是受控清空；文件项结构见下方数据契约 |
| autoUpload | boolean | true | 否 | 是否启用统一上传流程（POST /upload）；false 时可仅选择文件或使用外部自定义请求/上传地址 |
| maxSizeMB | number | 20 | 否 | 单文件大小上限（MB）；0 表示不限制 |
| uploadOptions | object | {} | 否 | 统一上传配置：fieldName（默认 'file'）、data（附加表单数据）、config（请求配置，含进度回调与外部中止信号）、resolveUrl（自定义响应地址解析） |
| waterMark | object | undefined | 否 | 图片水印配置（title/fields/config，均支持静态值或接收 {model, file} 的同步/异步函数）；仅统一上传流程处理图片 |
| waterMarkContext | object | {} | 否 | 动态水印函数接收的 model 数据（XForm 传入当前表单模型） |
| compress | boolean | true | 否 | 统一上传中，图片达到 1MB 时压缩到 1MB 以下；先水印后压缩 |
| XProps | object | {} | 否 | 逃生舱：透传底层上传组件属性（multiple、accept、max、listType、disabled、defaultUpload 及原生回调等），见 conventions/xprops.md |

### 文件项数据契约（结构属于契约）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 文件唯一标识（回显时自行指定） |
| name | string | 是 | 文件名（含扩展名） |
| status | enum | 是 | pending（待上传）/ uploading（上传中）/ finished（完成）/ error（失败）/ removed（已移除） |
| url | string | 否 | 文件地址；上传成功后写入；回显已完成文件时提供 |
| file | File | 否 | 原始文件对象（选择文件后由组件填充） |

> 其余文件项字段（百分比、批次等）跟随目标库。不要把普通 URL 数组作为绑定值。

### 水印字段数据契约（waterMark.fields 数组元素）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| label | string | 否 | 字段名；EXIF 类型字段缺省时用中文默认标签（时间/地点/海拔） |
| value | string \| number \| boolean \| null | 否 | 字段值 |
| type | 'time'\|'position'\|'coordinates'\|'height' | 否 | 从图片 EXIF 自动解析的采集字段；解析成功优先使用解析值，缺失显示 `-`；位置优先图片文字标签、回退经纬度，不做逆地理编码 |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| update:modelValue | array（文件列表） | 文件列表或状态更新时触发 |
| success | { file, response, url } | 统一上传成功；file 为完成态文件项（含 url），response 为原始响应 |
| error | { file, error } | 统一上传失败/取消；file 为失败态文件项，error 为错误对象；可用原生重试按钮重试 |
| validation-error | { file, error } | 大小/类型校验失败或前置校验回调异常；不发上传请求 |

> 底层原生回调（完成/失败/变更/移除/预览等）保留在 XProps 中，不重复触发；移除回调返回 false 可阻止移除。列表更新回调（两种命名形式）被拦截转发后仍被调用，支持函数数组。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| default | 自定义上传触发区；不传用内置按钮「点击上传」（Upload 图标，跟随整组禁用）；作用域保留底层参数 | children / renderTrigger |
| （动态透传） | 其余使用者传入的插槽按底层同名插槽原样透传，作用域保留；插槽名集合跟随目标库 | render prop（由画像定名） |

## 命令式方法（expose）

| 方法 | 说明 |
|------|------|
| submit(options?) | 手动提交待上传文件（配合暂停自动提交使用） |
| clear() | 清空文件列表：同时更新绑定值为 [] 并取消进行中的上传 |
| openOpenFileDialog() | 打开文件选择对话框 |

## 默认行为与交互约定

### 列表与属性合并

- 组件占满父容器宽度（100%）；内置默认显示文件列表（showFileList: true）、触发区占满宽度，可被 XProps 覆盖。
- **列表优先级（通用优先级的显式例外）**：`modelValue` ＞ `XProps.fileList` ＞ 内部列表（初始取 XProps.defaultFileList）；不传绑定值也可独立选择与上传；外部列表深度变化时同步内部并中止已不在列表中的上传。
- 列表更新由组件接管：先发出 update:modelValue，再调用 XProps 中的列表更新回调（两种命名、支持函数数组）。
- **统一请求优先级（显式例外）**：autoUpload=true 时内部统一上传处理器优先于 XProps.customRequest；需要业务自定义请求时传 autoUpload=false。
- 自动提交开关：autoUpload=true 或提供了自定义请求/上传地址时默认自动提交；XProps.defaultUpload=false 可暂停自动提交，随后经 submit() 手动提交。
- autoUpload=false 且无自定义请求/上传地址时仅选择文件不发请求；此模式不执行水印和压缩。

### 校验

- 前置校验顺序：文件存在 → 大小（maxSizeMB>0 时超过上限拒绝，提示「单个文件大小不能超过 {N}MB」）→ 格式（accept 匹配）→ 外部前置回调（XProps.onBeforeUpload，通用校验通过后才执行，返回 false 可阻止添加）。
- accept 匹配支持逗号分隔的扩展名（.pdf）、精确 MIME（application/pdf）、类型通配（image/* 按 MIME 前缀或图片扩展名判断）与 */*；无 accept 不限制。前端校验仅用于交互，服务端仍应验证。
- 校验失败：全局错误提示 + 发出 validation-error，不发上传请求。

### 统一上传流程（autoUpload=true）

- 流程：校验 →（图片且配置 waterMark）生成水印图片 →（compress 且图片 ≥1MB）压缩到 1MB 以下 → multipart POST /upload（走项目统一请求：令牌、响应解包、错误处理）。
- 文件字段名默认 file（uploadOptions.fieldName 覆盖）；uploadOptions.data 逐项附加为表单数据；config 透传请求配置。
- 上传进度换算为百分比更新文件项进度，并调用 config 中的进度回调。
- 地址解析：uploadOptions.resolveUrl 优先，否则默认解析（URL 字符串 / {url|fileUrl|path} / 嵌套 data / 数组首项）；解析不到地址视为失败（提示「上传接口未返回文件地址」）。
- 成功：文件项写入 url、置完成态，发出 success；失败/取消：置失败态、全局错误提示、发出 error。
- 水印处理失败终止本次上传（走失败路径）；水印与压缩完成后均不自动下载图片。
- 取消与竞态：删除/清空/外部列表移除文件/组件卸载时中止对应请求并忽略过期结果；同一文件重复上传先中止旧请求；config.signal 外部中止信号同样生效（取消提示「上传已取消」）。自定义请求的取消由调用方管理。

### 图片处理

- 图片判定：MIME 以 image/ 开头，或扩展名为 avif/bmp/gif/jpg/jpeg/jfif/png/svg/webp。
- 压缩：保持 JPG/PNG/WebP 原格式，逐步降低质量与尺寸直至 <1MB；无法达标时报错（提示更换图片）。
- 水印：canvas 绘制标题与字段区；业务字段与公共采集字段（班组/人员/时间/地点）背景区分，可经 config 自定义；title/fields/config 支持静态或动态函数（上下文 {model, file}）。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（文件项结构与水印字段结构为显式例外，属于契约）。
- **P1 能力子集**：
  - 核心能力（各实现必须保证）：文件列表绑定与更新事件、大小/accept 校验与 validation-error、默认触发按钮与 default 插槽、autoUpload 开关语义、submit/clear/openOpenFileDialog、删除/清空联动取消。
  - 可降级能力（缺失必须显式报告）：统一上传流程（依赖项目 POST /upload 接口与请求封装，其他项目需替换端点）、图片水印（依赖 canvas 与 EXIF 解析库）、图片压缩（依赖 canvas）、上传进度与中止（依赖请求库能力）、失败重试按钮（依赖底层列表 UI）、动态插槽透传。
- 非 DOM 环境（SSR 首屏、小程序）无法执行 canvas 水印/压缩与文件选择，须显式降级报告。
- 未提供只读展示模式；展示已有附件可配置禁用或使用专门的文件预览组件。
- 拖拽上传、文件夹上传、分片/断点续传不在契约内，经 XProps 按目标库能力使用。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 默认渲染 | 显示「点击上传」按钮（Upload 图标）与文件列表区，占满容器宽度 |
| 2 | default 插槽传入自定义触发区 | 内置按钮不渲染，以插槽为准 |
| 3 | 选择超过 20MB 的文件 | 错误提示「单个文件大小不能超过 20MB」，发出 validation-error，不发请求 |
| 4 | maxSizeMB=0 + 大文件 | 大小不限制，正常进入上传 |
| 5 | accept='.pdf' 时选择 .txt | 提示「文件格式不符合上传要求」，发出 validation-error |
| 6 | accept='image/*' 时选择 png（MIME 缺失但扩展名匹配） | 通过校验 |
| 7 | XProps.onBeforeUpload 返回 false | 文件不进入上传（通用校验先执行，外部回调后执行） |
| 8 | autoUpload=true 选择文件 | 自动 POST /upload（multipart，字段名 file）；成功后文件项 url 写入、发出 success（含 response/url） |
| 9 | uploadOptions.fieldName='attachment' + data | 请求文件字段名为 attachment，附加数据逐项提交 |
| 10 | 响应无地址且未配 resolveUrl | 发出 error，提示「上传接口未返回文件地址」；配置 resolveUrl 后按其解析 |
| 11 | autoUpload=false（无自定义请求） | 仅选择文件不发请求，不执行水印/压缩；update:modelValue 正常发出 |
| 12 | autoUpload=false + XProps.customRequest | 使用外部请求处理器（内部统一流程不生效） |
| 13 | XProps.defaultUpload=false + submit() | 选择后不自动提交；调用 submit() 后开始上传 |
| 14 | 上传中删除该文件 / 调用 clear() | 请求中止、过期结果被忽略；clear 后绑定值为 [] |
| 15 | 图片 ≥1MB + compress=true | 上传前压缩到 1MB 以下（保持原格式）；compress=false 不压缩 |
| 16 | 配置 waterMark 上传图片 | 上传的是加水印后的新图片；处理失败发出 error 不上传；不自动下载 |
| 17 | 水印 fields 含 {type:'time'} 且图片无 EXIF 时间 | 水印该行显示 '-'；动态函数收到 {model: waterMarkContext, file} |
| 18 | 外部 modelValue 移除某上传中文件 | 内部列表同步且该文件请求中止 |
| 19 | 同时传 modelValue 与 XProps.fileList | 列表以 modelValue 为准；[] 表示受控清空 |
| 20 | XProps 传列表更新回调（函数数组） | update:modelValue 先发出，每个原回调仍被调用 |

## 备注

- api.md 与源码一致。
- 「统一上传流程」绑定项目端点 POST /upload 与项目请求封装（令牌/解包/错误提示），跨项目生成时属可替换依赖，画像须声明端点与请求封装的适配方式。
- api.md 称压缩「保持 JPG、PNG 或 WebP 原格式」；压缩工具对 gif/svg 等其它图片格式的输出格式由工具实现决定，契约约束「常见格式保持原格式、目标 <1MB」行为。
- 全局错误提示（message）依赖项目消息插件，React 等实现按画像映射到对应通知机制。