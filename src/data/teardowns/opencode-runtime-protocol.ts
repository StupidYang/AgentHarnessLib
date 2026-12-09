import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-runtime-protocol',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'anomalyco/opencode 运行时内核与事件协议深拆：门铃协调器、三级收件箱与背压 SSE 总线',
  subtitle: '直读 run-coordinator.ts、inbox.ts、bus.ts 与 server/event-feed.ts：看 OpenCode 如何用 Effect 纤维 + SQLite 持久事件流实现并发安全的多端 Agent 运行时',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'OpenCode 的新架构将 Agent 执行引擎彻底拆成“单会话单纤维门铃协调器（`SessionRunCoordinator`）+ 三级语义收件箱（`steer / control / input`）+ 原子事务持久事件总线（`Bus`）+ 有界背压 SSE 推送流（`EventFeed`）”四层，彻底消除高并发多端操作下的竞态与漏唤醒。',
  keyFindings: [
    '**门铃协调器（Doorbell Coordinator）消除空闲竞态**：`SessionRunCoordinator` 为每个 `sessionID` 保证至多一条活跃 Fiber，用 `pendingWake` 门铃变量封死“最后一次队列检查”与“转入空闲”之间的非原子窗口；多条并发唤醒按范围合并（`"input"` 吸收 `"steer"`），且 `settled` 钩子在 Fiber 退出前于同一纤维内跑完再解锁所有 `Deferred` 等待者。',
    '**三级收件箱投递语义 + 幂等首入胜出**：`SessionInbox` 精细区分 `steer`（回合中途步骤边界即可插队纠偏）、`control`（队头控制指令，不放行普通排队 prompt）与 `input`（空闲边界取下一条新任务），并在 `KeyedMutex` 下跨 `SessionInboxTable` 与 `SessionMessageTable` 做幂等对账，防重试重复入队。',
    '**事务内投影 Bus + 有界背压 `EventFeed`**：`Bus.publish` 支持把本地状态投影 `commit(seq)` 绑进同一 SQLite 事务（失败即整体回滚不发事件）；`EventFeed` 为每条 SSE 连接分配 `4,096` 容量有界队列，慢客户端满队直接抛出 `SubscriberOverflowError` 精准踢出而不拖垮全局，同时跨多订阅者懒编码同一事件仅序列化一次 JSON。',
  ],
  sourceFiles: [
    {
      path: 'packages/core/src/session/run-coordinator.ts',
      symbol: 'SessionRunCoordinator.make / loop / wake / interrupt / settle / awaitIdle',
      role: '按会话键串行化的单 Fiber 排空协调器：门铃合并唤醒、Trampoline 尾递归防栈溢出、区分停止中拒绝 join 与结算窗口中断回收',
    },
    {
      path: 'packages/core/src/session/inbox.ts',
      symbol: 'SessionInbox.make / admit / admitCompaction / reconcile / retireWakes / Reach ("steer" | "control" | "input")',
      role: '持久化会话收件箱：三级消费边界、`KeyedMutex` 串行化、跨 Inbox/Message 表的首入胜出幂等对账与重启唤醒退役',
    },
    {
      path: 'packages/core/src/bus.ts',
      symbol: 'Bus.latestSequence / reserveSequence / PublishOptions.commit / decodeStoredData',
      role: '持久化顺序事件总线：单调 `aggregateID + seq` 序列号、旧版事件读时自动升级（`SessionLegacy`）与同事务原子投影提交',
    },
    {
      path: 'packages/server/src/event-feed.ts',
      symbol: 'EventFeed.make / SubscriberCapacity (4096) / SubscriberOverflowError / Extension',
      role: 'HTTP SSE 事件流分发器：按事件类型过滤、跨订阅者单次懒编码、4,096 队列背压熔断与子 Scope 故障隔离的外部扩展流',
    },
  ],
  diagramTitle: 'anomalyco/opencode · 门铃执行协调器、持久化 Bus 与背压 SSE 数据流（commit d916b9a）',
  diagramCaption:
    '用户请求或 Subagent 回报先幂等落入 SessionInbox 并敲响门铃；单会话 Fiber 排空循环通过事务性 Bus 原子落盘事件并驱动状态投影；EventFeed 懒编码后经有界队列推往 TUI/桌面/Web 客户端。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="OpenCode 运行时协调器、收件箱与 SSE 事件流架构">
  <defs>
    <marker id="oc-rt-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="oc-rt-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="oc-rt-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">anomalyco/opencode · SessionInbox + Doorbell RunCoordinator + Transactional Bus + EventFeed</text>

  <!-- Step 1: SessionInbox -->
  <rect x="34" y="58" width="212" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="140" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. SessionInbox 入队</text>
  <text x="140" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">KeyedMutex 按会话加锁</text>
  <text x="140" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">跨 Inbox/Message 幂等对账</text>
  <text x="140" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">三级语义：steer / control / input</text>
  <text x="140" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">compaction 队内自动去重</text>

  <line x1="246" y1="118" x2="282" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#oc-rt-accent)" />

  <!-- Step 2: RunCoordinator -->
  <rect x="288" y="58" width="242" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="409" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. Doorbell RunCoordinator</text>
  <text x="409" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">每 session 至多 1 条执行 Fiber</text>
  <text x="409" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">pendingWake 合并 (input 吸收 steer)</text>
  <text x="409" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Effect.yieldNow 蹦床防栈溢出</text>
  <text x="409" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">interrupt 即时返回，清理中新 wake 不丢</text>

  <line x1="530" y1="118" x2="566" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#oc-rt-ok)" />

  <!-- Step 3: Bus + EventFeed -->
  <rect x="572" y="58" width="214" height="122" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="679" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">3. 事务 Bus → SSE EventFeed</text>
  <text x="679" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Event + commit(seq) 同事务落库</text>
  <text x="679" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">单次懒 JSON 编码复用全订阅者</text>
  <text x="679" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">每连接 4,096 有界 Queue</text>
  <text x="679" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">满队精准熔断慢客户端</text>

  <!-- Bottom: Subtle Concurrency Invariants -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="224" fill="var(--warn-text)" font-size="12.5" font-weight="700">关键并发边界处理：停止期拒绝 Join 与结算窗口中断（run-coordinator.ts）</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• run() 遇 execution.stopping === true 时绝不直接加入垂死 Fiber，而是等旧 done 结束后递归起新执行</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• interrupt() 若命中结算窗口（owner 已置空但 settled 未完），虽返回 false 仍清空遗留 pendingWake，防止 settle 误拉起已取消意图</text>
