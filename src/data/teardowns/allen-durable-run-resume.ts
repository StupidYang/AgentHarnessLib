import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'allen-durable-run-resume',
  repo: 'National-Compute/allen',
  repoUrl: 'https://github.com/National-Compute/allen',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '31d4671ebf9996b51d8d3a9dee386767b7b6d068',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'Allen 怎么在执行器半路崩溃后安全接盘，还绝不重复扣款或漏跑工具？',
  subtitle: '拆解 National-Compute/allen：遇到结果不明的外部操作宁可停机等对账、同批 A/B 只存了 A 怎么续跑，以及 8 级纯函数状态机',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '后台跑着一个长程 Agent，执行器突然崩溃重启，新副本接手后最怕两件事：一是上一个副本刚发完外部扣款/邮件请求就挂了，你盲目重跑酿成重复扣款；二是同一批工具调用 A、B 只存了 A 的结果，你光看“最后一条是工具结果”就抢跑下一轮模型把 B 给漏了。Rust 引擎 Allen 用“未知副作用先停机 + 按未闭集合四路分流 + 租约屏障防脑裂”把崩溃续跑做成了严谨的分布式状态机。',
  keyFindings: [
    '**只要有“结果不明”的外部操作，接盘副本立刻停机等对账**：新副本抢回过期租约后，第一步先查外部效应表——哪怕只存在一条状态为 `Unknown` 或 `Claimed`（可能已执行但回执丢了）的操作，立刻 **Fail-Closed 停机报错**，绝不盲目重发。Allen 坦诚地承认：租约只能防双活写库，绝不能保证外部 API 恰好执行一次。',
    '**续跑不是“看最后一条是不是工具结果”，而是算整批“还有谁没交卷”**：假设上一轮同批调了 A 和 B，崩溃前只存了 A 的 `ToolResult`（末尾确实是 `ToolResult`），Allen 会算出未闭合集合 `[B]`：只要 B 没留未知效应，就**只补跑 B**（不重发 A，也不跳过 B 抢跑下一轮模型）；只有整批工具全交卷了（或末尾是用户消息），才进下一轮模型；如果末尾已是完整答复且过了终检，直接 **0 模型调用**结算完成。',
    '**全链路 `OwnerFence` 防旧副本诈尸 + 8 级纯函数仲裁**：接盘时会把模型配置、工具白名单、已花费用和安全污点标记一起还原（防重启“洗白”）；每次提交步骤都验 `OwnerFence`，旧副本诈尸立刻被拒；取消、硬预算、超时、人工挂起、软停总结轮（最多给 1 次）由纯函数 `decide_next_step()` 按 8 级严格优先级裁决。',
  ],
  storyGuide: {
    scenario:
      '**Allen** 是用 Rust 写的分布式持久 Agent 执行引擎。想象一个要跑半小时、会调用外部支付或发邮件接口的后台任务，跑到第 12 步时机器突然断电重启，另一台机器抢回租约准备接盘续跑。',
    problem:
      '崩溃接盘最容易酿成两类大事故：第一，上一台机器刚发出外部扣款请求、还没写回执就崩了，你盲目重跑会**重复扣款**；第二，同一批调了工具 A 和 B，崩溃前只存了 A 的结果，你光看“最后一条是工具结果”就直接进下一轮模型，把 **B 给漏跑了**。',
    options: [
      {
        name: '方案 A：崩溃后整轮从头重跑',
        how: '新机器拿到租约后，把上一轮没走完的步骤全部重新执行一遍。',
        pros: '恢复逻辑极简。',
        cons: '已经执行过的外部副作用会被重复触发（重复扣款/重复发邮件）。',
      },
      {
        name: '方案 B：只看日志最后一条类型决定下一步',
        how: '最后一条是 `ToolResult` 就进下一轮模型，是 `AssistantTurn` 就跑工具。',
        pros: '看起来很直观。',
        cons: '同批 A、B 只存了 A 的结果时，末尾确实是 `ToolResult`，会直接漏掉 B 或错误重发。',
      },
      {
        name: '方案 C：未知副作用先停机 + 算整批未闭合集合四路分流 + `OwnerFence` 屏障',
        how: '先查外部效应表有 `Unknown`/`Claimed` 立刻停机等对账；无未知效应再算整批还有谁没交卷，缺谁补谁；全链路验 `OwnerFence` 防旧副本诈尸。',
        pros: '绝不重复触发结果不明的外部副作用、绝不漏跑同批缺失工具、旧副本苏醒也写不花库。',
        cons: '需要独立的外部效应状态表，且遇 `Unknown` 效应时必须人工或外部系统对账才能恢复。',
        chosen: true,
      },
    ],
    whyThis:
      '分布式系统里有一条铁律：**租约只能防双活写数据库，绝不能保证外部第三方 API 恰好执行一次**。Allen 宁可遇到不明状态立刻停机，也绝不拿用户的真实外部副作用去赌。',
    solutionSteps: [
      '**第一步先查外部效应表**：只要存在 `Unknown` 或 `Claimed` 效应（例如 B 可能已成功但回执丢了），立刻 **Fail-Closed 停机报错**，绝不重发 B。',
      '**完整还原安全与预算状态**：连同模型、工具白名单、已花费用和 `tainted_by_untrusted_input` 安全污点一起水合，防重启“洗白”。',
      '**按整批“未闭合集合”四路分流**：同批 A、B 只存了 A 且 B 无未知效应时，只补跑缺失的 B；整批全齐才进下一轮模型；末尾已是完整答复且过终检则 0 模型调用直接完成。',
      '**`OwnerFence` + 8 级纯函数 `turn_fsm`**：每次写库验屏障防旧副本诈尸，取消/预算/超时/软停单次总结轮由纯函数按 8 级优先级确定性裁决。',
    ],
  },
  sourceFiles: [
    {
      path: 'crates/allen-runtime/src/loop_engine/resume.rs',
      symbol: 'SessionRuntime::resume_from_store / spawn_lease_heartbeat',
      role: '崩溃接管主入口：加载已提交分支与花费、`Unknown`/`Claimed` 效应 Fail-Closed 门禁、状态水合与四路径尾部恢复调度',
    },
    {
      path: 'crates/allen-runtime/src/loop_engine/helpers.rs',
      symbol: 'trailing_unresolved_tool_calls_with_args / latest_substantive_tail',
      role: '按批次追踪最新 `AssistantTurn` 中尚未收到对应 `ToolResult` 的缺失 `ToolCall` 集合，防止部分结果落盘时误跳下一轮模型',
    },
    {
      path: 'crates/allen-runtime/src/turn_fsm.rs',
      symbol: 'decide_next_step / TurnPhase / TurnStopReason / TurnDecision / FinalTurnState',
      role: '纯函数确定性回合状态机：8 级严格优先级仲裁取消、硬预算、软停单次总结轮、空回复重启与人工挂起',
    },
    {
      path: 'crates/allen-runtime/src/loop_engine/commit.rs',
      symbol: 'commit_step',
      role: '带 `OwnerFence` 校验的步进事务提交层，被新副本接管后拒绝旧副本迟到写入',
    },
  ],
  diagramTitle: 'National-Compute/allen · 租约接管与四路径尾部持久续跑状态机（commit 31d4671）',
  diagramCaption:
    '新副本接管过期租约后，先用 Unknown/Claimed 效应门禁拦住结果不明的外部操作，再根据已提交日志尾部精确续接，全程由 OwnerFence 与 8 级确定性 Turn FSM 护航。',
  diagramSvg: `<svg viewBox="0 0 820 330" width="820" height="330" role="img" aria-label="Allen 持久续跑四路径与 Unknown 效应 Fail-Closed 状态机">
  <defs>
    <marker id="al-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="al-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="al-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="302" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">National-Compute/allen · Lease Takeover + Fail-Closed Effect Gate + 4-Path Tail Resume</text>

  <!-- Step 1: Load & Effect Gate -->
  <rect x="34" y="58" width="218" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 租约接管与效应门禁</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">load_branch + sum_run_spend</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">查 Unknown / Claimed 效应</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">水合模型/花费/工具/污点态</text>
  <text x="143" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">启动后台 LeaseHeartbeat</text>

  <line x1="252" y1="100" x2="292" y2="86" stroke="var(--warn-text)" stroke-width="2" marker-end="url(#al-warn)" />
  <line x1="252" y1="136" x2="292" y2="148" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#al-ok)" />

  <!-- Path A: Stop -->
  <rect x="294" y="56" width="228" height="58" rx="9" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="408" y="78" text-anchor="middle" fill="var(--warn-text)" font-size="12" font-weight="800">路径 1：存在 Unknown/Claimed 效应</text>
  <text x="408" y="98" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">Fail-Closed 停机等对账，绝不重发 B</text>

  <!-- Path B/C/D: Safe Resume -->
  <rect x="294" y="124" width="228" height="60" rx="9" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="408" y="145" text-anchor="middle" fill="var(--ok-text)" font-size="12" font-weight="800">路径 2–4：零未知效应 → 算未闭集合</text>
  <text x="408" y="164" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">trailing_unresolved_tool_calls_with_args</text>

  <line x1="522" y1="154" x2="550" y2="154" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#al-ok)" />

  <!-- Right: 3 Resume Actions -->
  <rect x="556" y="56" width="230" height="128" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="671" y="78" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">按未闭 ToolCall 集合精确分流</text>
  <text x="568" y="100" fill="var(--text-secondary)" font-size="10.5">• 未闭非空(如存A缺B) → 仅补跑缺失项</text>
  <text x="568" y="120" fill="var(--text-secondary)" font-size="10.5">• 未闭空+完整答复过终检 → 0模型结算</text>
  <text x="568" y="140" fill="var(--text-secondary)" font-size="10.5">• 未闭空(User/本批全齐) → 进下轮模型</text>
  <text x="568" y="162" fill="var(--text-muted)" font-size="10">全步验 OwnerFence (StaleFence)</text>

  <!-- Bottom: 8-Level Deterministic Turn FSM -->
  <rect x="34" y="202" width="752" height="94" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="226" fill="var(--text)" font-size="12.5" font-weight="700">纯函数 8 级确定性步进仲裁（turn_fsm::decide_next_step）</text>
  <text x="52" y="248" fill="var(--text-secondary)" font-size="11.5">1. Cancelled &gt; 2. HardBudgetLimit &gt; 3. WallClockLimit &gt; 4. ParkForHuman &gt; 5. 首轮空回复重试</text>
  <text x="52" y="268" fill="var(--text-secondary)" font-size="11.5">6. SoftStop 终轮已用即停 &gt; 7. SoftStop 授予单次 final_turn 总结轮 &gt; 8. 正常工具/最大轮次推进</text>
</svg>`,
  sections: [
    {
      heading: '1. 执行器半路崩了，接盘副本怎么决定“停机、补跑还是继续”？',
      body: [
        '做分布式可续跑 Agent，最危险的错觉就是“新机器拿到租约，把刚才没跑完的再跑一遍就行了”。如果上一台机器刚调完扣款或发邮件接口、还没来得及把结果写回数据库就断电了，盲目重跑就会酿成重复扣款事故。',
        'Allen 在 `resume.rs` 里把崩溃接盘做成了一套极其克制的四路分流：',
      ],
      bullets: [
        '**先查外部效应表：只要有 `Unknown` 或 `Claimed`，立刻停机等对账**：新副本接盘后，先查 `list_unknown_effects()` 和 `list_claimed_effects()`。只要还有哪怕一条结果不明或尚在认领中的外部操作，直接报错停机（Fail-Closed）——明确拒绝把租约吹成外部 API 的“恰好执行一次”。',
        '**还原上下文绝不只还原消息，防止重启“洗白”**：除了消息历史，续跑还会把当时的 `model_id`、思考等级、工具白名单、已花费用/Token 以及 `tainted_by_untrusted_input`（是否被不可信输入污染过）一起水合回来，绝不允许靠崩一次来绕过安全污点或预算上限。',
        '**按“本批还有谁没交卷”分流，绝不能只看最后一条是不是工具结果**：确认零未知效应后，`trailing_unresolved_tool_calls_with_args()` 会把上一批发出的所有 `ToolCall` 和已落盘的 `ToolResult` 逐个对账销号。只要本批还有没交卷的调用（`pending_tool_calls` 非空），就**只补跑缺失的那几个**，绝不重发已完成的、也绝不跳过缺失项抢跑下一轮模型；只有本批全交卷了（或末尾是用户消息），才直接进下一轮模型；如果末尾已是完整答复且过了终检，直接 **0 模型调用**结算完成。',
      ],
      callout: {
        type: 'practice',
        title: '两个必测验收用例：同批调用 A、B，崩溃前只存了 A 的结果',
        content:
          '假设模型同一批发起工具调用 A 和 B，崩溃前只存了 A 的 `ToolResult`（日志末尾确实是 A 的 `ToolResult`）：① **如果 B 没留下 `Unknown`/`Claimed` 效应**，系统算出未闭合集合 `[B]`，续跑只补执行 B（不重发 A，也不跳过 B 直接进下一轮模型）；② **如果 B 的外部操作可能已成功、只是回执丢了**（效应表里有 `Unknown` 或 `Claimed`），第一步门禁直接停机报错，绝不重发 B。',
      },
    },
    {
      heading: '2. 防旧副本诈尸的 `OwnerFence`，以及 8 级纯函数裁判 `turn_fsm`',
      body: [
        '除了崩溃接盘，长程 Agent 还怕两件事：一是假死的旧 Worker 突然醒过来往数据库乱写；二是“用户点了取消、预算撞顶、超时、等人工审批、给一次软停总结机会”这些条件凑到一起互相打架。Allen 用两块硬底座彻底解决：',
      ],
      bullets: [
        '**每次写库都验 `OwnerFence` 屏障**：接盘后后台维持租约心跳，每一次 `commit_step` 和 `finish_run` 都必须带上租约里的单调 `OwnerFence`。一旦租约被更新的副本抢走，旧副本哪怕醒过来也会立刻吃到 `StoreError::StaleFence` 退出。',
        '**8 级纯函数仲裁（`turn_fsm::decide_next_step`）**：所有停止与推进规则被写成零副作用的纯函数，按固定优先级一锤定音：`取消` > `硬预算撞顶` > `总耗时超时` > `等人工输入` > `首轮空回复重试` > `软停总结轮已用完` > `授予且仅授予 1 次软停总结轮（final_turn）` > `常规推进`——既不会撞软预算就一声不吭硬杀，也不会无限续命。',
      ],
    },
  ],
  invariants: [
    '只要 `list_unknown_effects()` 或 `list_claimed_effects()` 非空，`resume_from_store()` 必须 Fail-Closed 返回错误，绝不自动重放结果不明的外部副作用。',
    '不能仅凭“末尾一条是 `ToolResult`”就直接进入下一轮模型：必须由 `trailing_unresolved_tool_calls_with_args()` 确认同批全部 `ToolCall` 均已收到对应 `ToolResult`（`pending_tool_calls.is_empty()`），否则仅补执行尚未闭合的缺失调用。',
    '崩溃续跑必须从已提交分支重新水合 `tainted_by_untrusted_input` 污点状态与 `committed_cost`/`committed_tokens`，防止重启绕过安全污点或预算上限。',
    '租约与 `OwnerFence` 只保证存储层写入不脑裂，绝不构成对外部 HTTP/第三方 API 副作用的 Exactly-Once 保证。',
    '软预算上限（`SoftStopForFinalTurn`）最多授予一次 `final_turn: true` 总结回合；进入 `FinalTurnState::AlreadyUsed` 后下一判定必须立刻结算退出。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: 'SQLite 事务 Outbox + `SessionRunCoordinator` 单进程门铃循环 + `SubagentJob` 重启续跑',
      tradeoff: 'OpenCode 针对单机多端本地服务优化；Allen 面向多副本分布式 Worker 集群，显式引入租约心跳、`OwnerFence` 屏障和 `Unknown`/`Claimed` 效应 Fail-Closed 停机语义。',
    },
    {
      repo: 'openai/openai-agents-python',
      approach: '应用层 `RunState` + `session_persistence.py` 增量防重落盘',
      tradeoff: 'OpenAI Agents SDK 轻巧易嵌入 Python 应用；Allen 的纯 Rust 8 级确定性 `turn_fsm` 与可验证效应状态表在金融/审计级长程任务中可靠性更高。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '31d4671',
      url: 'https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/resume.rs',
      change: '首次建立 Allen 持久续跑与租约接管源码拆解：覆盖 `Unknown`/`Claimed` 效应 Fail-Closed 门禁、四路径尾部恢复、`OwnerFence` 与 8 级确定性 `turn_fsm`。',
    },
    {
      date: '2026.12.09',
      ref: '31d4671 (复核修正)',
      url: 'https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/helpers.rs#L97-L132',
      change: '修正正文与架构图对 `ToolResult` 尾部的表述：续跑按 `trailing_unresolved_tool_calls_with_args()` 计算整批未闭集合而非单看末条类型；补充“同批 A、B 仅落盘 A 的结果”双场景验收用例（B 无未知效应则仅补跑 B；B 外部操作结果不明/回执丢失则 Fail-Closed 停机不重发 B）。',
    },
  ],
  engineeringChecklist: [
    '设计可崩溃续跑的 Agent 运行时时，把外部副作用的认领/完成状态单独落表；接手副本见到任何 `Unknown`/`Claimed` 效应必须停机等对账，绝不盲目重试。',
    '续跑水合不能只恢复对话消息，还必须同步恢复已花费用/Token、工具白名单、模型配置与安全污点（taint）标记。',
    '给预算超限设计“软停单次总结轮（`SoftStopForFinalTurn`）”和“硬顶即停（`HardBudgetLimit`）”两级语义，并用纯函数优先级表彻底消除状态冲突。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
