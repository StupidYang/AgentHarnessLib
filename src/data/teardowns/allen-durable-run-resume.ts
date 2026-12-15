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
  title: '工具调用后进程崩了，Allen 什么时候补跑，什么时候停下来对账？',
  subtitle: '对照同批 A、B 只收到 A 回执的两种情况，再看运行归属和预算如何限制续跑。',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '一个任务同时发起 A、B 两次调用。机器重启时，日志里只有 A 的结果。B 可能还没执行，也可能已经在外部成功，只是回执没写回来。新的执行器要先分清这两种情况。',
  keyFindings: [
    '接手时先读取已提交的历史和开销。只要这个运行还有 Unknown 或 Claimed 状态的外部操作，恢复入口就返回错误，等待对账。',
    '通过外部操作检查后，用调用 ID 核对整批工具结果。A 已返回、B 仍在等待时，待处理列表只剩 B。',
    '存储层的写入归属和外部操作是否成功要分别判断。换到新执行器并不会自动拿到第三方回执。',
  ],
  sourceFiles: [
    {
      id: 'effects', lines: [165, 190],
      path: 'crates/allen-runtime/src/loop_engine/resume.rs',
      symbol: 'list_unknown_effects',
      role: '崩溃接管主入口：加载已提交分支与花费、`Unknown`/`Claimed` 效应 Fail-Closed 门禁、状态水合与四路径尾部恢复调度',
    },
    {
      id: 'pending', lines: [97, 136],
      path: 'crates/allen-runtime/src/loop_engine/helpers.rs',
      symbol: 'trailing_unresolved_tool_calls_with_args',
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
    '恢复入口先检查有没有待对账的操作，再按已提交的历史决定继续处理哪一步。图中的 B 指缺失回执的调用。',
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
  <text x="408" y="98" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5">拒绝自动续跑，等待核对外部结果</text>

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
      heading: '先看外部操作，再找缺少的工具结果',
      evidence: ['effects', 'pending'],
      body: [
        '拿到过期租约只说明可以尝试接手。如果 B 的请求已经被第三方处理，再发一遍可能导致重复操作。恢复之前，执行器必须查看外部操作保留下来的状态。',
        '以本次运行、最后一批允许继续的工具调用为范围，按以下顺序判断。',
      ],
      bullets: [
        '读取外部操作记录。Unknown 或 Claimed 列表只要有一个非空，恢复返回错误。查不到回执不能当作操作没有发生。',
        '还原模型配置、工具范围、已用预算和输入来源标记，让新执行器继承原运行的限制。',
        '遇到新的助手回合就重新建立待办集合，按 ToolResult.call_id 删除已完成的项。终止或长度截断的助手回合会跳过，用户消息和压缩摘要也会清空集合。',
      ],
      callout: {
        type: 'practice',
        title: '两个必测验收用例：同批调用 A、B，崩溃前只存了 A 的结果',
        content:
          '同批 A、B 只有 A 有结果。若 B 已登记为结果不明，则阻止自动续跑。若没有待对账操作，这一批仍有效，待办列表里只剩 B。依赖外部系统的步骤还要查其业务 ID 或回执，才能判断现实中发生了几次。',
      },
    },
    {
      heading: '另一个执行器醒来后，谁还能提交',
      body: [
        '接手之后还要处理两类问题，旧副本可能延迟提交，本次运行也可能同时触发取消和预算限制。两者由不同代码判断。',
      ],
      bullets: [
        '写入步骤和结束运行时携带租约对应的 OwnerFence。租约被接管后，旧副本的迟到写入可能得到 StaleFence。',
        '**8 级纯函数仲裁（`turn_fsm::decide_next_step`）**：所有停止与推进规则被写成零副作用的纯函数，按固定优先级一锤定音：`取消` > `硬预算撞顶` > `总耗时超时` > `等人工输入` > `首轮空回复重试` > `软停总结轮已用完` > `授予且仅授予 1 次软停总结轮（final_turn）` > `常规推进`——既不会撞软预算就一声不吭硬杀，也不会无限续命。',
      ],
    },
  ],
  verification: {
    input: '同批 A、B 只有 A 的回执。保持消息不变，只改变外部操作 B 的记录状态。',
    assertion: 'B 已认领且未对账时拒绝自动恢复。没有待对账操作且同批仍有效时，待办集合只含 B。',
    result: '按固定版本静态核对恢复入口与工具调用集合计算。未运行完整的 Rust 引擎。',
    limit: '没有验证第三方的幂等能力，也不能从本地日志推断真实扣款次数。',
  },
  invariants: [
    '只要 `list_unknown_effects()` 或 `list_claimed_effects()` 非空，`resume_from_store()` 必须 Fail-Closed 返回错误，绝不自动重放结果不明的外部副作用。',
    '不能仅凭“末尾一条是 `ToolResult`”就直接进入下一轮模型：必须由 `trailing_unresolved_tool_calls_with_args()` 确认同批全部 `ToolCall` 均已收到对应 `ToolResult`（`pending_tool_calls.is_empty()`），否则仅补执行尚未闭合的缺失调用。',
    '崩溃续跑必须从已提交分支重新水合 `tainted_by_untrusted_input` 污点状态与 `committed_cost`/`committed_tokens`，防止重启绕过安全污点或预算上限。',
    '租约和 OwnerFence 能约束存储层的提交，外部系统需要独立的幂等和对账机制。',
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
      tradeoff: '一个关注会话状态的持久化，另一个还显式检查未对账的外部操作。两者没有做同条件的可靠性对照。',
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
    {
      date: '2026.12.15',
      ref: '31d4671 · 核对恢复边界',
      url: 'https://github.com/National-Compute/allen/blob/31d4671ebf9996b51d8d3a9dee386767b7b6d068/crates/allen-runtime/src/loop_engine/resume.rs#L168-L190',
      change: '收紧标题和示例中的保证。遇到未对账记录时拒绝自动重放，无法由此证明第三方操作只发生一次。',
    },
  ],
  engineeringChecklist: [
    '设计可崩溃续跑的 Agent 运行时时，把外部副作用的认领/完成状态单独落表；接手副本见到任何 `Unknown`/`Claimed` 效应必须停机等对账，绝不盲目重试。',
    '续跑水合不能只恢复对话消息，还必须同步恢复已花费用/Token、工具白名单、模型配置与安全污点（taint）标记。',
    '给预算超限设计“软停单次总结轮（`SoftStopForFinalTurn`）”和“硬顶即停（`HardBudgetLimit`）”两级语义，并用纯函数优先级表明确冲突时的处理顺序。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
