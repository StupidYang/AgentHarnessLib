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
  title: 'openai/codex 多 Agent 协作：派出去一堆子代理，怎么防失控、防越权、防爆内存？',
  subtitle: '看 Codex 如何用“取消必回收 + 权限只减不增 + 休眠信箱 + 共享预算”管住大规模并发子任务',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '派一个子 Agent 很容易，但同时派十几个时很快会踩满坑：用户按取消后子任务还在后台烧钱、子任务权限比父任务还大、内存撑爆、消息乱序。Codex 的控制面把这四个坑全用确定性机制封死了。',
  keyFindings: [
    '**派到一半取消，绝不留“幽灵子任务”**：子代理完全就绪前由自动清理守卫（`PendingSpawn`）托管——中途出错或用户按 Ctrl+C，自动停掉子线程、清理半成品记录并关闭关系边，不让孤儿子任务在后台偷偷烧 Token。',
    '**权限只能越派越小，绝不借壳提权**：子代理权限强制取「父权限 ∩ 角色权限」的交集；并且把**环境资源授权**和**并发名额上限**拆成两条独立红线，休眠冷恢复时也只认该子代理自己的原授权，不借用唤醒者的权限。',
    '**空闲子代理可休眠省内存，消息进信箱不乱序**：同时跑很多子代理时，空闲的会被换出释放内存，发给它的消息先存进异步信箱（`Mailboxes`），退回的旧消息插回队头保证因果顺序不乱，父子共用同一本总预算账本。',
  ],
  storyGuide: {
    scenario:
      '面对一个大需求，主 **Codex** 会像项目经理一样，同时派出去好几个子代理（Subagent）——一个查日志、一个改前端、一个补单测，干完再把结果汇总回来。',
    problem:
      '同时派十几个子代理时，很快就会出现四个经典事故：用户中途按 Ctrl+C 后子任务还在后台偷偷烧 Token；子代理拿到了比父代理还大的权限；全驻留内存直接撑爆；消息先后顺序乱套。',
    options: [
      {
        name: '方案 A：直接起一堆独立协程/进程',
        how: '每次派活直接 `spawn` 一个新 Agent 线程，各自管各自的权限和内存。',
        pros: '代码极简，几行就能跑起来。',
        cons: '取消时极易漏杀产生幽灵任务，权限容易越界，并发一多内存和费用瞬间失控。',
      },
      {
        name: '方案 B：所有子任务串行排队跑',
        how: '同一时间只允许跑一个子代理，做完一个再起下一个。',
        pros: '资源和顺序绝对可控，不会打架。',
        cons: '完全丧失多 Agent 并行提速的价值，复杂任务耗成龟速。',
      },
      {
        name: '方案 C：集中控制面 + 自动清理守卫 + 权限交集 + 休眠信箱',
        how: '用 `LocalAgentControl` 统一管派生、取消清理、父子权限交集、空闲换出和共享预算。',
        pros: '高并发提速的同时，取消零泄漏、权限只减不增、内存和总花费严格封顶。',
        cons: '控制面状态机更复杂，需要维护休眠唤醒与消息信箱顺序。',
        chosen: true,
      },
    ],
    whyThis:
      '多 Agent 一旦进入生产环境，**防失控**比**能派活**重要十倍。Codex 用 Rust 的确定性资源管理（RAII 守卫 + 权限交集 + 信箱）把“并发提速”和“绝对可控”同时拿到手。',
    solutionSteps: [
      '**派生期套上 `PendingSpawn` 守卫**：子代理就绪前一旦出错或用户取消，守卫自动停线程、清记录、关关系边，杜绝幽灵任务。',
      '**权限强制取交集**：子代理权限 = `父权限 ∩ 角色权限`，只减不增；休眠冷恢复时也只认原授权，绝不借唤醒者提权。',
      '**空闲休眠 + 保序信箱**：并发一多就把闲着的子代理换出省内存，消息进异步 `Mailboxes` 且退回消息插回队头保顺序。',
      '**全树共享同一本预算账**：父子共用 Token 与并发名额上限，防止子代理递归派生把额度烧穿。',
    ],
  },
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
    {
      id: 'codex-exec-launch-flags',
      commitSha: '809ed3d5e4d4a83158cde1f4383e173df01fb9bd',
      path: 'codex-rs/exec/src/launch_flags.rs',
      symbol: 'ExecLaunchFlags',
      lines: [7, 40],
      role: '演进（809ed3d5）：定义仅用于新建本地 `codex exec` 会话的子代理启动参数（`--subagents` / `--no-subagents`），通过 `apply_launch_flags()` 转为 `agents.enabled` 覆盖并拒绝 `resume`/`fork`/`review`/`--remote`/`--cloud`。',
    },
    {
      id: 'test-codex-exec-launch-flags',
      commitSha: '809ed3d5e4d4a83158cde1f4383e173df01fb9bd',
      path: 'codex-rs/exec/src/cli_tests.rs',
      symbol: 'subagent_flags_require_a_fresh_local_exec_prompt',
      lines: [170, 200],
      role: '演进（809ed3d5）：对照本地新会话参数按最后出现标志生效，以及 `resume`/`fork`/`review`/`--remote`/`--cloud` 传入子代理开关时直接报错拒绝。',
    },
    {
      id: 'codex-reasoning-effort-pin',
      commitSha: '97e38a422d6c5eb733f07b22487090cb354bcf98',
      path: 'codex-rs/core/src/session/reasoning_effort.rs',
      symbol: 'record_reasoning_effort_override',
      lines: [39, 95],
      role: '演进（97e38a42）：比较待写档位与历史可信 `ConfigurationUpdate` / 首次请求基线 `reasoning_effort_pin`，当派生线程继承相同推理档位时跳过冗余更新写入。',
    },
    {
      id: 'test-codex-inherited-effort',
      commitSha: '97e38a422d6c5eb733f07b22487090cb354bcf98',
      path: 'codex-rs/core/tests/suite/agent_control_tests.rs',
      symbol: 'override_builder',
      lines: [695, 730],
      role: '演进（97e38a42）：对照派生线程继承相同推理档位与显式覆盖不同档位时的配置更新事件与请求体。',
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
      heading: '1. 刚派出一半被按了 Ctrl+C 怎么办？自动兜底不留“幽灵子任务”',
      body: [
        '做多 Agent 最头疼的幽灵 Bug 就是：主 Agent 刚把子任务拉起来一半，用户取消了操作，结果子任务还在后台悄咪咪调大模型烧钱，或者数据库里永远多出一条“运行中”的死记录。',
        'Codex 用 Rust 的自动析构守卫（`PendingSpawn`）兜住了整个启动期：只要子代理还没彻底交接成功，不管中途是报错还是被取消，守卫都会自动在后台收尾——停掉子线程、删掉未提交数据，并且**等“开始边”真正写完后再把它标成“已关闭”**，防止数据库里先写关闭、后写打开导致乱序。',
      ],
    },
    {
      heading: '2. 权限收口与懒恢复：重启不卡顿，派生不越权',
      body: [
        '为了不让子代理变成安全漏洞，也不让重启恢复时把几十个历史子代理一次性全加载卡死机器，Codex 立了三条规矩：',
      ],
      bullets: [
        '**权限取交集**：子代理能干的事永远是“父代理允许的 ∩ 自己角色允许的”。父代理本来没联网权限，就算派了一个“研究员”角色，子代理也绝对连不上网。',
        '**消息自带“谁发的”身份证**：跨代理发消息时，内容和发送者上下文在类型层面绑死，杜绝日志或路由层收到来路不明的孤儿消息。',
        '**重启只先恢复花名册**：恢复持久会话时，只按图谱顺序把子代理的名字和路径占位读出来，不急着加载它们的完整对话历史，用到谁再唤醒谁。',
      ],
    },
    {
      heading: '3. 子代理太多撑爆内存？空闲就“休眠换出”，消息先放信箱',
      body: [
        '复杂任务一跑就是十几个子代理，全常驻内存谁都受不了。Codex 允许把空闲的子代理暂时换出内存，发给它的消息先放进异步信箱（`Mailboxes`）。',
        '这里有两个非常老道的并发细节：如果一个子代理被换出时手里还有没看完的旧消息，退回信箱时会**插回队头**，不让新消息插队打乱顺序；删除或关闭信箱时，先把数据从锁里拿出来、释放锁再销毁，防止析构时重入锁死锁。同时，所有父子代理共用同一本全局预算账本（`rollout_budget`），避免子代理无限裂变把账单刷爆。',
      ],
    },
    {
      heading: '4. 2026.12 新拆分的两条边界：环境授权 vs 并发名额',
      body: [
        '在实际多任务场景里，“子代理能访问哪个运行环境”和“最多同时能开几个子代理”是两回事，Codex 在 2026 年 12 月把它们彻底解耦（详情见底部演进日志）：',
      ],
      bullets: [
        '**三态环境授权**：派子代理时可明确选三种授权——默认继承父环境、只给单个指定环境、或者**显式给空（彻底不给环境访问权）**，而且再往下派孙任务也会继续遵守。被休眠的子代理如果被兄弟代理唤醒，系统会先清空唤醒者带来的环境配置，只还原这个子代理自己休眠前保存的原授权，绝不串权。',
        '**动态调低并发上限，必须把“正在启动中的名额”也算进去**：驻留管理器在同一把锁里同时记着“已加载的（含空闲）+ 正在启动预留中的”两类槽位。运行时想临时把并发上限调低，只要新上限小于这两者之和就会直接拒绝，避免把半路正在启动的子任务挤爆配额。',
        '**委派/定时回合的“开场项”识别（`#67995` `29c1cba`）**：子代理委派（`<codex_delegation>`）或定时自动化（`automation_run` / `automation_update` / `<heartbeat>`）往往以一条工具输出作为开场；旧摘要只找第一条 `UserMessage`，会导致后续人类中途插话（steering）反客为主变成“开场提示”。现在 `TurnItemsView::Summary` 先跳过开头的压缩项，用 `is_delivered_prompt()` 识别合法委派/定时开场（否则回退第一条 `UserMessage`），且 `TurnCache` 在发布回合元数据前会核对存储历史中该 `prompt_id` 确实存在，确保实时与持久化摘要认同一个开场项，后续插话老实记为 steer。',
      ],
    },
    {
      heading: '5. 2026.12 演进（809ed3d5）：`codex exec` 新建线程 vs 恢复旧线程，子代理开关为何不通用？',
      body: [
        '在 `codex-rs/exec/src/launch_flags.rs` 中，Codex 为本地新建的 `codex exec` 会话引入了 `ExecLaunchFlags`（`--subagents` / `--no-subagents`），按最后一个标志覆盖生成 `agents.enabled=true|false`。但恢复旧线程（`exec resume`）、分叉（`fork`）、评审（`review`）以及 `--remote` / `--cloud` 入口均会直接拒绝这类启动专用开关（`subagent_flags_require_a_fresh_local_exec_prompt`），防止在已有历史和工具声明的旧会话上临时改写子代理工具集导致前后不一致（静态核验，未验证远程或云端入口）。',
      ],
      evidence: ['codex-exec-launch-flags', 'test-codex-exec-launch-flags'],
    },
    {
      heading: '6. 2026.12 演进（97e38a42）：派生线程继承相同推理档位，为什么不必再写一条更新？',
      body: [
        '在 `codex-rs/core/src/session/reasoning_effort.rs` 的 `record_reasoning_effort_override()`（L39-95）中，为了保护提示词前缀与缓存稳定性，Codex 区分了“继承同一推理档位”与“发生实际档位变更”：先检查继承历史中最近一条可信的 `ResponseItem::ConfigurationUpdate { reasoning }` 以及当前模型基线 `reasoning_effort_pin`；如果派生子线程指定的推理档位与既定基线完全一致（`should_skip == true`），直接跳过写入新的 `ConfigurationUpdate`；只有档位真正变化时才追加配置更新项（`agent_control_tests.rs` 覆写对照测试静态核验，不外推其它派生方式）。',
      ],
      evidence: ['codex-reasoning-effort-pin', 'test-codex-inherited-effort'],
    },
  ],
  verification: {
    input: '固定提交 `809ed3d5`（`launch_flags.rs` / `cli_tests.rs`）与 `97e38a42`（`reasoning_effort.rs` / `agent_control_tests.rs`）。',
    assertion: '`--subagents`/`--no-subagents` 仅适用于新建本地 exec 会话并在 resume/fork/review/remote/cloud 拒绝；派生线程继承相同推理档位时不重复写 `ConfigurationUpdate`。',
    result: '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地 `cargo test`，未验证远程或云端入口以及其它派生路径。',
  },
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
    {
      date: '2026.12.15',
      ref: 'PR #67995 (29c1cba)',
      url: 'https://github.com/openai/codex/pull/67995',
      change:
        '【T-03-E2 演进】`TurnItemsView::Summary` 与 `TurnCache` 跳过开头压缩项后优先以 `is_delivered_prompt()` 识别委派/定时开场（否则回退首条 `UserMessage`），并在发布回合元数据前向存储历史确认该 `prompt_id` 存在，保证实时与存储摘要一致、后续用户插话准确记为 steer。',
    },
    {
      date: '2026.12.16',
      ref: '809ed3d5',
      url: 'https://github.com/openai/codex/commit/809ed3d5e4d4a83158cde1f4383e173df01fb9bd',
      change:
        '【T-03-E3 演进】`ExecLaunchFlags` 限定 `--subagents`/`--no-subagents` 仅适用于新建本地 `codex exec` 会话，在 `resume`/`fork`/`review`/`--remote`/`--cloud` 入口显式报错拒绝（静态核验，未运行 cargo test）。',
    },
    {
      date: '2026.12.17',
      ref: '97e38a42',
      url: 'https://github.com/openai/codex/commit/97e38a422d6c5eb733f07b22487090cb354bcf98',
      change:
        '【T-03-E4 演进】`record_reasoning_effort_override()` 对照继承历史与 `reasoning_effort_pin`，派生线程继承相同推理档位时不重复写入 `ConfigurationUpdate`，仅在实际档位变化时追加（静态核验，未运行 cargo test）。',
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
