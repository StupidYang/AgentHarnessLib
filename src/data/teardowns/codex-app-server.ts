import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-app-server',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261200,
  title: 'openai/codex App Server：一套后台引擎，怎么同时稳稳伺候 CLI、IDE 和桌面端？',
  subtitle: '看双向 JSON-RPC 如何做到“跨会话并发、同会话排队、审批反向弹窗、打字不被刷屏卡死”',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '把 Agent 做成多端产品（命令行 + VS Code + 桌面端 + 远程控制）时，最怕一个慢请求拖死所有界面、流式吐字把交互终端卡死、或者多端审批弹窗串线。Codex App Server 用“按会话分队列 + 反向审批回调 + 双通道防堵塞”一次解决。',
  keyFindings: [
    '**按对象分队列，不用全局大锁**：不同会话完全并行，互不耽误；但针对同一个会话的操作（比如同时发“开始对话”和“分叉会话”）自动排进同一条小队列，保证状态绝不写乱（`ClientRequestSerializationScope`）。',
    '**服务端反向弹审批 + 终端独立快车道**：AI 跑高危命令时，服务端主动给客户端发审批请求并挂起等回复；同时专门给交互式终端（PTY）留了独立回包通道，防止大模型疯狂流式输出文字时把你在终端里敲的按键堵死。',
    '**多端版本不齐也能和平共处**：握手阶段每个客户端可以按需退订自己不认识的通知；新功能在字段级别做实验开关门控，Rust 协议代码一份定义自动导出 TypeScript 类型。',
  ],
  storyGuide: {
    scenario:
      '今天的 **Codex** 不只是个命令行工具，它还要同时驱动 VS Code 插件、桌面 App、网页端甚至远程手机控制——但大家背后共用的是**同一套 Rust 后台引擎（App Server）**。',
    problem:
      '多个前端同时连着一个后台引擎时，很快会遇到三件烦心事：同时开几个对话时互相卡死；AI 疯狂流式吐字时把你在终端里敲的按键堵死；AI 跑高危命令需要弹窗审批，服务端怎么主动反向问前端？',
    options: [
      {
        name: '方案 A：每个前端各自内嵌一套 Agent 逻辑',
        how: 'CLI、VS Code、桌面端各自写一套调用和状态管理代码。',
        pros: '互不干扰，不用设计通信协议。',
        cons: '同一份逻辑维护三四遍，功能永远不同步，状态也没法跨端共享。',
      },
      {
        name: '方案 B：普通 REST HTTP + 全局大锁',
        how: '前端发普通 HTTP 请求，后台加一把全局锁逐个处理。',
        pros: '接口直观，容易调试。',
        cons: '一个慢会话拖死所有窗口；服务端很难优雅地反向弹窗等前端审批。',
      },
      {
        name: '方案 C：双向 JSON-RPC + 按会话分队列 + 终端独立快车道',
        how: '全双工 JSON-RPC 通信，按会话对象隔离队列，审批走反向请求，交互终端走独立通道。',
        pros: '跨会话全并发、同会话不写花、审批原路返回、流式刷屏绝不卡死终端打字。',
        cons: '需要维护协议版本演进、连接排空和前后端类型同步。',
        chosen: true,
      },
    ],
    whyThis:
      '多端 Agent 产品的核心是**一次实现、处处一致**，同时又要保住类似本地 IDE 的跟手交互感。双向 JSON-RPC 加上细粒度队列和独立通道，正好切中所有痛点。',
    solutionSteps: [
      '**按对象分队列（`ClientRequestSerializationScope`）**：不同会话完全并行，同一会话的修改操作自动排成小队，绝不把状态写花。',
      '**服务端反向弹审批**：执行高危动作时，服务端主动发 RPC 给客户端弹窗并挂起，收到批准/拒绝再继续。',
      '**给交互式终端留独立快车道**：PTY 按键回包绕开普通事件流，大模型再怎么刷屏也不会把你的键盘输入堵死。',
      '**协议兼容与类型自动生成**：握手时允许旧客户端按需退订新事件，Rust 协议定义一键导出 TypeScript 类型。',
    ],
  },
  sourceFiles: [
    {
      path: 'codex-rs/app-server/src/message_processor.rs',
      symbol: 'MessageProcessor / deserialize_client_request / reject_removed_permission_profile',
      role: '核心 RPC 分派器：组装 20+ 领域 RequestProcessor、废弃字段拦截、30 秒连接排空超时与请求串行化调度',
    },
    {
      path: 'codex-rs/app-server/src/outgoing_message.rs',
      symbol: 'OutgoingMessageSender / RequestContext / OutgoingEnvelope',
      role: '出站消息与反向审批中枢：维护挂起回调表、审批连接集合、重放连接、W3C Trace 传播与进程回复独立通道',
    },
    {
      path: 'codex-rs/app-server/src/transport.rs',
      symbol: 'ConnectionState / OutboundConnectionState / should_skip_notification_for_connection',
      role: '多传输抽象层（stdio / WebSocket / Control Socket / Remote Control）与按连接过滤实验性/已退订通知',
    },
    {
      path: 'codex-rs/app-server-protocol/src/protocol/common.rs',
      symbol: 'AuthMode / ClientRequestSerializationScope / experimental_reason_expr!',
      role: '强类型协议定义（同时导出 JSON Schema 与 TypeScript 类型）、8 种认证模式与细粒度请求串行化作用域',
    },
    {
      path: 'codex-rs/app-server/src/turn_admission.rs',
      symbol: 'TurnAdmission',
      role: 'Turn 准入控制，协调并发 Turn 启动与扩展钩子准入校验',
    },
    {
      id: 'turn-input-kind',
      commitSha: '16dc7ef1e1e334790a685683969d64c4190d66e7',
      path: 'codex-rs/core/src/session/turn_input.rs',
      symbol: 'TurnInputMode',
      lines: [357, 396],
      role: '演进（T-04-E5）：在 `StartIfIdle` / `ContinueIfIdle` 中按 `UserInput`、`ResponseItem` 与 `InterAgentCommunication` 区分自动/用户输入及允许的续跑载荷。',
    },
    {
      id: 'test-automation-output',
      commitSha: '16dc7ef1e1e334790a685683969d64c4190d66e7',
      path: 'codex-rs/app-server/tests/suite/v2/turn_start.rs',
      symbol: 'FunctionCallOutputKind::Automation',
      lines: [863, 888],
      role: '验证定时自动化触发的回合以 `FunctionCallOutputKind::Automation` 落盘，与普通工具输出区分。',
    },
    {
      id: 'test-tooloutput-kind-reject',
      commitSha: '16dc7ef1e1e334790a685683969d64c4190d66e7',
      path: 'codex-rs/app-server/tests/suite/v2/turn_start.rs',
      symbol: 'INVALID_REQUEST_ERROR_CODE',
      lines: [2206, 2238],
      role: '对照 `turn/start` 传入 `toolOutput.kind`：接受 `"toolResult"`，拒绝外部客户端伪传 `"delegation"` 或 `"automation"`。',
    },
  ],
  diagramTitle: 'openai/codex · App Server 多端双向 JSON-RPC 架构（commit ec746e0）',
  diagramCaption:
    '多端客户端经统一 Transport 接入后，按 SerializationScope 分队列进入对应 Processor；服务端通过 OutgoingMessageSender 反向发起审批请求并挂起等待回包。',
  diagramSvg: `<svg viewBox="0 0 820 305" width="820" height="305" role="img" aria-label="Codex App Server 架构">
  <defs>
    <marker id="as-arrow-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
    <marker id="as-arrow-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
  </defs>

  <rect x="18" y="14" width="784" height="276" rx="14" fill="var(--bg-elevated)" stroke="var(--openai)" stroke-width="1.8" />
  <text x="36" y="40" fill="var(--openai)" font-size="13.5" font-weight="800">openai/codex · App Server (Multi-Transport · Scoped Serialization · Reverse RPC)</text>

  <!-- Clients -->
  <rect x="36" y="60" width="160" height="140" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="116" y="84" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">多端薄客户端</text>
  <text x="116" y="108" text-anchor="middle" fill="var(--text-secondary)" font-size="11">• stdio (CLI / IDE)</text>
  <text x="116" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="11">• WebSocket</text>
  <text x="116" y="148" text-anchor="middle" fill="var(--text-secondary)" font-size="11">• Control Socket</text>
  <text x="116" y="168" text-anchor="middle" fill="var(--text-secondary)" font-size="11">• Remote Control</text>
  <text x="116" y="188" text-anchor="middle" fill="var(--text-muted)" font-size="10">每连接独立退订与能力门控</text>

  <line x1="196" y1="108" x2="242" y2="108" stroke="var(--openai)" stroke-width="2" marker-end="url(#as-arrow-o)" />
  <line x1="242" y1="156" x2="196" y2="156" stroke="var(--accent)" stroke-width="2" marker-end="url(#as-arrow-a)" />

  <!-- MessageProcessor -->
  <rect x="248" y="60" width="256" height="140" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="264" y="84" fill="var(--openai)" font-size="12.5" font-weight="800">MessageProcessor + 分域队列</text>
  <rect x="264" y="96" width="224" height="28" rx="6" fill="var(--bg-elevated)" stroke="var(--border)" />
  <text x="274" y="114" fill="var(--text)" font-size="11">SerializationScope: Thread / Process / Fs</text>
  <rect x="264" y="132" width="224" height="28" rx="6" fill="var(--bg-elevated)" stroke="var(--border)" />
  <text x="274" y="150" fill="var(--text)" font-size="11">20+ Processor (Thread/Turn/MCP/Fs)</text>
  <text x="264" y="184" fill="var(--text-muted)" font-size="10.5">字段级 #[experimental] 门控 · W3C Trace</text>

  <line x1="504" y1="130" x2="544" y2="130" stroke="var(--openai)" stroke-width="2" marker-end="url(#as-arrow-o)" />

  <!-- OutgoingMessageSender -->
  <rect x="550" y="60" width="234" height="140" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="566" y="84" fill="var(--accent)" font-size="12.5" font-weight="800">OutgoingMessageSender</text>
  <text x="566" y="106" fill="var(--text-secondary)" font-size="11">• sender（通知 / 广播 / 审批）</text>
  <text x="566" y="124" fill="var(--text-secondary)" font-size="11">• process_reply_sender（独立通道）</text>
  <text x="566" y="142" fill="var(--text-secondary)" font-size="11">• request_id_to_callback 挂起表</text>
  <text x="566" y="160" fill="var(--text-secondary)" font-size="11">• human_approval / replay 连接集</text>
  <text x="566" y="184" fill="var(--accent)" font-size="10.5" font-weight="700">ToConnection / Broadcast 精准路由</text>

  <!-- Bottom schema bar -->
  <rect x="36" y="216" width="748" height="56" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="54" y="240" fill="var(--ok-text)" font-size="12.5" font-weight="700">单一事实源协议导出：codex-app-server-protocol（Rust Struct → JSON Schema + TypeScript TS 定义）</text>
  <text x="54" y="259" fill="var(--text-secondary)" font-size="11.5">内置 30s 连接排空超时（CONNECTION_RPC_DRAIN_TIMEOUT）与 IN_FLIGHT / PENDING_SERVER_REQUESTS 实时指标</text>
</svg>`,
  sections: [
    {
      heading: '1. 怎么做到“多标签页互不卡顿，但同一个对话不写乱”？',
      body: [
        '想象你在 IDE 里同时开着两个对话窗口，后台还在搜文件。如果服务端用一把全局大锁，搜文件卡一秒，所有窗口全冻住；但如果完全不加锁，同一个窗口里连续点“发送”和“分叉”，后台状态马上写乱。',
        'Codex App Server 的做法很干净：每个请求自带一个“排队范围标签”（`ClientRequestSerializationScope`）——有的按会话 ID 排，有的按进程 ID 排，有的按文件监听排。不同标签全并发，同标签严格排队，既快又稳。',
      ],
    },
    {
      heading: '2. 审批弹窗、交互终端与断线重连怎么不打架？',
      body: [
        'Agent 服务和普通网站后端最大的区别是：**跑到一半经常要反过来问人类“这行命令能执行吗？”**。Codex 在消息发送中枢（`OutgoingMessageSender`）里做了三项关键设计：',
      ],
      bullets: [
        '**服务端反向发请求 + 挂起回调表**：服务端分配唯一请求 ID 发给客户端弹窗，把“收到回复后接着干什么”存进回调表等着，不卡死主循环。',
        '**给交互终端单独开条快车道**：大模型每秒吐出大量流式文字时，如果和终端交互（敲键盘、改窗口大小）挤在一条队列里，终端就会明显卡顿；Codex 专门分出独立通道（`process_reply_sender`）保终端手感。',
        '**认准“能审批的客户端”**：单独记着哪些连接是人类审批端、哪些支持重连回放，保证弹窗只发给对的人，断网重连也能接上。',
      ],
    },
    {
      heading: '3. 2026.12 补齐的两处并发竞态：初始化通知过滤 & 并行审批不串线',
      body: [
        '多端并发连接时容易撞上两个隐蔽小坑，Codex 在 2026 年 12 月把它们彻底收口（详细 PR 见底部演进日志）：',
      ],
      bullets: [
        '**先完成握手配置、再加入广播名单**：以前连接刚连上、还没走完 `initialize` 握手设置“我想屏蔽哪些通知”时，可能刚好撞上广播而漏收到屏蔽事件。现在强制规定只有 `initialize` 成功落定过滤策略后才把连接注册进广播列表——屏蔽端绝对清净，其他未屏蔽端照常收消息。',
        '**同一回合弹出两条审批，反序回复也不串、撤回重连不重放**：每条审批请求各自拿独立 `RequestId` 句柄挂回调。哪怕客户端先点了第二条再点第一条，也精准按 ID 交付，绝不投错人；审批被撤回或回合切换取消时，回调会被原子摘除并广播已解决通知，客户端断线重连也不会把旧弹窗再弹出来。',
      ],
    },
    {
      heading: '4. 2026.12 演进：沙箱外重试二次审批、断连历史重载与 `Ready` 缓存精细失效',
      body: [
        '2026 年 12 月中旬 Codex 又连补了三处服务端协议与连接边界（`#67933`、`#68030`、`#68012`，基于固定提交源码与单测核验）：',
      ],
      bullets: [
        '**沙箱内批过的命令，提到沙箱外重试必须重新审批（`#67933` `d2c5aa7`）**：批过“在沙箱里跑”绝不等于批过“裸奔跑”。两次尝试仍留在同一个命令条目里，但沙箱外重试会分配独立审批 ID（`sandbox-retry:*`），让迟到的旧审批回复无法误批重试，并明确告知权限钩子这是提权请求；若重试被拒或启动失败，只回传原始退出码与 `Command denied by sandbox`（不暴露潜在敏感输出），重试成功启动才用新结果结算条目。',
        '**实时连接异常关闭 vs 握手失败：何时必须先重载历史（`#68030` `aee7960`）**：`CodexThread::realtime_history_recovery_required()` 显式暴露恢复需求——遇到结果不明的连接关闭时返回 `true`，暂停接收新输入并要求先重载线程（注意已接受的回合可能仍在运行，重连成功本身不等于整段历史已恢复）；而连接握手本身失败（从未真正接上）返回 `false`，直接重试挂载即可。',
        '**执行器重复报 `Ready` 时：刷新策略缓存，保住同目录 MCP 配置（`#68012` `92892fd`）**：新 `Ready` 报告可能改变策略能力根，因此 `policy_is_fresh()` 校验 TTL 与 `Ready` 报告触发策略刷新；而 MCP 配置是从工作目录 `cwd` 独立读取的，只要环境、工作目录和连接没换（`matches_executor`），重复 `Ready` 不会无谓重读 MCP 配置；一旦切换环境、目录或连接则两者一起失效。',
      ],
    },
    {
      heading: '5. 2026.12 演进（T-04-E5）：工具输出、委派与自动化输入在协议上拆开',
      body: [
        '在 commit `16dc7ef1` 中，Codex 把“真正的工具输出”“子代理委派”和“定时自动化输入”在核心队列与 App Server 协议层做了清晰拆分：`turn_input.rs` 在 `StartIfIdle` 与 `ContinueIfIdle` 入口分别匹配 `UserInput`、`ResponseItem` / `AnnotatedResponseItem` 和 `InterAgentCommunication`，续跑模式只接受内部响应项或空唤醒，拒绝非空用户输入和跨代理通信混入。',
        '在 v2 `turn/start` 协议测试里可以看到对应的边界：定时任务触发的条目落盘为带 `kind: Some(FunctionCallOutputKind::Automation)` 的 `FunctionCallOutput`；而外部客户端直接调 `turn/start` 传 `toolOutput` 时，服务端接受 `kind: "toolResult"`，但只要尝试传入 `"delegation"` 或 `"automation"`，就会以 `INVALID_REQUEST_ERROR_CODE`（报错含 `"toolOutput.kind"`）直接拒收。需要注意，协议上的 `kind` 标记只是载荷分类与入参校验边界，不等于对发送方的加密身份认证；旧客户端升级前仍需确认是否依赖无 `kind` 字段的兼容行为。',
      ],
      evidence: ['turn-input-kind', 'test-automation-output', 'test-tooloutput-kind-reject'],
    },
  ],
  verification: {
    input:
      '固定提交 `16dc7ef1` 的 `turn_input.rs` 与 `turn_start.rs`：定时自动化触发（`automation_cron_scheduled`），以及 `turn/start` 分别携带 `toolOutput.kind` 为 `"toolResult"`、`"delegation"` 和 `"automation"` 的请求。',
    assertion:
      '自动化回合记录为 `FunctionCallOutputKind::Automation`；`turn/start` 接受 `toolOutput.kind = "toolResult"` 并进入 `InProgress → turn/completed`，对 `"delegation"` / `"automation"` 返回 `INVALID_REQUEST_ERROR_CODE`。',
    result:
      '本轮未在本地安装 Rust 工具链运行 `cargo test`；T-04-E5 演进结论基于固定提交 `16dc7ef1e1e334790a685683969d64c4190d66e7` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit:
      '未执行本地 Rust 测试，也未覆盖所有旧版客户端反序列化兼容路径；`kind` 标记不能替代传输层或令牌级的身份认证。',
    command:
      '在 codex/codex-rs 目录运行：cargo test -p codex-app-server turn_start',
  },
  invariants: [
    '同一连接上的请求必须携带 `(ConnectionId, RequestId)` 组合键（`ConnectionRequestId`），防止多客户端复用相同自增 ID 导致响应串线。',
    '连接关闭时受 `CONNECTION_RPC_DRAIN_TIMEOUT = 30s` 约束排空在途请求，并通过 `CancellationToken` 级联取消可中断作用域（如 `ThreadSearch`、`UserVerification`）。',
    '未启用 `experimental_api_enabled` 的连接绝不会收到带 `experimental_reason()` 的实验性通知，保证向后兼容。',
    '已下线的旧协议字段（如 `thread/start` 中的 `permissionProfile`）在反序列化入口即被显式拒绝并返回可操作的迁移报错提示。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: 'Rust 强类型双向 JSON-RPC 2.0（`app-server`）+ 多传输抽象 + 细粒度作用域串行化 + 反向审批挂起',
      tradeoff: '一套协议同时驱动 CLI / IDE / Desktop / Web / 远程控制，生态统一；协议定义和状态管理体量较大。',
    },
    {
      repo: 'anomalyco/opencode',
      approach: 'TypeScript 本地 HTTP/SSE Server + 客户端 SDK 驱动 TUI 与桌面端',
      tradeoff: 'Web 生态开发和调试门槛极低；服务端反向挂起审批与细粒度队列控制相对轻量。',
    },
    {
      repo: 'agentscope-ai/AgentTeams',
      approach: '直接复用 Matrix 即时通讯协议房间作为多端与多 Agent 协作总线',
      tradeoff: '天然支持多用户多端旁观与人工介入；需要额外部署 Matrix 基础设施。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：记录多传输接入、细粒度 `ClientRequestSerializationScope`、双通道防阻塞与字段级实验 API 门控。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #65730 / #66206',
      url: 'https://github.com/openai/codex/pull/65730',
      change:
        '【T-04-E1 演进】确保仅在 `initialize` 成功固化通知过滤策略后才注册连接参与广播（避免初始化并发窗口漏发被屏蔽事件，且不影响未过滤客户端）；并行审批按独立 `RequestId` 句柄绑定回调，反序答复不串投，撤回/解决后重连不重放。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #67933 / #68030 / #68012',
      url: 'https://github.com/openai/codex/pull/67933',
      change:
        '【T-04-E2/E3/E4 演进】沙箱外重试分配独立 `sandbox-retry:*` 审批 ID 防迟答旧审批串单，被拒/启动失败保留原退出码与 `Command denied by sandbox`（#67933）；新增 `realtime_history_recovery_required()` 区分未知关闭（须先重载、暂停新输入，已接受回合可能仍在跑）与握手失败（无需重载）（#68030）；重复 `Ready` 仅失效策略缓存、同环境/同 `cwd`/同连接下保留 MCP 缓存，切换环境或 `cwd` 时失效（#68012）。',
    },
    {
      date: '2026.12.17',
      ref: '16dc7ef',
      url: 'https://github.com/openai/codex/commit/16dc7ef1e1e334790a685683969d64c4190d66e7',
      change:
        '【T-04-E5 演进】区分工具输出、委派与自动化输入种类：核心队列按 `TurnInputMode` 校验允许载荷，自动化记录标为 `FunctionCallOutputKind::Automation`，`turn/start` 仅允许外部 `toolOutput.kind = "toolResult"` 并拒绝 `"delegation"` / `"automation"`。',
    },
  ],
  engineeringChecklist: [
    '构建多端共享的 Agent 运行时时，按 `thread_id / process_id` 做细粒度串行队列，不要用全局大锁也不要无锁并发改同一会话。',
    '把人机审批设计成服务端反向 RPC + 挂起回调表，而不是在底层逻辑里写死阻塞式 `readline`。',
    '将高频流式输出（Token Delta）与控制面/交互式 PTY 回包拆成独立通道，避免队列背压导致交互卡死。',
    '在连接握手期协商能力位与通知退订列表，以单一 Schema 自动生成多端客户端类型，防止多端版本撕裂。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks', 'full-nano-codex'],
  relatedArticleIds: ['openai-unlocking-codex', 'openai-codex-platform'],
};

export default teardown;
