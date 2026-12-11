# XFilePreview

- 系列：pc
- 分级：P1
- 一句话定位：文件条目列表，统一类型图标/文件名展示、按扩展名分流预览与带登录态下载。
- 参考实现：FrontCore src/components/ui/XFilePreview（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| file | object \| null | null | 否 | 单个文件对象（兼容旧调用）；data 非空时忽略；结构见 defaults.fileShape |
| data | array（文件对象） | [] | 否 | 文件列表，非空时优先于 file |
| columns | number | 1 | 否 | 每行列数（等宽网格）；小数向下取整，小于 1 或无效值按 1 处理 |
| showView | boolean | true | 否 | 是否展示查看按钮 |
| showDownload | boolean | true | 否 | 是否展示下载按钮 |
| disabled | boolean | false | 否 | 禁用查看与下载操作 |
| XProps | object | {} | 否 | 逃生舱：透传根容器的原生 HTML 属性（class、style 等），见 conventions/xprops.md |

### 文件对象数据契约（结构属于契约）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 展示名称，同时用于扩展名识别与下载保存文件名 |
| url | string | 是 | 文件访问地址 |
| skipAuth | boolean | 否 | true 时预览与下载请求不携带登录令牌（公开文件）；默认携带项目登录态 |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| view | 文件对象 | 点击查看按钮时触发；先于内置预览分流动作，不支持的类型也会触发 |
| download-success | 文件对象 | 对应文件下载成功并触发保存后触发 |
| download-error | { file: 文件对象, error: 未知错误 } | 下载请求或保存失败时触发 |

> 事件名基准实现为 kebab-case（download-success / download-error）；其余 DOM 原生事件经根容器 attrs 透传（组件关闭了 attrs 自动继承，XProps 合并绑定到根容器）。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无契约插槽） | 条目结构固定：左侧类型图标 + 文件名（溢出省略），右侧查看/下载图标按钮 | — |

## 默认行为与交互约定

- 数据优先级：data 非空 ＞ file（单文件包装为列表）；两者均空时不渲染任何条目。
- 网格布局：columns 归一化为 max(1, floor(columns || 1))，等宽列，列间距固定；窄容器不自动减列，响应式列数由调用方传入。
- 扩展名识别：取文件名去掉查询参数与 hash 后最后一段的小写扩展名；六类可预览类型及扩展名子集见 defaults.extensions。
- 类型图标按识别结果映射（图片/PDF/Word/Excel/视频/文本各有图标）；无法识别时回退为「未知文件」图标。
- 查看按钮：disabled=true 或类型不可预览时置灰；置灰原因经 Tooltip 区分（「查看」/「暂不支持预览该类型」）。
- 点击查看：先触发 view 事件，再按类型分流——图片打开内置图片预览弹窗（XImagePreviewDialog，传 url 与文件名作标题）；pdf/docx/excel/text/video 打开内置文件预览弹窗（XFilePreviewDialog，传文件对象）；不可识别类型提示「暂不支持预览该文件类型」且不开弹窗。
- 下载按钮：disabled 或该条目下载中时不可再次触发；每个条目维护独立下载加载态（按 序号+name+url 标识）。
- 下载流程：经项目请求层拉取完整 Blob 后以 name 保存（携带登录态，skipAuth=true 时跳过令牌），不打开新标签页；成功提示「文件下载成功」并触发 download-success，失败提示「文件下载失败，请稍后重试」并触发 download-error。
- 内置两个预览弹窗常驻渲染、由组件内部显隐状态控制，调用方无需管理。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围（本组件 XProps 目标为根容器原生属性，换库影响较小，但仍不作一致性承诺）。
- **P1 核心能力（各实现必须保证）**：文件条目渲染（图标/文件名/操作按钮）、data/file 优先级、columns 网格、扩展名识别与不可预览置灰、view/download-success/download-error 事件、下载中独立加载态。
- **P1 可降级能力（缺失必须显式报告）**：内置预览弹窗分流（依赖 XImagePreviewDialog / XFilePreviewDialog 契约）、带登录态 Blob 下载（依赖项目请求层与浏览器保存能力）、全局 message 提示（依赖项目消息插件）。降级时查看/下载行为须交给调用方事件处理并显式说明。
- 支持预览的格式为固定子集（见 defaults.extensions）：旧版 .doc 不支持；视频能否播放取决于浏览器与编码；子集外的类型可展示、可下载但不可内置预览。
- 文件地址须可经项目请求层访问；大文件下载无进度反馈（需完整 Blob 后才保存），专用下载策略由后端/调用方负责。
- 文件名适合作本地保存名由调用方保证，组件不做清洗。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | data 传 3 个文件默认渲染 | 3 个条目单列排列，左侧类型图标+文件名，右侧查看/下载按钮 |
| 2 | data 非空且 file 也传入 | 只展示 data；两者均空时无条目 |
| 3 | 仅传 file | 展示单个条目（兼容旧调用） |
| 4 | columns=2 | 两列等宽网格 |
| 5 | columns=0.5 / columns=0 | 均按 1 列处理 |
| 6 | 文件名「a.PNG?x=1#f」 | 识别为图片类型（忽略大小写、查询参数与 hash） |
| 7 | 文件名「archive.zip」 | 未知文件图标；查看按钮置灰，Tooltip 提示「暂不支持预览该类型」；下载可用 |
| 8 | 点击可预览文件的查看按钮 | 先触发 view(file)，图片打开图片预览弹窗、pdf 等打开文件预览弹窗 |
| 9 | showView=false / showDownload=false | 对应按钮不渲染 |
| 10 | disabled=true | 查看与下载按钮均禁用，点击不触发任何事件 |
| 11 | 点击下载成功 | 以 name 保存文件、提示成功、触发 download-success(file)，按钮加载态结束 |
| 12 | 下载失败 | 提示失败、触发 download-error({ file, error })，加载态结束 |
| 13 | 同一条目下载中再次点击 | 不重复发起；其他条目下载不受影响（独立加载态） |
| 14 | 文件对象 skipAuth=true | 预览与下载请求不携带登录令牌 |
| 15 | XProps 传 class/style | 合并到根容器（XProps 优先于内置默认） |

## 备注

- 依赖组件：XImagePreviewDialog（图片预览）、XFilePreviewDialog（其余类型预览）、XButton、XIcon、XText、XTooltip；下载依赖共享工具 downloadFileByUrl 与项目请求层、消息插件。契约只描述本组件行为，弹窗行为见各自契约。
- 参考实现 api.md 的 XFilePreviewFile 类型示例只列 name/url，正文末尾补充了 skipAuth 可选字段；源码接口含 skipAuth，契约将其纳入文件对象数据契约。
- 本组件的扩展名解析比 XFilePreviewDialog 更严格（取路径最后一段、排除首点/尾点文件如 `.gitignore`、`a.`）；两处支持子集也不一致（本组件 text 类含 md/json/xml/log/yaml/yml，XFilePreviewDialog 的 text 仅 txt），分流到弹窗后以弹窗自身识别为准，可能出现本组件判定可预览而弹窗提示不支持的情况（如 md 文件）。此为参考实现现状，生成实现保持一致或由主会话决策统一。
- components/ 目录下保留六个独立预览子组件（ImagePreview 等），未对外导出、不参与本组件运行，不属于契约。