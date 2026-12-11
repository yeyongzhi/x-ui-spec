# XApprovalTimeLine

- 系列：pc
- 分级：P1
- 一句话定位：审批流程步骤条，按节点数据渲染当前/已完成/待处理状态，支持外部数据直渲或按业务标识自动查询。
- 参考实现：FrontCore/src/components/ui/XApprovalTimeLine（vue + naive-ui）

## 语义 Props

| 属性 | 类型 | 默认值 | 必填 | 说明（框架无关语义） |
|------|------|--------|------|---------------------|
| businessKey | string | '' | 否 | 查询审批流程的业务标识；传入 data 时不请求接口 |
| requestUrl | string | '' | 否 | 审批节点查询地址，由业务方显式配置，不预设接口路径；自动查询时必填 |
| requestMethod | 'get'\|'post' | 'get' | 否 | 请求方法：GET 将 businessKey 放入查询参数，POST 放入请求体 |
| data | array（节点数据） | undefined（走自动查询） | 否 | 外部节点数据，优先于自动查询；传入后（含空数组）不发起请求。结构见下方数据契约 |
| direction | 'horizontal'\|'vertical' | 'vertical' | 否 | 步骤条方向 |
| XProps | object | {} | 否 | 逃生舱：透传底层步骤条组件属性（size、状态样式等），见 conventions/xprops.md |

### 节点数据契约（跨库一致的结构，属于契约保证范围）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| nodeName | string | 否 | 节点名称；缺失或空串显示「—」 |
| handler | string | 否 | 审批人；缺失或空串显示「—」 |
| opinion | string | 否 | 审批意见；缺失或空串显示「—」 |
| handleTime | string | 否 | 处理时间；存在即视为已完成，缺失时不渲染时间行 |
| currentNode | boolean | 否（默认 false） | 是否当前节点 |

## Events

| 名称 | 载荷 | 说明 |
|------|------|------|
| error | 错误对象（unknown） | 自动查询失败、返回数据非数组或未配置 requestUrl 时触发；HTTP 错误的用户提示由请求层统一处理 |

> 组件显式声明 error 事件。底层步骤条组件的其他事件经 XProps 以回调形式传入，不属于契约事件。

## Slots / 内容

| 名称 | 说明 | React 对应形态 |
|------|------|----------------|
| （无契约插槽） | 节点内容按固定模板渲染，不支持自定义节点渲染 | — |

## 默认行为与交互约定

### 数据来源与加载

- data ≠ undefined 时直接使用外部数据（不请求），并做归一化：currentNode 缺省补 false、nodeName 空值补「—」；data 为空数组时展示空状态。
- 未传 data 且 businessKey 为空：不请求，展示空状态。
- 未传 data、businessKey 非空但 requestUrl 为空/全空白：不请求，触发 error（错误信息提示需配置查询地址）。
- 自动查询：按 requestMethod 携带 businessKey 请求 requestUrl；响应经请求层解包后须为节点数组，非数组按失败触发 error。
- businessKey / data / requestUrl / requestMethod 任一变化（含 data 深度变化）即重新加载；挂载即执行一次。
- 并发保护：每次加载分配递增请求序号，过期请求的结果与加载态不生效；组件卸载时使在途请求作废。
- 加载中显示加载遮罩（旋转指示），容器保持最小高度 96px。

### 节点渲染

- 节点状态：currentNode=true → 进行中；否则有 handleTime → 已完成；其余 → 等待中。
- 已完成节点的步骤图标替换为勾选图标（16px）。
- 节点标题为 nodeName（加粗标题样式）；描述区依次展示「审批人：handler」「审批意见：opinion」（小号提示色文字），handleTime 存在时追加「处理时间：handleTime」。
- 无节点且非加载中时显示内置空状态，文案「暂无审批流程」。
- 方向：direction 换算为底层步骤条的纵向开关并入合并属性；XProps 同名字段可覆盖（XProps ＞ direction 换算 ＞ 内置默认空对象）。

### 暴露方法

- refresh()：按当前 props 重新执行加载流程（外部数据模式仅重新同步数据，不发起请求）。跨框架形态（Vue expose / React ref imperative handle）由画像定义。

## 能力边界

- **XProps 内容跨库不一致**：内部属性跟随目标组件库，不属于跨库一致性保证范围；节点数据结构为跨库一致契约（显式例外，各实现负责映射）。
- **P1 能力子集**：
  - 核心能力（各实现必须保证）：外部 data 直渲、节点三态判定与勾选图标、节点标题/审批人/意见/时间模板、空状态「暂无审批流程」、direction 方向、data 优先于自动查询、refresh 方法。
  - 可降级能力（缺失必须显式报告）：自动查询模式（依赖实现的请求通道：登录令牌、响应解包、HTTP 错误统一提示）、并发过期保护（随自动查询提供）、加载遮罩。降级时组件仍可作纯展示步骤条使用，须显式报告。
- 接口地址与返回结构由业务方后端约定，组件不预设路径；查询失败的 HTTP 提示由请求层负责，组件只发 error 事件。
- 节点自定义渲染、节点点击交互不在契约内，经 XProps 按目标库能力使用。

## 验收用例

| # | 场景 | 期望 |
|---|------|------|
| 1 | 传 data（含已完成/当前/等待节点） | 已完成节点显示勾选图标与时间行，当前节点为进行中态，等待节点无时间行 |
| 2 | data 节点缺 nodeName/handler/opinion | 对应位置显示「—」 |
| 3 | data=[]（空数组） | 不请求，显示「暂无审批流程」空状态 |
| 4 | 同时传 data 与 businessKey | 使用 data，不发起请求 |
| 5 | 未传 data 且 businessKey 为空 | 不请求，显示空状态 |
| 6 | businessKey 非空、requestUrl 未配置 | 不请求，触发 error（提示配置查询地址） |
| 7 | 配置 requestUrl + businessKey，接口返回节点数组 | 加载后渲染节点；加载中显示遮罩 |
| 8 | requestMethod="post" | businessKey 置于请求体（get 时置于查询参数） |
| 9 | 接口返回非数组 / 请求失败 | 触发 error 事件，载荷为错误对象 |
| 10 | 快速切换 businessKey，前一次请求晚返回 | 过期结果不覆盖当前数据 |
| 11 | 调用 refresh() | 按当前配置重新加载；data 模式仅重新同步不请求 |
| 12 | direction="horizontal" | 步骤条横向排列 |
| 13 | XProps 传底层纵向开关字段 | 覆盖 direction 换算结果（XProps 优先） |
| 14 | data 深度变化（修改节点字段） | 自动重新同步渲染 |

## 备注

- api.md 与源码基本一致。补充源码细节：requestUrl 校验含 trim（全空白视为未配置）；外部 data 归一化补 currentNode=false 与 nodeName「—」。
- 「接口返回 { code: 200/0, data: 节点数组 }」的解包约定属基准项目请求层行为，契约只约束「解包后须为节点数组，否则 error」。
- 加载中容器最小高度 96px 仅在 loading 期间生效，避免空态闪烁；属可观察行为，已入契约。