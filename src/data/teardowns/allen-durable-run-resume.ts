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
  title: 'National-Compute/allen 持久续跑与租约接管深拆：四路径尾部恢复、未知副作用停机与确定性 Turn FSM',
  subtitle: '直读 crates/allen-runtime/src/loop_engine/resume.rs 与 turn_fsm.rs：看 Rust 持久执行引擎如何在 Worker 崩溃后安全接手而不乱重放外部副作用',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'Allen 将 Agent 执行器崩溃恢复做成一套严格的分布式状态机：接手副本夺回过期租约后，调用 `resume_from_store()` 先检查未决副作用（凡存在 `Unknown` 或 `Claimed` 效应即刻 **Fail-Closed 停机等核对**），再按已提交分支尾部的四种形态决定是补跑缺失工具、直接结算终态还是继续下一轮模型调用，全程在每次 `commit_step` 上校验 `OwnerFence` 防脑裂。',
  keyFindings: [
    '**未知外部副作用强制 Fail-Closed（`resume.rs`）**：接手副本在续跑前必须先查 `store.list_unknown_effects()` 与 `store.list_claimed_effects()`；只要当前 `run_id` 还存在哪怕一条结果不明（`Unknown`）或尚在认领中（`Claimed`）的外部效应，立刻返回 `StoreError::Backend` 拒绝自动续跑——明确承认**租约只能防双活写入，绝不能保证外部副作用恰好执行一次**，必须先由外部对账把效应状态落定。',
    '**已提交分支尾部的四条恢复路径（先查未闭集合，不单看末条类型）**：(1) 存在 `Unknown`/`Claimed` 效应或分支为空 → 停机报错；(2) `trailing_unresolved_tool_calls_with_args()` 非空（包括同一批发起 A、B 两个调用却只提交了 A 的 `ToolResult`、末尾虽是 `ToolResult` 但 B 仍未闭合的场景，且无未知效应）→ 只补执行缺失的 B，不重发 A 也不抢跑下一轮模型；(3) `pending_tool_calls` 为空且末尾实质条目是完整 `AssistantTurn` 并通过 `FinalAnswerCheck` → **零额外模型调用**直接结算 `TurnStopReason::Completed`；(4) `pending_tool_calls` 为空且末尾是 `UserMessage` 或**本批全部 `ToolCall` 均已落盘对应 `ToolResult`** → 不重复写入触发 `UserMessage`，直接进入下一轮模型调用。',
    '**`OwnerFence` 全链路防脑裂 + 8 级确定性 `turn_fsm`**：恢复后完整水合 `model_id`、`thinking_level`、允许工具集、已提交花费/Token 与 `tainted_by_untrusted_input` 污点标记，后台挂起 `spawn_lease_heartbeat`；每次 `commit_step` 与 `finish_run` 都验 `OwnerFence`（被抢占立即返 `StoreError::StaleFence`）；步进决策交由纯函数 `decide_next_step()` 按 8 级严格优先级裁决（取消 > 硬预算 > 超时 > 人工输入 > 首轮空回复重试 > 软停终轮已用 > 授予单次软停总结轮 > 常规推进）。',
  ],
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
      heading: '1. 执行器崩了，接手副本凭什么续跑、又何时必须停？',
      body: [
        '分布式持久 Agent 最危险的错觉是“拿到新租约就能把刚才没跑完的步骤再跑一遍”。如果上一个 Worker 在调用外部扣款/发邮件 API 后、写回数据库前崩溃，该副作用处于结果不明状态，盲目重试会酿成重复扣款事故。',
        '`crates/allen-runtime/src/loop_engine/resume.rs` 在 `resume_from_store()` 中立下了极其清晰的工程契约：',
      ],
      bullets: [
        '**先查效应表，有 `Unknown` / `Claimed` 立刻停机**：恢复第一步加载已提交分支与累计开销后，紧接着查询 `list_unknown_effects()` 与 `list_claimed_effects()`；只要任一列表非空即直接返回 `StoreError::Backend`（Fail-Closed），强制停下来等待外部系统或人工核对结果，绝不把租约吹嘘成外部副作用“恰好执行一次”。',
        '**完整水合防状态漂移**：续跑不仅读回消息历史，还从分支还原最新 `model_id`、`thinking_level`、受限 `allowed_names` 工具白名单、`committed_cost` / `committed_tokens`（同步进外部花费账本），以及 `is_untrusted_tainted_from_branch()` 安全污点标记，防止崩溃重启“洗白”原本被不可信输入污染的会话。',
        '**四路径按“未闭集合”而非“末条类型”分流**：零未知效应时，先通过 `helpers.rs::trailing_unresolved_tool_calls_with_args(&state.branch)` 扫描整段分支——遇到非 `Aborted`/`Length` 的 `AssistantTurn` 就登记该批全部 `ToolCall`，遇到每条 `ToolResult { call_id }` 仅 `retain` 消掉对应 `call_id`。因此即使分支最后一条是 `ToolResult`，只要同批仍有未闭合的 `ToolCall`（`pending_tool_calls` 非空），就会把缺失项交给 `run_turn_loop_body()` **先补跑缺失工具**，绝不抢跑下一轮模型；只有 `pending_tool_calls.is_empty()` 时，才进一步区分「完整 `AssistantTurn` 通过 `FinalAnswerCheck` → 零模型调用直接 `Completed`」与「`UserMessage` 尾部或本批全部 `ToolResult` 均已齐备 → 直接进下一轮模型推理（且不重复写入触发 `UserMessage`）」。',
      ],
      callout: {
        type: 'practice',
        title: '典型验收用例：同批调用 A、B 仅落盘 A 的结果',
        content:
          '假设上一个 `AssistantTurn` 同批发出工具调用 A 与 B，崩溃前只提交了 A 的 `ToolResult`（分支末尾是 A 的 `ToolResult`）：① **若 B 尚未留下 `Unknown`/`Claimed` 效应**，`trailing_unresolved_tool_calls_with_args()` 返回 `[B]`，续跑只补执行 B，既不重发 A 也不会跳过 B 直接调下一轮模型；② **若 B 的外部操作可能已成功但回执丢失**（效应表留有 `Unknown` 或 `Claimed`），`resume_from_store()` 在第一步门禁即 Fail-Closed 停机报错，绝不重发 B。',
      },
    },
    {
      heading: '2. `OwnerFence` 防脑裂与 8 级确定性 `turn_fsm`',
      body: [
        '为了防止假死的旧 Worker 苏醒后向存储乱写，以及避免取消、预算超限、超时、人工审批和软停总结互相打架，Allen 将控制逻辑抽成了两块硬核底座：',
      ],
      bullets: [
        '**全链路 `OwnerFence` 护栏**：接管后通过 `spawn_lease_heartbeat()` 维持租约心跳，同时每一次 `commit_step` 与最终 `finish_run` 都校验 `LeaseToken` 内的单调 `OwnerFence`；一旦租约被更新的副本抢占，旧副本立即收到 `StoreError::StaleFence` 退出。',
        '**8 级纯函数 `decide_next_step()`（`turn_fsm.rs`）**：把所有终止与推进条件压成零副作用纯函数，明确裁决优先级：`Cancelled` > `HardBudgetLimit` > `WallClockLimit` > `NeedsHumanInput (ParkForHuman)` > 首轮空回复重试 > `FinalTurnState::AlreadyUsed` > `SoftStopForFinalTurn`（授予且仅授予 1 次 `final_turn: true` 总结轮，而不是立刻硬杀导致无输出）> 常规推进。',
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
