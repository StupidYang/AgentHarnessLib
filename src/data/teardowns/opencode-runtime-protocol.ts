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
  title: 'anomalyco/opencode 运行时内核：多端同时发消息、中途插话和重启恢复怎么不打架？',
  subtitle: '看 OpenCode 如何用“门铃防漏唤醒 + 三级收件箱 + 事务事件总线 + 慢连接熔断”稳住并发执行',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '当命令行、桌面端、网页端和后台子代理同时往同一个对话塞消息时，最容易出现“两条循环把历史写花”“消息刚到却没人唤醒”或“一个卡死的网页拖垮整个后台”。OpenCode 用门铃协调器 + 三级收件箱 + 事务事件总线把这些并发坑全部抹平。',
  keyFindings: [
    '**每个会话只跑一条主循环，靠“门铃”防漏唤醒**：同一会话绝不并发跑两条执行流；如果新消息刚好在上一轮刚准备下班的瞬间到达，门铃状态位（`pendingWake`）会把它留下来顺手接力跑完，永不睡死。',
    '**消息分三档进场，该插队的插队、该排队的排队**：用户中途纠偏或子代理汇报走 `steer`（工具步之间就能插进来看）；`/compact` 等控制命令走 `control`；普通新提问走 `input`（等当前回合彻底闲下来再消费）。',
    '**落库和发事件绑在同一个事务，慢网页单独踢掉**：事件和状态更新同事务提交，要么全成要么全回滚；给每个 SSE 订阅端配 4,096 条有界队列，谁卡死了单独断开它，绝不拖慢其他客户端。',
  ],
  storyGuide: {
    scenario:
      '你同时开着 **OpenCode** 的命令行、桌面端和网页端看同一个对话：AI 正在跑工具，你突然在网页端插了一句“别改这个文件”，同时后台一个子代理也正好跑完发回汇报。',
    problem:
      '多端并发往同一个会话塞消息时，极容易把对话历史写花；如果一条消息刚好在 AI “准备下班”的毫秒间隙到达，还可能没人处理直接睡死；或者一个卡死的网页标签把整个后台事件流拖垮。',
    options: [
      {
        name: '方案 A：来一条消息就直接起一条处理协程',
        how: '每个请求各自读写会话并直接调模型。',
        pros: '无协调层，写起来快。',
        cons: '两条模型循环同时改同一份历史，状态瞬间错乱。',
      },
      {
        name: '方案 B：所有消息一律排队，等当前回合彻底结束再看',
        how: '在当前回复完全结束前，不接收任何插话和汇报。',
        pros: '不会并发写花。',
        cons: 'AI 跑偏了你没法中途纠偏，只能强杀重试，白白浪费前面步骤。',
      },
      {
        name: '方案 C：单会话门铃循环 + 三级收件箱 + 事务事件总线',
        how: '每个会话只跑一条主循环，靠“门铃”防漏唤醒；消息分插队/控制/排队三档；事件和落库同事务且慢连接独立熔断。',
        pros: '绝不并发写花、永不漏唤醒、支持丝滑中途插话、单个慢网页拖不垮全局。',
        cons: '需要把协调器、持久化收件箱和数据库事务总线拧成一套完整内核。',
        chosen: true,
      },
    ],
    whyThis:
      '多端实时协作的 Agent 本质上是一个**小型并发消息服务器**。OpenCode 把单会话串行化、分层收件箱和慢客户端隔离做成底层基础设施，上层所有端都能直接享受稳定体验。',
    solutionSteps: [
      '**门铃机制（`SessionRunCoordinator`）**：每个会话只允许一条主循环运行；结算瞬间来了新消息会按响 `pendingWake` 门铃，顺手接力跑完不睡死。',
      '**三级持久化收件箱（`SessionInbox`）**：中途纠偏与子代理回报走 `steer`（工具步之间就能插队看），控制命令走 `control`，普通新提问走 `input` 等空闲消费。',
      '**事务事件总线（`Bus`）**：数据库写入和事件发布绑在同一个事务里，提交成功才推送，绝不广播“假状态”。',
      '**慢客户端独立熔断**：每个 SSE 订阅端配 4,096 条有界队列，卡死的网页单独断开，绝不连累其他端。',
    ],
  },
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
    {
      id: 'opencode-codemode-run-format',
      commitSha: '987c5a30be0c2370c53108929d0ba5978d6e4a1e',
      path: 'packages/core/src/codemode/tool.ts',
      symbol: 'RUN_STATE_FORMAT',
      lines: [363, 445],
      role: '演进（987c5a30）：以持久化运行格式指纹 `RUN_STATE_FORMAT = "run-state/1"` 与底层引擎字节兼容性替代宿主版本号比对，仅在格式或引擎不兼容时丢弃快照。',
    },
    {
      id: 'test-opencode-codemode-format',
      commitSha: '987c5a30be0c2370c53108929d0ba5978d6e4a1e',
      path: 'packages/core/test/durable-tool-restart.test.ts',
      symbol: 'discards a snapshot in another run state format',
      lines: [1405, 1430],
      role: '演进（987c5a30）：验证当快照携带旧版宿主版本号（如 `"1.0.0"`）而非当前 `RUN_STATE_FORMAT` 时丢弃快照并只报告一次脚本中断；同格式跨宿主升级可继续续跑。',
    },
    {
      id: 'opencode-codemode-llm-isolation',
      commitSha: '6d62256fea729ba16f4ed403871fdc3ce8557eb3',
      path: 'packages/core/src/tool/plugin/codemode-agents.ts',
      symbol: 'Plugin',
      lines: [55, 95],
      role: '演进（T-06D-E5）：Code Mode 内发起的多次 `llm` 调用相互独立，不共享前一次调用或父会话的对话历史。',
    },
    {
      id: 'test-opencode-codemode-llm-isolation',
      commitSha: '6d62256fea729ba16f4ed403871fdc3ce8557eb3',
      path: 'packages/core/test/codemode-agents-e2e.test.ts',
      symbol: 'SubagentTool',
      lines: [1, 40],
      role: 'Code Mode 端到端测试：对照带 `system` 与不带 `system` 的两次 `llm` 调用，验证 provider 请求历史不含前一次调用或父会话内容。',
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
      heading: '1. “门铃协调器”：怎么保证一个会话绝不跑双份，也绝不漏掉新消息？',
      body: [
        '做多端 Agent 后台时，最经典的两个并发事故是：**同时启动两条循环把对话写乱**，或者**主循环刚查完队列说“没活了”准备睡觉，下一毫秒新消息到了，结果永远没人叫醒它**。',
        'OpenCode 的协调器（`SessionRunCoordinator`）给每个会话只发一张“执行通行证”加一个“门铃（`pendingWake`）”：正在干活时有新消息来，不去另起循环，而是按响门铃；本轮收尾退出前看一眼门铃，只要响过就立刻接力开下一棒。用户点中断时立刻返回，但清理期间新发进来的消息会被当成新意图保留下来继续跑。',
      ],
    },
    {
      heading: '2. 为什么收件箱要分三档？插话、命令、新任务不能混在一起',
      body: [
        '不是所有发进来的消息都该立刻打断模型。`SessionInbox` 把进入会话的消息清清楚楚分成三档：',
      ],
      bullets: [
        '**`steer`（中途插话 / 子代理汇报）**：模型还在连续调工具时，步骤间隙就能插进去看，及时纠偏。',
        '**`control`（控制命令）**：比如手动触发压缩 `/compact`，可以在队头优先处理，不顺带放行后面排队的普通新提问。',
        '**`input`（普通新任务）**：老老实实排队，等当前这一轮彻底干完闲下来再消费；而且网络超时重试同一条消息 ID 时，系统会跨待消费表和历史表自动去重，绝不重复执行。',
      ],
    },
    {
      heading: '3. 事务总线 + 防拖垮的 SSE 推送 + 重启跨回合衔接',
      body: [
        '在事件同步和崩溃恢复这两个最容易掉链子的地方，OpenCode 的做法非常干净（2026.12 演进详情见底部日志）：',
      ],
      bullets: [
        '**落库和发事件绑死**：写事件表和更新业务状态在同一个 SQLite 事务里完成，绝不出现“库写了但前端没收到”或“前端收到了但落库回滚”。',
        '**单次序列化 + 踢掉慢连接**：多个网页标签同时看一个会话时，每条事件只做一次 `JSON.stringify` 大家共用；如果某个标签卡死导致它的 4,096 条队列满了，直接断开这个慢连接，不连累其他人。',
        '**重启先续旧回合，再按门铃吃排队消息**：服务正常关机/重启时保留当前回合的运行占位，起来后先接续未完结的旧回合，绝不让排队的新消息抢跑；收尾瞬间才按门铃交接新输入，后台子任务则经事务 Outbox 原子回报，做到不丢、不重、无空回报。',
      ],
    },
    {
      heading: '4. 2026.12 演进：游标缺失续号防撞、Job 代际防误唤醒与 `wait` 仅响应 steer',
      body: [
        '2026 年 12 月中旬 OpenCode 补齐了三处高并发边界（`#70879`、`#70870`、`#70517`，基于固定提交源码与单测核验）：',
      ],
      bullets: [
        '**会话游标缺失或落后时，本地写绝不重用投影已占序号（`#70879` `eac7d31`）**：本地写入计算下一序号时，`latestSequence()` 在单条 SQL 里取 `EventSequenceTable.seq`、`EventTable.seq`、`SessionMessageTable.seq` 与 `SessionInboxTable.enqueued_seq` 四者最大值——即使事件留存关闭或游标表缺失/倒退，本地新事件（含批发布）也绝不覆盖已有消息或待消费 Inbox 序号；而**外部重放**仍严格按 `EventSequenceTable` 的真实游标校验。',
        '**旧代等待者取消清理，绝不能误解新代同名任务的阻塞（`#70870` `17fdf61`）**：如果旧 Job 被取消、紧接着以相同 `id` 启动了替代 Job，`Job.removeBlock(input, generation)` 会比对 `job.scope === generation`——旧代 waiter 退出时的清理只作用于自己那一代，绝不会把新代替代任务的阻塞计数误减掉。',
        '**`wait` 工具只被用户 `steer` 打断，普通排队输入老实等到空闲（`#70517` `72b4786`）**：旧版只要收件箱里有任意用户消息就立刻唤醒 `wait`，导致排在后面的普通新提问反复打断等待。现在 `wait.ts` 严格区分 `delivery === "steer"` 与 `"queue"`，并监听 `InboxDeliveryChanged`——普通排队提示留在队列里等空闲，只有显式 `steer` 或被提升为 `steer` 的消息才打断 `wait`。',
      ],
    },
    {
      heading: '5. 2026.12 演进（987c5a30）：升级 OpenCode 后，暂停中的 Code Mode 脚本还能继续吗？',
      body: [
        '过去 Code Mode 持久化快照把 OpenCode 宿主版本号当成指纹，导致哪怕只做了一次小版本热升级，所有暂停中的脚本也会被迫作废。提交 `987c5a30` 在 `packages/core/src/codemode/tool.ts` 中改为比对显式运行状态格式 `RUN_STATE_FORMAT = "run-state/1"` 以及底层 `psychoscript` 引擎构建的字节相容性（`SnapshotError`）。',
        '只要升级前后 `RUN_STATE_FORMAT` 与引擎保持兼容，新进程就可以无缝接手并恢复暂停中的 Code Mode 脚本；一旦格式指纹变化（例如遇到旧版写着 `"1.0.0"` 的快照，`durable-tool-restart.test.ts` L1405-1430），运行时会丢弃该不兼容快照、清理关联状态并向会话只报告一次脚本中断（静态核验，不外推任意跨大版本升级）。',
      ],
      evidence: ['opencode-codemode-run-format', 'test-opencode-codemode-format'],
    },
    {
      heading: '6. 2026.12 演进（T-06D-E5）：Code Mode 的两次 `llm` 调用为何不应共享会话历史？',
      body: [
        '延续 Code Mode 路径，在脚本中连续发起多次 `llm` 辅助调用时，如果底层把它们挂在同一条持久会话上，第二次调用就会意外带着第一次调用或父会话的上下文。提交 `6d62256f` 在 `codemode-agents.ts` 与 `codemode-agents-e2e.test.ts` 中分别验证带 `system` 与不带 `system` 的两次调用：发往 provider 的请求与历史彼此隔离，既不混入前一次 `llm` 调用也不混入父会话历史（静态核验）。',
      ],
      evidence: ['opencode-codemode-llm-isolation', 'test-opencode-codemode-llm-isolation'],
    },
  ],
  verification: {
    input: '固定提交 `987c5a30` 的 `codemode/tool.ts` 与 `durable-tool-restart.test.ts`：对照同格式跨宿主升级与旧版版本号快照。',
    assertion: '按 `RUN_STATE_FORMAT = "run-state/1"` 与底层引擎相容性判定续跑，格式不兼容时丢弃快照并仅报告一次中断。',
    result: '本轮未在本地运行 OpenCode 测试套件；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地测试，不外推任意跨大版本升级。',
  },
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
    {
      date: '2026.12.15',
      ref: 'PR #70879 / #70870 / #70517',
      url: 'https://github.com/anomalyco/opencode/pull/70879',
      change:
        '【T-06D-E2/E3 演进】`latestSequence()` 联合查询游标/事件/消息/Inbox 四表最大值防游标缺失或落后时本地续号撞投影，外部重放仍按真实游标校验（#70879）；`Job.removeBlock` 按 `generation`（`job.scope`）隔离防旧代取消清理误解新代同名任务阻塞（#70870）；`WaitTool` 仅响应 `delivery === "steer"`（含动态提升）而不被普通 `queue` 输入反复打断（#70517）。',
    },
    {
      date: '2026.12.16',
      ref: '987c5a30',
      url: 'https://github.com/anomalyco/opencode/commit/987c5a30be0c2370c53108929d0ba5978d6e4a1e',
      change:
        '【T-06D-E4 演进】Code Mode 持久化快照改由 `RUN_STATE_FORMAT = "run-state/1"` 与 `psychoscript` 引擎相容性判定，同格式宿主升级可续跑，格式变化则丢弃快照并仅报告一次中断（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.20',
      ref: '6d62256',
      url: 'https://github.com/anomalyco/opencode/commit/6d62256fea729ba16f4ed403871fdc3ce8557eb3',
      change:
        '【T-06D-E5 演进】`codemode-agents.ts` 保证 Code Mode 内带/不带 `system` 的两次 `llm` 调用互不共享前一次调用或父会话历史（静态核验）。',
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
