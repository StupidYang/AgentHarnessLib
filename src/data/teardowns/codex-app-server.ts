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
  title: 'openai/codex App Server 深拆：多传输双向 JSON-RPC、细粒度串行化与审批回调通道',
  subtitle: '直读 codex-rs/app-server 源码：看同一套无头 Agent 运行时如何同时支撑 CLI、IDE、Desktop 与远程控制端',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    'Codex App Server 将底层 `ThreadManager` 封装为支持 `stdio / WebSocket / Control Socket` 的多端无头守护服务：用细粒度 `ClientRequestSerializationScope` 替代全局大锁、用 `OutgoingMessageSender` 的 `request_id_to_callback` 跑通服务端反向审批挂起，并支持连接级通知退订与字段级实验 API 门控。',
  keyFindings: [
    '细粒度并发串行化（`ClientRequestSerializationScope`）：按 `Global`、`GlobalSharedRead`、`Thread { thread_id }`、`ThreadPath`、`Process`、`FsWatch` 分队列串行——不同会话完全并发，同一会话内的 `thread/start / resume / fork` 与 `turn/start` 严格保序。',
    '双向 JSON-RPC 与防队头阻塞双通道：`OutgoingMessageSender` 既能向客户端广播流式通知，也能分配 `next_server_request_id` 发起反向 `ServerRequest`（人工审批 / 用户验证）并在 `request_id_to_callback` 挂起等待回包；同时为 `process/*` 交互单独辟出 `process_reply_sender` 通道防高频流事件阻塞终端输入。',
    '连接级能力协商与向后兼容治理：每个连接独立维护 `experimental_api_enabled` 与 `opted_out_notification_methods`（允许薄客户端按方法名退订不需要的通知）；并通过 `#[experimental(...)]` 宏支持方法级乃至参数字段级（`inspect_params: true`）门控，以及显式拒绝已废弃字段（如 `permissionProfile`）。',
  ],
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
      heading: '1. 为什么用细粒度 SerializationScope 替代全局锁？',
      body: [
        '在多端无头 Agent 服务里，用户可能同时在两个标签页开着不同的 Thread，同时 IDE 插件还在后台跑 `fuzzyFileSearch` 或监听文件变化。如果把所有 RPC 请求丢进单线程串行执行，一个慢请求就会拖死整个 IDE；但如果完全无锁并发，同一个 Thread 上同时收到 `turn/start` 和 `thread/fork` 又会把会话状态写乱。',
        '`codex-app-server-protocol/src/protocol/common.rs` 用 `ClientRequestSerializationScope` 优雅地解决了这一矛盾：每个客户端请求在协议层就声明自己的串行化作用域——`Thread { thread_id }`、`ThreadPath`、`CommandExecProcess`、`Process`、`FuzzyFileSearchSession`、`FsWatch` 或 `Global / GlobalSharedRead`。调度层只需按 Key 分队列串行，天然实现“跨会话全并发、同会话严格保序”。',
      ],
    },
    {
      heading: '2. 反向审批 RPC、独立进程通道与断线重放',
      body: [
        '与普通 REST/GraphQL 服务最大的不同在于：Agent 运行到一半遇到高危命令或需要用户身份验证时，**是服务端反向向客户端发请求并挂起等待**。`outgoing_message.rs` 展示了生产级双向 RPC 的关键细节：',
      ],
      bullets: [
        '**服务端反向请求挂起表：** `OutgoingMessageSender` 用原子计数器 `next_server_request_id` 分配 ID，将待响应回调登记到 `request_id_to_callback`，同时用 `PENDING_SERVER_REQUESTS` 指标实时追踪未决审批数量。',
        '**双通道防队头阻塞：** 除了主通道 `sender`，专门为 `process/spawn / writeStdin / resizePty / kill` 维护独立的 `process_reply_sender`，防止模型流式输出海量 Token Delta 时把交互式 PTY 终端回包堵在队列后面。',
        '**审批连接与重放连接显式追踪：** 维护 `human_approval_connections`、`verification_connections` 与 `replay_connections`，确保审批弹窗只路由给具备审批能力的人类连接，并在客户端重连后能无缝接续。',
      ],
    },
    {
      heading: '3. 协议演进治理：单一代码源 + 字段级实验门控 + 连接级退订',
      body: [
        '多端客户端（CLI、VS Code、Desktop、Web）往往版本参差不齐。`codex-app-server-protocol` 以 Rust 结构体为单一事实源，自动派生 `JsonSchema` 与 TypeScript 类型（`TS`）；针对灰度新特性，用 `experimental_reason_expr!` 宏实现方法级与参数字段级（`inspect_params: true`）门控，并在 `transport.rs` 的 `should_skip_notification_for_connection` 中自动过滤未开启实验开关或客户端已通过 `opted_out_notification_methods` 显式退订的通知，避免旧版客户端被未知事件撑爆或报错。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-04-E1）：初始化并发下的通知过滤时序与独立审批句柄',
      body: [
        '在多客户端并发接入或同一回合触发多条并行审批时，此前存在两类微妙竞态：一是连接刚建立尚未完成 `initialize` 握手就提前收到广播，导致 `opted_out_notification_methods` 尚未生效却已漏发被屏蔽事件；二是同一回合内出现两条并行审批时，若审批状态只按回合或宽松键关联，客户端反序答复或服务端撤回后重连容易产生串投或重放。',
        '2026-12 上游演进（`#65730` 通知过滤初始化时序、`#66206` 独立审批句柄，源码核验提交 `9290ff0`）从连接状态机和回调表两处收口：',
      ],
      bullets: [
        '**先初始化策略、再激活连接注册（`#65730`）：** `message_processor.rs` 明确约束 `/// Only a successful initialize starts connection registration.` —— `ConnectionState::initialize()` 通过 `OnceLock` 一次性写入 `InitializedConnectionSessionState`（含通知过滤与策略），直到 `initialize` 成功并调用 `connection_initialized()` 后才把该连接纳入广播目标。因此选择退订的客户端绝不会在并发广播窗口内收到被屏蔽事件，而其他未过滤的已注册客户端照常接收，互不干扰。',
        '**按独立 `RequestId` 交付与撤回（`#66206`）：** `OutgoingMessageSender` 为每条服务端反向审批请求分配唯一 `RequestId` 并在 `request_id_to_callback: Mutex<HashMap<RequestId, PendingCallbackEntry>>` 中维护独立句柄与 `human_approval_recipients` 路由集合。同一回合内两条并行审批各自持有独立句柄：客户端反序答复时按精确 `request_id` 取出并移除对应回调，不会投递给另一条。',
        '**撤回与回合切换不重放：** 调用 `withdraw_prompt(&request_id)` 会原子 `take_request_callback` 摘除回调并上报 `track_server_request_aborted`；`resolve_server_request` 额外广播 `ServerRequestResolvedNotification`；回合状态切换时 `abort_pending_server_requests()` 统一取消该线程未决请求。因此已撤回或已结算的审批在客户端重连回放（`replay_connections`）时不会再被重放。',
      ],
      callout: {
        type: 'warning',
        title: '边界说明',
        content:
          '该演进依赖 `app-server` 的单次 `initialize` 协议契约与客户端按原 `request_id` 回传响应；若在 `withdraw_prompt` 与客户端回包之间发生微秒级并发竞争，先拿到 `request_id_to_callback` 锁的一方胜出，分析归约器保证同一次审查仅关闭一次。以上基于上游 `main` 源码静态核验。',
      },
    },
  ],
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