</svg>`,
  sections: [
    {
      heading: '1. `SessionRunCoordinator`：把“单会话并发排空”写到教科书级别',
      body: [
        '在多客户端（TUI + Desktop + Web + 后台 Subagent 回报）同时向同一个会话发消息时，最容易踩的坑有两个：**并发起两条主循环把上下文写乱**，或者**新消息恰好在主循环刚判定完“无新任务”但还没退出时到达导致永久睡死**。',
        '`packages/core/src/session/run-coordinator.ts` 用不到 210 行纯 Effect 原语（`FiberSet` + `Deferred`）给出了极优雅的解法：',
      ],
      bullets: [
        '**门铃（`pendingWake`）与范围吸收**：每条会话在 `executions` Map 中至多对应一条 Fiber。若会话正在跑，`wake(key, scope)` 不起新 Fiber，而是把 `execution.pendingWake` 置为更宽的范围（`"input"` 永远吸收 `"steer"`）；每轮 `drain` 结束后检查门铃，若响了就通过 `Effect.yieldNow` 蹦床递归继续排空，彻底杜绝同步排空爆栈。',
        '**后置结算与接力执行**：即使门铃在排空循环决定退出之后、或在失败/中断清理期间才响起，`settle()` 也会检测到残留的 `execution.pendingWake`，在释放当前 `Deferred` 前立刻拉起下一棒接力执行（successor execution），永不漏单。',
        '**即时中断 + 清理期新请求隔离**：`interrupt(key, reason)` 只置 `stopping = true`、清空本次意图已累积的 `pendingWake` 并异步 `fork(Fiber.interrupt(owner))`，**立刻返回 `true`** 不阻塞 HTTP 中断接口；而在清理期间新到达的 `wake` 会被视作全新意图并在 `settle()` 时正常启动。',
        '**拒绝加入垂死执行**：`run(key)` 若看到 `execution.stopping === true`，拒绝直接复用它的退出状态，而是 `Deferred.await(done)` 等清理完毕后再重新拉起全新执行。',
      ],
    },
    {
      heading: '2. `SessionInbox` 三级消费边界与幂等对账',
      body: [
        '并非所有进入会话的消息都该在同一个时机被模型看到。`packages/core/src/session/inbox.ts` 抽象了清晰的 `Reach = "steer" | "control" | "input"` 三级消费契约：',
      ],
      bullets: [
        '**`steer`（步间纠偏）**：在多步工具循环中途的步骤边界即可消费（例如用户中途插话纠正方向，或后台 Subagent 发回 `<background-result>` 合成消息）。',
        '**`control`（队头控制）**：允许消费队头的控制项（如 `/compact` 或会话迁移 `move`），同时保持普通排队 prompt 继续停泊等待。',
        '**`input`（空闲取新活）**：只有会话完全空闲时才从队列拉取下一条用户新任务。',
        '**跨表幂等对账（`reconcile`）**：`admit()` 同时查询未消费的 `SessionInboxTable` 和已经提升为历史消息的 `SessionMessageTable`——如果客户端网络超时重试同一 `id`，只要 `sessionID` 和 `type` 匹配就直接返回既有记录；若 `id` 撞到不同会话或不同类型（含 compaction），则抛出 `LifecycleConflict`。',
      ],
    },
    {
      heading: '3. 事务性 `Bus` 与背压隔离的 `EventFeed`',
      body: [
        '在事件驱动架构中，“数据库写成功但事件没发出去”和“一个卡死的浏览器标签页把整个服务内存撑爆”是最常见的生产事故。OpenCode 用 `bus.ts` 和 `server/src/event-feed.ts` 精准切掉这两个隐患：',
      ],
      bullets: [
        '**同事务 `commit(seq)` 投影**：`Bus.PublishOptions` 提供 `commit?: (seq) => Effect` 回调，在持久事件写入 `EventTable` 并递增 `EventSequenceTable`（`max(seq, new_seq)`）的同一 SQLite 事务内执行本地投影；任何失败都会回滚整个事务，做到“要么事件与状态一起落盘并广播，要么什么都不发生”。',
        '**读时自动版本迁移**：`decodeStoredData()` 统一经 `SessionLegacy.event(type, data)` 升级历史事件载荷，避免老会话升级后反序列化炸库。',
        '**有界队列 + 单次懒编码 + 扩展隔离**：`EventFeed` 给每个 SSE 订阅者分配 `SubscriberCapacity = 4_096` 的 `Queue.dropping`。推送事件时先过滤订阅 `types`，只对首个命中的订阅者执行一次 `JSON.stringify` 并复用给其余订阅者；若某个慢客户端队列满载，`offer()` 立即将其移出 `subscribers` 并以 `SubscriberOverflowError` 终止该连接；外部 `Extension` 各自运行在 `Scope.fork(scope)` 子作用域内，扩展报错或编码失败绝不拖垮主事件流。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-06D-E1）：旧回合收尾、排队消息与后台子任务的跨恢复时间线',
      body: [
        '在进程重启或用户中断与新消息并发到达的边缘窗口，最容易出现三类故障：旧回合收尾期间崩溃后重复消费或丢失新输入、排队消息抢在未完结旧回合之前执行、以及后台子任务在父会话收尾瞬间产生空回报或漏回报。',
        '2026-12 上游通过 `#67880`（新输入排队）、`#68385`（后台等待）与 `#68568`（`0d0dd19`，收尾期间恢复）在 `execution.ts`、`run-coordinator.ts` 与 `inbox.ts` 上收拢为一条清晰的跨恢复时间线（源码核验提交 `491b0b8`）：',
      ],
      bullets: [
        '**阶段 1 · 崩溃/重启恢复旧回合：** 服务关闭（`outcome.reason === "shutdown"`）触发 `settled` 时，刻意调用 `subagentReport.clear(sessionID)` 并**保留**会话 claim 与运行中的 `Job` 记录，不误标取消；重启后以 `continued: true`（`{ _tag: "Continue", step: 1 }`）先接续未完结的旧回合，而不是直接切到新排队消息。',
        '**阶段 2 · 门铃交接与消耗排队新消息：** `run-coordinator.ts::settle()` 在当前执行退出瞬间检查 `execution.pendingWake`——若旧回合运行或收尾清理期间有新输入入队，立刻 `start(key, false, execution.pendingWake)` 启动后继执行。用户中断带 `{ resume: true }` 时，通过 `SessionInbox.boundary(db, sessionID, "control")` 仅唤醒 `steer` / `control` 项，排队中的下一轮 `input` 保持停泊直到回合真正空闲，保证不丢不重。',
        '**阶段 3 · 等待后台子任务与原子回报：** `execution.ts::settled` 对非 shutdown 终态先执行 `subagentReport.prepare(sessionID, outcome)`（声明 Job generation 并写 Outbox），再通过 `publishTerminal(bus, sessionID, outcome, settlement.commit)` 在单次事务内原子发布终态与落库，随后 best-effort 投递 `settlement.deliver`；若投递前崩溃，保留的 Outbox 标记在下一次重启时恢复重投，且因 `startedSeq` 与 `boundGeneration` 绑定了真实执行周期，避免产生无内容的空回报。',
      ],
      callout: {
        type: 'practice',
        title: '边界与核验范围',
        content:
          '上述时间线基于 `packages/core/src/session/execution.ts`、`run-coordinator.ts` 与 `inbox.ts` 源码静态核验：跨重启恢复依赖 SQLite 持久化的 claim、Job 与 Outbox 标记；若外部工具已产生不可逆副作用，重启接续不提供“外部副作用恰好执行一次”的分布式事务保证。',
      },
    },
  ],
  invariants: [
    '`SessionRunCoordinator` 对任意 `sessionID` 严格维持单活跃 Fiber 不变量；`draining` 快照显式排除 `stopping` 和 `owner === undefined` 的结算窗口期。',
    '`start()` 在执行 `started` 与 `drain` 前强制先 `Effect.yieldNow`，保证 `execution.owner` 一定先于任何同步结算完成赋值，且阻止自唤醒失败循环导致调用栈无限增长。',
    '`Bus.publish` 携带的 `commit` 投影若抛出异常或 defect，必须回滚整个数据库事务且不向任何 `Bus.Subscriber` 广播该事件。',
    '`EventFeed` 中单个慢客户端触发 `SubscriberOverflowError` 只断开该客户端自身的流；但公共 Bus 事件本身的 `EncodingError` 会向所有活跃订阅者广播失败并记错误日志，防止静默丢事件。',
  ],
  crossRepoCompare: [
    {
      repo: 'openai/codex',
      approach: 'Rust `app-server` 双向 JSON-RPC（stdio / WebSocket）+ Thread/Turn/Item 协议 + 细粒度串行化锁 + 反向审批回调',
      tradeoff: 'Codex 的双向 JSON-RPC 天然贴合 IDE/桌面端强交互协议；OpenCode 则以持久化顺序事件总线 + HTTP API + 有界 SSE `EventFeed` 为核心，天然更适合多客户端同时观测、断线重放与服务端重启恢复。',
    },
    {
      repo: 'badlogic/pi-mono',
      approach: '极简内存事件循环与轻量回调钩子，零数据库依赖',
      tradeoff: 'Pi 极度轻巧、源码一目了然；但面对多端并发写入、断网重试幂等与崩溃续跑时，需要像 OpenCode 这样引入 `SessionInbox` + 事务 `Bus` + `RunCoordinator`。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 运行时内核与事件协议源码拆解：覆盖 Doorbell 协调器、三级收件箱、事务性 Bus 与背压 SSE EventFeed。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #67880 / #68385 / 0d0dd19',
      url: 'https://github.com/anomalyco/opencode/commit/0d0dd1997bf62a4b77427a44836e28f0811b8bb4',
      change:
        '【T-06D-E1 演进】厘清旧回合收尾、排队新输入与后台子任务回报的跨恢复时间线：shutdown 保留 claim/Job 供重启优先 `Continue` 恢复旧回合，`settle()` 按 `pendingWake` 门铃与 `SessionInbox.boundary` 隔离 steer/control 与 queued input，`subagentReport.prepare` + 事务 `publishTerminal` 保证回报不丢、不重、无空回报。',
    },
  ],
  engineeringChecklist: [
    '给每个会话的 Agent 循环加一个“门铃（pendingWake）”状态位：在 `drain` 退出与转入空闲之间若门铃响了必须循环重排，彻底消除“消息刚到却没人唤醒”的竞态。',
    '把用户中途插话/子代理回报（`steer`）和排队新任务（`input`）拆开建模，前者在工具步间即可注入，后者等到回合空闲才消费。',
    '让事件落盘与状态表投影共享同一个数据库事务，杜绝“库写了但前端没收到事件”或“事件发了但落盘回滚”的状态撕裂。',
    'SSE / WebSocket 推送必须给每个客户端设独立有界队列并在溢出时精准断开慢连接，同时跨订阅者复用单次 JSON 序列化结果降低 CPU 开销。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks', 'full-nano-codex'],
  relatedArticleIds: ['openai-unlocking-codex', 'openai-unrolling-codex'],
};

export default teardown;
