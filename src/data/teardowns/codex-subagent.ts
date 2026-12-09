import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-subagent',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'subagent',
  commitSha: 'ec746e0366ab26dae37f3a24d46fc081238e4c05',
  analyzedDate: '2026.12',
  sortOrder: 20261201,
  title: 'openai/codex 多 Agent 与 Subagent 深拆：RAII 派生守卫、权限交集、可卸载信箱与共享预算',
  subtitle: '直读 codex-rs/core/src/agent/control 源码：看生产级多代理控制面如何防幽灵子线程、防权限膨胀与防换出丢消息',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    'Codex 的 Subagent 控制面（`LocalAgentControl`）远不止“把子循环封装成一个工具”：它用 `agent-graph-store` 持久化父子拓扑、用 RAII `PendingSpawn` 兜底取消清理、用 `intersect_effective_permission_profiles` 锁死子代理权限上限，并通过可卸载 `Mailboxes` 与全局 `rollout_budget` 支撑大规模异步协作。',
  keyFindings: [
    '防取消泄漏的 RAII 守卫（`PendingSpawn`）：子 Agent 派生中途若被中断，`Drop` 自动触发后台清理——先停止子线程、丢弃未提交存储，并严格等待挂起的 `Open` 边写完后再把图谱边标为 `Closed`，杜绝幽灵子代理。',
    '元数据懒恢复与权限交集：重启时 `restore_v2_agent_metadata` 只从 `agent-graph-store` 按图谱顺序恢复活跃后代的元数据与昵称，不一次性拉起全部运行时；子代理权限通过 `intersect_effective_permission_profiles` 与父配置取交集，防止越权提权。',
    '面向会话休眠/换出的异步信箱（`Mailboxes`）：当空闲子代理被换出释放内存时，发往它的跨代理消息暂存在 `Mailboxes`；若是换出时退回的旧邮件（`id == None`）会 `splice(..0)` 插回队头，保持因果顺序不乱。',
  ],
  sourceFiles: [
    {
      path: 'codex-rs/core/src/agent/control/spawn.rs',
      symbol: 'LocalAgentControl / SpawnInitialInput / restore_v2_agent_metadata',
      role: 'Subagent 派生与恢复主逻辑：角色配置、动态工具继承、父子权限交集与图谱元数据懒恢复',
    },
    {
      path: 'codex-rs/core/src/agent/control/spawn_guard.rs',
      symbol: 'PendingSpawn / Drop',
      role: 'RAII 派生守卫：在异常或取消路径上原子清理临时子线程、持久化记录与 `agent-graph-store` 派生边',
    },
    {
      path: 'codex-rs/core/src/agent/control/mailbox.rs',
      symbol: 'Mailboxes / enqueue / take / watch',
      role: '跨代理异步信箱：在子会话休眠换出期间暂存消息，区分换出回退旧邮件与新邮件的入队顺序，锁外析构防死锁',
    },
    {
      path: 'codex-rs/core/src/agent/control/budget.rs',
      symbol: 'record_rollout_budget_usage / pending_budget_reminder',
      role: '全局共享 Rollout 预算控制与“写入历史后再确认送达”的预算提醒机制',
    },
    {
      path: 'codex-rs/core/src/agent/control/residency.rs',
      symbol: 'is_v2_resident_session_source',
      role: '子会话驻留与换出策略，控制内存中同时活跃的子代理运行时数量',
    },
    {
      path: 'codex-rs/core/src/agent/control/root_handoff.rs',
      symbol: 'root_handoff',
      role: '子代理与根会话之间的控制权与结果交接机制',
    },
  ],
  diagramTitle: 'openai/codex · LocalAgentControl 多代理控制面架构（commit ec746e0）',
  diagramCaption:
    '父代理通过 LocalAgentControl 派生子线程：PendingSpawn 保障异常回滚，权限取交集防止越权，Mailboxes 承接休眠换出期间的跨代理通信，RolloutBudget 统一封顶全局成本。',
  diagramSvg: `<svg viewBox="0 0 820 300" width="820" height="300" role="img" aria-label="Codex Subagent 控制面架构">
  <defs>
    <marker id="sub-arrow-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="sub-arrow-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
  </defs>

  <rect x="18" y="14" width="784" height="272" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="36" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">openai/codex · LocalAgentControl (Spawn Guard · Mailbox · Shared Budget)</text>

  <!-- Parent -->
  <rect x="36" y="62" width="170" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="121" y="88" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="800">Root / Parent Agent</text>
  <text x="121" y="110" text-anchor="middle" fill="var(--text-secondary)" font-size="11">发起 Spawn / Fork</text>
  <text x="121" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="11">权限交集裁剪</text>
  <text x="121" y="146" text-anchor="middle" fill="var(--text-secondary)" font-size="11">动态工具按特性继承</text>
  <text x="121" y="168" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">InterAgentCommunication</text>

  <line x1="206" y1="123" x2="246" y2="123" stroke="var(--accent)" stroke-width="2" marker-end="url(#sub-arrow-c)" />

  <!-- Control Plane -->
  <rect x="252" y="56" width="270" height="134" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="268" y="79" fill="var(--text)" font-size="12.5" font-weight="700">LocalAgentControl 控制面</text>
  <rect x="268" y="90" width="238" height="26" rx="6" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="278" y="107" fill="var(--warn-text)" font-size="11" font-weight="600">PendingSpawn (RAII 取消回滚 + 关边)</text>
  <rect x="268" y="122" width="238" height="26" rx="6" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="278" y="139" fill="var(--openai)" font-size="11" font-weight="600">Mailboxes (休眠暂存 · 旧信 splice 队头)</text>
  <rect x="268" y="154" width="238" height="26" rx="6" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="278" y="171" fill="var(--ok-text)" font-size="11" font-weight="600">RolloutBudget (父子全局 Token 账本)</text>

  <line x1="522" y1="123" x2="562" y2="123" stroke="var(--openai)" stroke-width="2" marker-end="url(#sub-arrow-o)" />

  <!-- Child Workers -->
  <rect x="568" y="62" width="216" height="54" rx="9" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="676" y="84" text-anchor="middle" fill="var(--openai)" font-size="12" font-weight="700">Child Agent A（驻留运行）</text>
  <text x="676" y="102" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">独立历史或 Fork 历史 · 受限角色权限</text>

  <rect x="568" y="130" width="216" height="54" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" stroke-dasharray="5 3" />
  <text x="676" y="152" text-anchor="middle" fill="var(--text-secondary)" font-size="12" font-weight="700">Child Agent B（已休眠换出）</text>
  <text x="676" y="170" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">释放内存 · 邮件暂存 Mailbox 待唤醒</text>

  <!-- Bottom Persistence -->
  <rect x="36" y="210" width="748" height="58" rx="10" fill="var(--bg-subtle)" stroke="var(--border)" />
  <text x="54" y="234" fill="var(--text)" font-size="12.5" font-weight="700">持久化拓扑层：agent-graph-store（ThreadSpawnEdgeStatus: Open / Closed）</text>
  <text x="54" y="254" fill="var(--text-secondary)" font-size="11.5">会话恢复时仅懒加载后代元数据与昵称保留位（不重开全部子运行时），支持跨 Worker 与 Fork 保持模型侧 ID 别名一致</text>
</svg>`,
  sections: [
    {
      heading: '1. RAII 派生守卫（PendingSpawn）：把“派生中途取消”做成不可泄漏的状态机',
      body: [
        '在异步多 Agent 运行时里，最难查的 Bug 之一就是“父任务刚派出一半被用户按 Ctrl+C 取消”，导致子线程还在后台空转烧 Token，或者持久化图谱里多出一条永远处于 `Open` 状态的幽灵边。',
        '`spawn_guard.rs` 用 Rust 的 `Drop` trait 构造了 `PendingSpawn` 守卫：在子线程彻底就绪并调用 `.disarm()` 交接所有权之前，任何提前 `return Err` 或 Future 被 `cancel` 都会触发 `Drop`。守卫在后台任务里依次执行三步：① 从管理器移除并等待 `thread.shutdown_and_wait()`；② 丢弃未提交的持久化存储（`live_thread.discard()`）；③ **先 `await` 挂起的 `edge_write`（确保不会出现先写 Closed 后写 Open 的乱序竞争）**，再把 `agent-graph-store` 中的派生边更新为 `Closed`。',
      ],
    },
    {
      heading: '2. 权限收敛、上下文继承与图谱懒恢复',
      body: [
        '在 `spawn.rs` 中，子 Agent 的能力边界不是靠系统提示词口头约束，而是由代码层强约束：',
      ],
      bullets: [
        '**权限取交集（Intersection）：** 调用 `intersect_effective_permission_profiles`，子代理获得的最终权限永远是“父代理权限 ∩ 角色配置权限”，角色配置只能收紧权限，不能借派生实现越权。',
        '**最小通信配对类型：** `SpawnInitialInput::InterAgentCommunication(comm, ctx)` 在类型系统层面把跨代理通信内容与通信上下文强绑定，避免日志或路由层收到缺少发送者上下文的“孤儿消息”。',
        '**重启懒恢复：** 恢复持久会话时，`restore_v2_agent_metadata` 仅并发读取后代元数据并按图谱顺序保留路径和昵称（`include_history: false`），不立即加载历史或启动运行时，把冷启动开销压到最低。',
      ],
    },
    {
      heading: '3. 可卸载异步信箱（Mailboxes）与全局共享预算',
      body: [
        '当一个复杂任务陆续派生出十几个子 Agent 时，不可能把所有子会话一直常驻内存。Codex 引入会话换出机制，并配套了 `mailbox.rs` 暂存离线子代理的待读邮件：',
        '代码中有两处非常老道的并发细节：一是当被换出的会话把未消费完的旧邮件退回信箱时（`id == None`），`enqueue` 用 `mailbox.pending.splice(..0, mail)` 插回队头，防止晚到的新消息插队打乱顺序；二是 `remove()` 与 `close()` 都严格遵循**“在锁内把数据 `take` 出来，释放互斥锁后再 `drop`”**，避免析构消息扩展对象时重入锁造成死锁。',
        '成本防线方面，`budget.rs` 由 `LocalAgentControl` 统一维护跨父子共享的 `rollout_budget`；预算告警遵循两阶段确认——先取 `pending_budget_reminder`，只有当提醒消息真正写入对话历史后才调用 `mark_budget_reminder_delivered`，防止提醒丢失导致静默超支。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-03-E1）：子 Agent 环境资源授权边界与临时并发下调 accounting',
      body: [
        '此前版本中，子 Agent 的运行环境绑定与并发槽位主要依赖静态配置继承：派活方难以把子 Agent 收窄到单个特定环境或完全剥离环境权限，运行时动态调低并发上限时也容易忽略已在途预留但尚未完全加载的槽位。',
        '在 2026-12 上游演进（`#66257` 环境授权、`#65897` 临时并发下调，源码核验提交 `9290ff0`）中，Codex 把「资源授权」与「并发额度」明确拆为两条正交边界：',
      ],
      bullets: [
        '**三态环境授权模型（`spawn_environment_ids`）：** 对比 `None`（默认继承父/配置环境）、`Some([env_a])`（仅授单个指定环境）与 `Some([])`（显式空授权，剥离全部环境访问）。该策略受 Multi-Agent V2 配置门控约束，并在子 Agent 后续轮次、再派孙任务时持续传递，防止二次派生绕过环境收口。',
        '**冷恢复不串授权（`spawn.rs::ensure_v2_agent_loaded`）：** 当被换出的子 Agent 由兄弟 Agent 唤醒（`parent.is_none()`）时，系统先清空调用方携带的 `config.spawn_environment_ids = None`，再从 `registry.evicted_environments(thread_id)` 恢复该 Worker 自己的 `spawn_environment_ids`、`permissions`、`approvals_reviewer` 与 `selections`（见 `residency.rs::EvictedEnvironments`），杜绝“用唤醒者的环境授权污染被唤醒 Worker”。',
        '**临时并发下调同时计入已加载与已预留槽位（`residency.rs::V2ResidencyState`）：** `V2ResidencyState` 在同一把 `Mutex` 下维护 `residents: VecDeque<ThreadId>`（已加载驻留，含空闲 Worker）、`pending: Vec<ThreadId>`（并发加载/派生中的预留槽位）与 `limit_override: Option<usize>`。`occupied_slots()` 定义为 `residents.len() + pending.len()`；调用 `set_subagent_limit(limit)` / `check_limit(limit)` 时，若新上限小于 `occupied_slots()` 直接报错拒绝，确保不会把正在启动中的子任务挤爆配额。',
      ],
      callout: {
        type: 'insight',
        title: '边界与版本说明',
        content:
          '`LocalAgentRuntime::subagent_limit()` 仅对 `MultiAgentVersion::V2 | V3` 读取 `limit_override`，V1/Disabled 仍回退静态 `effective_agent_max_threads`；且 `supports_subagent_limit_update()` 仅在本地控制器初始化了 `agent_execution_limiter` 时开启。以上基于上游 `main` 源码核验，未假设对应版本已全量发布。',
      },
    },
  ],
  invariants: [
    '派生边状态写入严格保序：`PendingSpawn::drop` 必须先等待挂起的 `Open` 边写入完成，才能执行 `Closed` 边更新，杜绝数据库乱序覆盖。',
    '子代理权限通过 `intersect_effective_permission_profiles` 强制收口，不得突破父会话的有效权限边界。',
    '信箱 `Mailboxes` 对换出退回邮件执行队头回插（`splice(..0)`），并在释放 `Mutex` 锁之后再 `drop` 邮件对象，兼顾因果顺序与防死锁。',
    '跨代理共享 `rollout_budget` 时，已消费的模型响应仍允许交付给调用方，但随后的新派活会被预算上限熔断。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: '图谱持久化（`agent-graph-store`）+ RAII 取消清理 + 权限交集 + 可换出会话与 `Mailboxes` 异步信箱',
      tradeoff: '面向大规模长程并发与随时中断恢复，工程完备度极高；实现复杂度也远高于轻量工具式 Subagent。',
    },
    {
      repo: 'anomalyco/opencode',
      approach: '以 `build / plan` 双模式与轻量会话派生驱动子代理探索，侧重交互流畅与直观切换',
      tradeoff: '架构轻快、易于理解和扩展；在深层嵌套、休眠换出与图谱持久化方面更克制。',
    },
    {
      repo: 'google/adk-python',
      approach: '强调最小作用域上下文编译（Scoped Handoff）与显式 Agent 转移，偏框架级编排',
      tradeoff: '跨团队协作与 A2A 协议标准化好；底层运行时状态与中断清理需宿主自行补齐。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.03',
      ref: 'ec746e0',
      url: 'https://github.com/openai/codex/commit/ec746e0366ab26dae37f3a24d46fc081238e4c05',
      change: '基准拆解：同步记录当日最新提交在跨 Worker 与 Fork 间保留模型侧 ID 别名的背景与控制面完整机制。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #66257 / #65897',
      url: 'https://github.com/openai/codex/pull/66257',
      change:
        '【T-03-E1 演进】拆分环境授权（`spawn_environment_ids` 支持默认继承 / 单环境 / 显式空授权，冷恢复时从 `EvictedEnvironments` 还原而非借用唤醒方授权）与并发额度（`V2ResidencyState::check_limit` 强制下调上限不得低于 `residents.len() + pending.len()`，同时覆盖已加载空闲 Worker 与预留槽位）。',
    },
  ],
  engineeringChecklist: [
    '子代理派生链路必须具备取消清理守卫：任何中途失败或中断都要回收子任务并关闭持久化状态，防止幽灵 Worker 持续烧费。',
    '子代理权限一律按“父权限 ∩ 子角色权限”取交集，禁止子代理通过角色模板获得高于父会话的写或联网权限。',
    '父子代理共享同一份全局 Token/步数预算账本，避免扇出 N 个子代理导致成本按指数级失控。',
    '若支持子代理休眠或异步回调，用独立信箱承接离线消息并明确旧消息与新消息的排序规则。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'background-tasks'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'google-adk-context-architecture'],
};

export default teardown;
