import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-superagent',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: '830027f1d03d0bd3c107395f21b0f25a3a7253ed',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: '字节 Deer-Flow 2.0 怎么让长程子代理干活可验收、半成品不作废、超窗不断链？',
  subtitle: '拆解 bytedance/deer-flow：不怕上下文压缩的流式执行证据、一次派发 DAG 批任务、沙箱清理栅栏与超窗/断点/账本防呆设计',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    '派一个子代理跑 30 步复杂任务，最怕三件事：它最后嘴上说“测试全过了”其实在胡扯；跑了一半撞到步数上限结果前面的心血全作废；或者超窗、断点恢复、并发批处理时把沙箱和账本搞乱。字节 Deer-Flow 2.0 给子代理配齐了“流式硬证据验收 + 半成品接力契约 + DAG 批依赖 + 沙箱清理栅栏”，把长程多 Agent 协作打磨成了真正的生产流水线。',
  keyFindings: [
    '**不听子代理口头汇报，外层流式实时记下“跑过什么命令、退出码是多少”**：哪怕子代理跑了 30 步触发上下文压缩把早期记录压没了，外层收集的 `bash_executions` 和 `tool_receipts` 硬证据依然完整保留，主代理照着硬证据验收测试，杜绝模型胡说八道。',
    '**额度用尽但有半成品，照样标“完成”并注明封顶原因；多任务支持 DAG 一次派发**：撞到 Token/步数上限（`stop_reason`）时，有可用产出就不算失败，主代理能接着往下接力；多个子任务有先后依赖时，直接用 `depends_on` 一次性声明并自动判环，不用主代理来回轮询；哪怕任务超时，底层清理栅栏（`execution_done_event`）也会等沙箱和流彻底关干净再放手。',
    '**2026.12 连续补齐四道工程防呆**：异步批处理与断点恢复复用父沙箱 Skill 视图时，必须核对精确版本 pin 不匹配就隔离；自动摘要失败后只裁剪“发出去的请求副本”且去掉旧链 ID 防止服务端引用已裁掉的历史；子任务账本按实际模型入父账，缺失用量绝不编造 Token。',
  ],
  storyGuide: {
    scenario:
      '**Deer-Flow 2.0** 是字节跳动开源的长程研究与编码 SuperAgent。面对一个要跑 30 步、拆成好几个有先后依赖的子任务的复杂项目，主代理需要把活批派给多个子代理并行或接力完成。',
    problem:
      '长程子代理在真实生产里特别容易出四类洋相：最后嘴上说“测试全过了”其实在胡扯（因为中途压缩把早期日志压没了）；跑了一半撞到步数上限结果半成品全作废；超时后沙箱容器漏回收；父子共享 Skill 视图或自动摘要失败时把环境和账本搞乱。',
    options: [
      {
        name: '方案 A：轻信子代理最后一段总结文字',
        how: '子代理跑完交一段文字汇报，主代理照单全收；撞上限直接算 `FAILED` 重来。',
        pros: '框架逻辑简单。',
        cons: '模型幻觉和中途压缩会导致假通过，半成品白白浪费。',
      },
      {
        name: '方案 B：主代理一步步手工串行派活',
        how: '等子任务 A 彻底完，主代理再调一次模型派子任务 B。',
        pros: '依赖关系直观。',
        cons: '主代理白白多跑好几轮大模型，耗时和 Token 成本暴涨。',
      },
      {
        name: '方案 C：流式外层硬证据 + 封顶半成品契约 + DAG 批调度 + 清理栅栏',
        how: '外层流式实时记下所有命令退出码（免疫压缩）；撞上限若有产出标 `COMPLETED` 并注明 `stop_reason`；一次批派发声明 DAG 依赖；用清理栅栏保沙箱回收。',
        pros: '验收靠硬证据不靠嘴、半成品可接力、多任务零轮询串联、超时不漏沙箱。',
        cons: '执行器需要维护流式证据归并、版本 pin 校验与清理栅栏状态机。',
        chosen: true,
      },
    ],
    whyThis:
      '长程多 Agent 协作要能交付生产，核心在于**把“口头信任”变成“可核验的硬证据与状态契约”**，并把超时、超窗、断点恢复这些边角全接住。',
    solutionSteps: [
      '**外层流式采集 `bash_executions` 硬证据**：子代理每跑一条命令就实时归并退出码，哪怕内部触发压缩也绝不丢测试证据。',
      '**封顶原因（`stop_reason`）与终态解耦**：撞到 Token/步数上限时，有可用阶段产物照样保留并标明原因，方便主代理接力。',
      '**原生 `depends_on` DAG 批派发**：入队前用 `TopologicalSorter` 判环，省去主代理来回轮询。',
      '**清理栅栏 + 版本 pin + 出站裁剪兜底**：用 `execution_done_event` 守住沙箱回收；父子共享 Skill 视图必须版本 pin 匹配；摘要失败只裁出站副本且清掉旧 `previous_response_id`。',
    ],
  },
  sourceFiles: [
    {
      path: 'backend/packages/harness/deerflow/subagents/executor.py',
      symbol: 'SubagentStatus / SubagentResult / _ExecutionTimeout',
      role: '子代理执行内核与结果契约：定义 6 态生命周期、护栏 `stop_reason`、抗压缩 `bash_executions` / `tool_receipts` 证据采集、沙箱租约键与 `execution_done_event` 清理栅栏',
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/batch_dependencies.py',
      symbol: 'batch_dependencies (TopologicalSorter)',
      role: '原生子代理批处理 DAG 依赖校验器：强校验键唯一性、禁止自依赖/越界依赖并检测环路',
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/capacity.py',
      symbol: 'SubagentExecutionCapacity / SubagentCapacityError',
      role: '子代理并发准入与排队超时控制，隔离准入失败（`admission_failure`）与执行期失败',
    },
    {
      path: 'backend/packages/harness/deerflow/subagents/report_contract.py',
      symbol: 'build_acceptance_criteria_system_note / build_report_contract_section',
      role: '父子代理验收标准与结构化回报契约注入，把可验证验收条款直接下发给子代理',
    },
    {
      id: 'todo-reminder-filter',
      commitSha: '4e1441fe3710c8380d804cb9dddfb5e872f3bd65',
      path: 'backend/packages/harness/deerflow/agents/middlewares/summarization_middleware.py',
      symbol: 'is_todo_reminder_message',
      lines: [922, 928],
      role: '演进（T-18-E9）：压缩前仅过滤匹配内部提醒判定的 todo reminder，不按消息名一刀切删除调用方同名内容。',
    },
    {
      id: 'test-todo-caller-preserve',
      commitSha: '4e1441fe3710c8380d804cb9dddfb5e872f3bd65',
      path: 'backend/tests/test_todo_compaction.py',
      symbol: 'test_compaction_preserves_caller_text_named_todo_reminder',
      lines: [176, 238],
      role: '对照 5 种同名 `todo_reminder` 调用方形态及重复压缩，验证只有内部提醒被丢弃，用户内容作为普通历史保留。',
    },
    {
      id: 'cache-read-clamp',
      commitSha: 'e01ac221afee55d64d1d39d717a92964ac788a97',
      path: 'backend/packages/harness/deerflow/subagents/token_collector.py',
      symbol: 'cache_read_tokens',
      lines: [49, 85],
      role: '演进（T-18-E10）：在单次 LLM 调用记录落桶前把 `cache_read` 限幅到 `[0, input_tk]`，为 0 时省略稀疏键。',
    },
    {
      id: 'test-cache-read-clamp',
      commitSha: 'e01ac221afee55d64d1d39d717a92964ac788a97',
      path: 'backend/tests/test_token_usage_by_model.py',
      symbol: 'test_cache_read_is_bounded_before_accumulating_calls',
      lines: [444, 469],
      role: '对照单次调用报告越界 `cache_read` 与后续正常调用汇总，断言先逐调用限幅再累加，防止异常值污染其他调用。',
    },
    {
      id: 'unnamed-result-slots',
      commitSha: '64f6d83e43893e6af8abfe3590905537ebe5095c',
      path: 'backend/packages/harness/deerflow/agents/middlewares/dangling_tool_call_middleware.py',
      symbol: '_unnamed_result_slots',
      lines: [100, 155],
      role: '演进（T-18-E11）：先让具名工具结果优先占槽，剩余槽位才按位置分配给早到的无名结果，缺证时不强行乱配。',
    },
    {
      id: 'test-unnamed-result-slots',
      commitSha: '64f6d83e43893e6af8abfe3590905537ebe5095c',
      path: 'backend/tests/test_dangling_tool_call_middleware.py',
      symbol: 'test_reused_tool_call_ids_across_ai_turns_keep_their_own_tool_results',
      lines: [538, 615],
      role: '对照早到无名结果与后发具名结果以及跨回合重用 ID 场景，验证具名优先占槽与缺证不乱补。',
    },
    {
      id: 'journal-missing-usage',
      commitSha: '2ca766d2c2f745391a2063721ec99ed80fb28aa9',
      path: 'backend/packages/harness/deerflow/runtime/journal.py',
      symbol: '_add_missing_usage',
      lines: [1599, 1665],
      role: '演进（T-18-E12）：区分真正完成但未报 Token 的调用（`missing_usage_calls`）与空/失败响应；后续补报实际 0 或实测用量时修订同一调用而不重复增加调用次数。',
    },
    {
      id: 'test-journal-missing-usage',
      commitSha: '2ca766d2c2f745391a2063721ec99ed80fb28aa9',
      path: 'backend/tests/test_run_journal.py',
      symbol: 'test_failed_and_empty_responses_do_not_count_as_completed_calls',
      lines: [1373, 1445],
      role: '对照完整无用量、空响应、失败响应以及补报实测 0，验证修订同一调用不重复计次。',
    },
    {
      id: 'context-window-invalid-tc',
      commitSha: 'f8fa22e2e23adef1ad27a17b9a006b7f39b56f8f',
      path: 'backend/packages/harness/deerflow/agents/middlewares/context_window.py',
      symbol: '_has_tool_calls',
      lines: [107, 130],
      role: '演进（T-18-E13）：`_has_tool_calls` 同时识别结构化 `tool_calls`、`invalid_tool_calls` 以及 `additional_kwargs["tool_calls"]` 原始载荷，确保预算裁剪把调用与对应结果成组保留或整组丢弃。',
    },
    {
      id: 'test-context-window-invalid-tc',
      commitSha: 'f8fa22e2e23adef1ad27a17b9a006b7f39b56f8f',
      path: 'backend/tests/test_context_budget_middleware.py',
      symbol: 'test_message_units_groups_invalid_and_raw_tool_calls_with_tool_results',
      lines: [583, 685],
      role: '混放普通、无效与原始工具调用，收紧预算后核对调用与结果成组保留或整组丢弃、不留孤儿 `ToolMessage`。',
    },
    {
      id: 'token-collector-missing-cost',
      commitSha: '13896534e833fff52022f63ffd7ff44147958351',
      path: 'backend/packages/harness/deerflow/subagents/token_collector.py',
      symbol: 'usage_missing',
      lines: [70, 110],
      role: '演进（T-18-E14）：批次中存在缺报用量的调用时保留 `usage_missing=1` 标记，防止把部分可计价金额误展示为整批完整成本。',
    },
    {
      id: 'test-token-collector-missing-cost',
      commitSha: '13896534e833fff52022f63ffd7ff44147958351',
      path: 'backend/tests/test_subagent_token_collector.py',
      symbol: 'test_missing_usage_counts_once_without_inventing_tokens',
      lines: [128, 195],
      role: '对照缺报用量、实报 0 与正常收费批次，核对缺报标记保留且不把部分金额当完整成本。',
    },
  ],
  diagramTitle: 'bytedance/deer-flow · DAG 批调度、抗压缩验收证据与清理栅栏架构（commit 830027f）',
  diagramCaption:
    '主代理按 DAG 拓扑派发带验收契约的子代理批任务；执行器边流式推进边沉淀抗压缩的 bash/tool 证据，并通过 stop_reason 与 execution_done_event 兼顾半成品复用与沙箱干净回收。',
  diagramSvg: `<svg viewBox="0 0 820 322" width="820" height="322" role="img" aria-label="ByteDance Deer-Flow 长程 Subagent 协作与证据保留架构">
  <defs>
    <marker id="df-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="df-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="294" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">bytedance/deer-flow · DAG Batch Subagents + Compaction-Proof Evidence + Cleanup Fence</text>

  <!-- Step 1: DAG & Admission -->
  <rect x="34" y="58" width="222" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. DAG 拓扑与并发准入</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">TopologicalSorter 环路校验</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">SubagentExecutionCapacity 排队</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">注入 report_contract 验收条款</text>
  <text x="145" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">分离 server task_id 与外键</text>

  <line x1="256" y1="116" x2="292" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#df-accent)" />

  <!-- Step 2: Streaming Evidence -->
  <rect x="298" y="58" width="234" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="415" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">2. 抗压缩流式证据采集</text>
  <text x="415" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">逐 chunk 归并 bash_executions</text>
  <text x="415" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">记录 status_marker + persistent</text>
  <text x="415" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">采集终态 tool_receipts 收据</text>
  <text x="415" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">中途摘要压缩绝不抹除证据</text>

  <line x1="532" y1="116" x2="568" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#df-ok)" />

  <!-- Step 3: Guardrail & Fence -->
  <rect x="574" y="58" width="212" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="680" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">3. 封顶契约与清理栅栏</text>
  <text x="680" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">stop_reason: token/turn/loop</text>
  <text x="680" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">半成品存活仍返回 COMPLETED</text>
  <text x="680" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">execution_done_event 回收栅栏</text>
  <text x="680" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">确保流/沙箱/配额全释放</text>

  <!-- Bottom: Fail-Closed Acceptance -->
  <rect x="34" y="196" width="752" height="92" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">为什么子代理不能只交一段“我跑通测试了”的总结文字？（RFC #4651）</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• 长程子代理容易在最后总结时产生幻觉，或因中途上下文压缩丢掉早期 pytest 输出；Deer-Flow 用运行期流式截获的 bash_executions 硬证据验收</text>
  <text x="52" y="263" fill="var(--text-secondary)" font-size="11.5">• 沙箱 persistent_shell_sessions 标志无法辨识时（None）验收匹配器强制 Fail-Closed，杜绝伪造命令执行环境</text>
</svg>`,
  sections: [
    {
      heading: '1. 不听子代理“口头汇报”：流式外层记死硬证据，压缩也抹不掉',
      body: [
        '派子代理去改代码、跑测试，主代理最容易被坑的一点就是轻信它最后那句“所有测试已通过”。子代理跑了 30 步、中间还压缩过一次上下文，连它自己都可能记混测试到底过没过。',
        'Deer-Flow 在 `executor.py` 里给结果对象加了两套外层硬证据（RFC `#4651`）：',
      ],
      bullets: [
        '**边流式输出边记 `bash_executions`，压缩也抹不掉**：每当子代理跑了一条 shell 命令，外层执行器立刻把命令、退出状态标记（`status_marker`）和沙箱会话标志（`shell_persistent`）收进 `SubagentResult`。就算子代理内部触发上下文压缩把早期对话折叠了，主代理照样能拿这套硬证据去核对 `tests_passed:<command>`；如果连沙箱会话标志都辨识不清，验收器直接判不通过（Fail-Closed）。',
        '**把“采集失败”和“真的没调工具”分清楚**：`tool_receipts` 为 `None` 表示取消或采集异常，`[]` 才表示正常运行且确实没调工具，绝不混为一谈。',
        '**服务端 ID 与外部 ID 分开存**：注释特意提醒，模型厂商在不同父回合里给的 `tool_call_id` 可能会撞车，所以必须把服务端生成的 `task_id` 和 `external_task_id` 分栏存放，防覆盖。',
      ],
    },
    {
      heading: '2. 撞上限的半成品能接力、多任务一键 DAG、超时也不漏沙箱',
      body: [
        '长程子代理跑久了，撞额度、超时、多任务先后依赖都是家常便饭。Deer-Flow 用三套干净的机制把这些边角全接住了：',
      ],
      bullets: [
        '**额度撞顶不等于白干（`stop_reason` 与终态解耦）**：子代理撞到 Token 上限（`token_capped`）、轮次上限（`turn_capped`）或死循环上限（`loop_capped`）提前停下时，只要手里已经有可用阶段结果，状态仍标 `COMPLETED` 并保住产物，只是在 `stop_reason` 写明“为什么停的”，方便主代理接着派下一棒；啥都没产出来才标 `FAILED`。',
        '**一次派发带先后依赖的批任务（DAG）**：主代理可以在一次批处理里直接用 `depends_on` 写清“任务 B 等任务 A 完再跑”，入队前用标准库 `TopologicalSorter` 检查重复键和环路，省掉主代理反复轮询串联的 Token 浪费。',
        '**用清理栅栏（`execution_done_event`）兜底回收资源**：哪怕任务超时已经先对外报了 `TIMED_OUT`，内部清理栅栏依然会等到流关干净、沙箱释放、扩展通知发完、并发配额归还之后才真正打开，彻底杜绝僵尸沙箱泄漏。',
      ],
    },
    {
      heading: '3. 2026.12 演进：批处理与断点恢复怎么安全共享父沙箱的 Skill 视图？',
      body: [
        '主代理和子任务如果想共享同一个沙箱里的 Skill 视图，很容易出两个并发坑：要么父任务一结束就把视图拆了，害得异步批处理子任务半路报错；要么从断点恢复时，父沙箱里的 Skill 早就悄悄变了版本，子代理还傻傻复用旧视图。2026-12 上游通过 `#8938`（异步批处理）和 `#9020`（断点恢复）把这两条路径分别锁死了：',
      ],
      bullets: [
        '**异步批处理：提交时钉死版本，靠 `ThreadSkillViewPin` 撑到清理栅栏打开（`#8938`）**：主代理提交 `batch_task` 时就把当时的 Skill 视图和精确版本号写进规格；在支持保留视图的提供方（目前源码明确覆盖 **OpenSandbox**）上，子任务拿到对应版本的 pin 才共享父沙箱。即便主任务已结束或子任务超时，pin 也会交给清理栅栏（`execution_done_event`）守到拆卸彻底结束再释放（超时则按 TTL 自然过期），且启动前会无 `await` 间隙复检 pin 活性，失效或遇到未覆盖提供方一律自动退回隔离路径。',
        '**断点恢复：名字和版本都对得上才复用，差一点就隔离（`#9020`）**：检查点恢复时，`sandbox/middleware.py` 会把父视图的 Skill 名称和投影版本（projection revision）成对存进私有通道。恢复后 `task_tool.py` 必须核验并 pin 住同版本：**同名且同版本才允许复用父沙箱**；只要版本变了、缺失、提供方无法确认或 pin 失败，一律 **Fail-Closed 隔离运行**。',
      ],
    },
    {
      heading: '4. 2026.12 演进：摘要失败后的超窗兜底与子任务账本归集',
      body: [
        '同样在 2026-12，上游还补齐了长对话最容易踩的两个坑——自动摘要失败导致请求超窗，以及子任务跑完后父账本 Token 漏记或乱编（源码核验 `#9102`/`#9236`/`#9235`）：',
      ],
      bullets: [
        '**自动摘要失败时只裁“出站副本”，且去掉旧链 ID 防止引错历史（`#9102` + `#9236`）**：摘要失败不会动你的持久历史，中间件只把要发给模型的请求副本按窗口预算裁剪（保住系统提示、当前轮次和工具配对，先压缩旧工具输出再删最旧轮次）。如果服务端仍报超窗，识别溢出码后最多裁剪**重试一次**（普通 400 不触发）。关键细节在于 `#9236`：只要请求被裁过，就必须清除 `previous_response_id`——未裁剪的正常请求照常续链，裁过的请求省略该字段并重放保留历史，防止服务端把已经裁掉的历史又扯回来。',
        '**子任务调用如实入父 `RunJournal` 账本，缺用量绝不瞎编（`#9235` + `#9272`）**：`SubagentTokenCollector` 按 `source_run_id` 和实际响应的 `model_name` 归桶。运行中的进度快照不提前结算待定项（允许迟到的实测用量覆盖缺省记录）；任务结束时仍缺用量只记一次调用并递增 `missing_usage_calls`（绝不编造 Token）；明确报 `0` 记一次调用且不标缺失；重复终态回报去重不双计（终态摘要不代表账本完整）。控制台日报（`#9272`）则按用户本地日历日（含夏令时 DST）归日，命名时区报 422 时回退浏览器固定偏移重试，且日报归日口径变化绝不等同于 Token 遗失或计费变化。',
      ],
    },
    {
      heading: '5. 2026.12 演进（E5 / E6 / E7）：工具 ID 重用归位、关停退租与澄清不抢答',
      body: [
        '2026 年 12 月中旬 DeerFlow 又补齐了三个高发边界（基于固定提交源码与单测核验，未打线上 API）：',
      ],
      bullets: [
        '**工具 ID 跨回合重用（如每轮都叫 `call_0`）怎么归位（`#9261` `666e2c8b`）**：以前 `DanglingToolCallMiddleware` 按全局 FIFO 塞结果，导致前一轮中断的 `call_0` 抢走后一轮的新结果。现在先收集同一 ID 的所有调用与结果，**优先按工具名归位到发出该 ID 的最新回合**（同回合已答复则丢弃重复结果；异名工具结果乱序时落回最近未答复的同名调用，无名调用则承接结果的工具名防误判）。注意：**实际模型请求路径**与**历史/子任务快照的 `pair_tool_call_results`** 规则并不完全相同——前者会把延迟跨回合或早于调用落盘的结果重新配对，后者只在最近 `AIMessage` 内配对、忽略早到结果。',
        '**关停退租不白扣尝试 + 供应商故障退避（`#9166` / `#9245` / `#9022`）**：服务关停时，刚领取但尚未启动首轮的批任务会按原 owner 退回租约并保留原 `attempt` 次数（已启动的走正常恢复，迟到领取受关停栅栏拦截排空）。面对供应商暂时故障（如 502/429），批任务走退避等待而非直接扣光 `max_attempts`；单条 429 只让该项等待、不误清整批的 502 故障计数；且**是否退还尝试次数**改为由回调 `on_tool_end`（位于消息流之外、抗压缩且不被中间件假 `ToolMessage` 欺骗）判断——只要真实工具已跑过就必须计次。',
        '**主 Agent 抛出澄清问题时，旧排队消息绝不能抢答（`#9135` `0a687a98`）**：如果用户提前排了两条普通消息，而当前回合抛出待澄清问题，网关会暂停消费旧排队输入——即便 worker 写完终态检查点退出或回复未进图就失败，待答问题也不会丢失，必须等用户明确答复澄清后才恢复推进（不影响普通恢复与已有答案）。',
      ],
      callout: {
        type: 'warning',
        title: '核验范围说明',
        content:
          '上述 2026.12 演进结论均基于对应固定提交（`79448fc`、`d127ddb7`、`2d7d8f24`、`0e4afd8b`、`d34d8618`、`666e2c8b`、`b528febf`、`1ed1f230`、`0a687a98`、`55a771d6`）的源码与单测静态核验：账本与日报机制仅验证本地归集与展示，不推断服务商账单，上游合入也不等同于已随正式版发布。',
      },
    },
    {
      heading: '6. 2026.12 演进（T-18-E9）：同名待办提醒，为什么不能按名字一律从摘要里删掉？',
      body: [
        '压缩上下文时，框架注入的旧待办提醒（`name="todo_reminder"`）如果进了摘要，会把已经过时的 `[pending]` 状态固化到后续轮次；因此 `summarization_middleware.py`（commit `4e1441fe`）在切分压缩前用 `is_todo_reminder_message(message)` 剔除内部提醒，而由 `TodoMiddleware` 在下一轮按最新 `state["todos"]` 重建。',
        '但绝不能简单按 `message.name == "todo_reminder"` 一律丢弃：调用方或外部历史里完全可能出现同名的普通消息。上游单测 `test_compaction_preserves_caller_text_named_todo_reminder` 构造了 5 种同名调用方输入（可见文本、带 `hide_from_ui` 的包装、带 `UNTRUSTED_INPUT_KEY` 的旧格式、`human_input_response` 以及 `hide_from_ui=False`），并在重复压缩中确认它们都作为普通历史保留，只有符合内部标记的提醒（含历史兼容形态）才被丢弃。注意，区分内部提醒与调用方输入属于消息格式归类，不能与输入权限控制混为一谈。',
      ],
      evidence: ['todo-reminder-filter', 'test-todo-caller-preserve'],
    },
    {
      heading: '7. 2026.12 演进（T-18-E10）：单条调用报了异常大的缓存命中，为什么不能先汇总再限幅？',
      body: [
        '如果第一条模型调用报告了 `input_tokens=10` 却带了异常越界的 `cache_read=50`，而第二条正常调用是 `input_tokens=100, cache_read=0`：一旦先汇总再限幅，总输入变成 110、总缓存命中 50 竟然显得“合法”，多出来的 40 个虚高缓存命中就悄悄借用了第二条调用的输入额度。',
        'commit `e01ac221` 在 `token_collector.py` 的单次 `on_llm_end` 采集阶段就执行 `max(0, min(int(details.get("cache_read") or 0), input_tk))`，把每条调用的缓存命中限制在各自 `input_tokens` 以内，且为 0 时不写稀疏键 `cache_read_tokens`。`test_cache_read_is_bounded_before_accumulating_calls` 验证了跨调用汇总不会把单条异常溢出借给其他调用。注意：本地归一化与限幅只保证统计口径自洽，不能拿回归测试证明供应商最终账单。',
      ],
      evidence: ['cache-read-clamp', 'test-cache-read-clamp'],
    },
    {
      heading: '8. 2026.12 演进（T-18-E11）：无名结果先到，会不会占掉后面具名工具的槽位？',
      body: [
        '接 T-18-E5 的跨回合工具 ID 重用修复：如果重放历史中某个不带工具名（unnamed）的 `ToolMessage` 先到达，而后面才出现带明确工具名（named）的 `ToolMessage`，单纯按到达顺序分配槽位会让早到的无名结果抢走具名工具的调用槽位。提交 `64f6d83e` 在 `dangling_tool_call_middleware.py` 中引入 `_unnamed_result_slots`：先为所有具名结果锁定对应同名槽位，剩余未占用的槽位才按位置配给无名结果；遇到缺乏足够证据的歧义项时宁可留空也不乱补。',
        '该规则只针对 DeerFlow `DanglingToolCallMiddleware` 的消息配对契约（`test_dangling_tool_call_middleware.py` L538-615 静态核验），不要把特定供应商的特殊元数据判定外推到所有模型提供方。',
      ],
      evidence: ['unnamed-result-slots', 'test-unnamed-result-slots'],
    },
    {
      heading: '9. 2026.12 演进（T-18-E12）：一次真正完成但没报 Token 的调用如何入账？',
      body: [
        '当模型调用实际完成却未返回 `usage_metadata` 时，账本既不能把它当成“0 Token”掩盖缺失，也不能把空响应或失败响应误算作完成调用。提交 `2ca766d2` 在 `journal.py`（L1599-1665）中通过 `usage_missing` 与 `_add_missing_usage` 把“已完成但缺用量”的调用单独记入 `missing_usage_calls`，而 `is_empty_stop_response` 与失败响应不计入完成调用；若后续补报了实际 0 或具体用量，则修订同一条调用记录而不重复累加调用次数（`test_run_journal.py` L1373-1445 静态核验；本地账本不等同外部账单）。',
      ],
      evidence: ['journal-missing-usage', 'test-journal-missing-usage'],
    },
    {
      heading: '10. 2026.12 演进（T-18-E13）：被标成无效的工具调用，裁剪时还能和结果一起留住吗？',
      body: [
        '如果模型发出的工具调用参数解析失败（落入 `invalid_tool_calls`）或只留在供应商原始载荷 `additional_kwargs["tool_calls"]` 中，上下文裁剪中间件若只检查 `message.tool_calls`，就会把这条 `AIMessage` 当成普通消息裁掉而留下孤儿 `ToolMessage`。提交 `f8fa22e2` 在 `context_window.py`（L107-130）把 `_has_tool_calls` 扩展为同时检查 `tool_calls`、`invalid_tool_calls` 与 `additional_kwargs["tool_calls"]`，使三类工具调用都和后续 `ToolMessage` 绑定为同一消息单元成组保留或整组丢弃（`test_context_budget_middleware.py` L583-685 静态核验；范围限于裁剪中间件）。',
      ],
      evidence: ['context-window-invalid-tc', 'test-context-window-invalid-tc'],
    },
    {
      heading: '11. 2026.12 演进（T-18-E14）：有批次缺报用量，成本还能当完整数吗？',
      body: [
        '当一批子代理调用里既有正常上报并可计价的调用，又混入了明确缺报用量的调用时，直接把可计价部分求和展示会让用户误以为这就是全部花费。提交 `13896534` 在 `token_collector.py`（L70-110）与批次归集中严格保留 `usage_missing = 1` 标记，将其与“实报 0”（`test_reported_zero_counts_without_marking_usage_missing`）区分开来：缺报调用计数一次但不编造 Token，也不把部分金额冒充为完整成本（`test_subagent_token_collector.py` L128-195 静态核验；本地统计不作为外部账单对账）。',
      ],
      evidence: ['token-collector-missing-cost', 'test-token-collector-missing-cost'],
    },
  ],
  verification: {
    input:
      '固定提交 `4e1441fe`（`test_todo_compaction.py` 同名 `todo_reminder` 5 种形态对照）与 `e01ac221`（`test_token_usage_by_model.py` 越界 `cache_read` 逐调用限幅与汇总对照）。',
    assertion:
      '仅内部/历史 todo reminder 被过滤，同名调用方文本保留；单条调用的 `cache_read` 先限幅至 `[0, input_tokens]` 再跨调用累加，为 0 时省略稀疏键。',
    result:
      '本轮未在本地安装 `deerflow` 依赖运行 pytest；T-18-E9/E10 演进结论基于固定提交 `4e1441fe` 与 `e01ac221` 源码与单元测试静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit:
      '未执行本地 pytest；本地 `cache_read_tokens` 限幅不代表供应商实际计费口径。',
    command:
      '在 deer-flow/backend 目录安装测试依赖后运行：pytest -q tests/test_todo_compaction.py tests/test_token_usage_by_model.py -k "todo_reminder or cache_read_is_bounded"',
  },
  invariants: [
    '`bash_executions` 必须按流式 chunk 增量归并，保证子代理内部触发上下文压缩后早期命令执行证据仍完整保留；当 `shell_persistent` 为 `None` 时验收匹配器必须 Fail-Closed。',
    '批任务依赖图必须满足键唯一、无自依赖、无跨批悬空引用且经 `TopologicalSorter.prepare()` 确认无环，否则在调度前直接拒绝。',
    '`SubagentResult` 所有生命周期时间戳必须经 `_utcnow()` 统一写入 UTC-aware `datetime`，不依赖宿主机本地时区。',
    '服务端 `task_id` 必须与 Provider `external_task_id` 分离，防止跨父回合重复的 `tool_call_id` 引发状态覆盖。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: '全后台异步 Subagent + SQLite 事务 Outbox + `steer` 合成消息唤醒父会话',
      tradeoff: 'OpenCode 的事务 Outbox 在单机重启续跑上极强；字节 Deer-Flow 则针对长程研究/编码任务额外补齐了 DAG 批依赖、抗压缩的 `bash_executions` 硬证据验收与 `stop_reason` 半成品复用契约。',
    },
    {
      repo: 'openai/codex',
      approach: 'Rust 内存 `AgentControl` + RAII 派生守卫 + 权限交集与共享预算',
      tradeoff: 'Codex 胜在内核级低延迟与细粒度权限交集；Deer-Flow 胜在面向复杂验收场景的 `report_contract` 与工具执行收据校验。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '830027f',
      url: 'https://github.com/bytedance/deer-flow/commit/830027f1d03d0bd3c107395f21b0f25a3a7253ed',
      change: '首次建立字节跳动 Deer-Flow 2.0 Subagent 执行内核源码拆解：覆盖抗压缩流式证据链、护栏封顶契约、DAG 批依赖与清理栅栏。',
    },
    {
      date: '2026.12.09',
      ref: '79448fc (#8938)',
      url: 'https://github.com/bytedance/deer-flow/commit/79448fc35096cf49acc97427cd42c67fafbc9083',
      change:
        '【T-18-E1 演进】异步批处理在提交期固定主代理 Skill 视图版本，经 `ThreadSkillViewPin` 在 `OpenSandbox` 上跨父任务结束持续共享至 `execution_done_event` 清理栅栏打开；启动前无 await 复检 pin 活性、防卡顿心跳复活过期 pin，其他未覆盖提供方或 pin 失效时安全回退隔离路径。',
    },
    {
      date: '2026.12.14',
      ref: 'd127ddb7 / 2d7d8f24 (#9102/#9236)',
      url: 'https://github.com/bytedance/deer-flow/commit/2d7d8f24eb5eda7bfeee1163aa1c2dc66e4dcdcf',
      change:
        '【T-18-E2 演进】自动摘要失败后经 `ContextBudgetMiddleware` 与 `LLMErrorHandlingMiddleware` 仅对出站副本裁剪（预留系统提示与输出上限，超窗仅重试一次，普通 400 不触发，持久历史不变）；裁剪后经 `without_response_chain_id` 清除链式 ID，使预算裁剪与超窗重试的最终 Responses 请求省略 `previous_response_id`、重放保留历史（未裁剪照常沿用，检查点与原响应 ID 保留）。',
    },
    {
      date: '2026.12.14',
      ref: '0e4afd8b (#9020)',
      url: 'https://github.com/bytedance/deer-flow/commit/0e4afd8b1cf6cd07b75e33035ad7b9544abc4ab6',
      change:
        '【T-18-E3 演进】断点恢复场景（区别于 E1 批处理）将 Skill 名称与投影版本成对存入检查点私有通道；恢复复用前经 `task_tool` 校验并 pin 住同版本，同名同版本才共享沙箱，版本变更/缺失/校验失败一律 Fail-Closed 隔离运行。',
    },
    {
      date: '2026.12.14',
      ref: 'd34d8618 (#9235)',
      url: 'https://github.com/bytedance/deer-flow/commit/d34d8618d9e9a4e13cd638ea973e58018a4615be',
      change:
        '【T-18-E4 演进】`SubagentTokenCollector` 将子任务模型调用计入父 `RunJournal`（按实际模型归桶）：运行中不提前结算待定项，迟到用量可覆盖缺省记录，明确报零不标缺失，终态缺失记 `missing_usage_calls` 且不编造 Token，重复终态回报按 `source_run_id` 去重不双计（仅本地归集，不推断账单）。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #9261 / #9166 / #9245 / #9022 / #9135 / #9272',
      url: 'https://github.com/bytedance/deer-flow/pull/9261',
      change:
        '【T-18-E5/E6/E7/E8 演进】跨回合重用工具 ID 时优先按工具名归位最新回合并区分请求路径与历史快照配对差异（#9261）；关停时未启动已领批任务按原 owner 退租保 `attempt`，供应商暂时故障走退避且按 `on_tool_end` 决定是否计次（#9166/#9245/#9022）；主 Agent 问澄清时暂停旧排队输入防抢答，兼容终态退出与未进图失败（#9135）；补充控制台按本地日历日/DST 归日与命名时区 422 回退固定偏移，不把日报口径当计费或 Token 遗失（#9272）。',
    },
    {
      date: '2026.12.17',
      ref: '4e1441f',
      url: 'https://github.com/bytedance/deer-flow/commit/4e1441fe3710c8380d804cb9dddfb5e872f3bd65',
      change:
        '【T-18-E9 演进】压缩前经 `is_todo_reminder_message` 仅丢弃匹配的内部待办提醒，保留同名调用方消息作为普通历史，避免按名称误删用户输入。',
    },
    {
      date: '2026.12.17',
      ref: 'e01ac22',
      url: 'https://github.com/bytedance/deer-flow/commit/e01ac221afee55d64d1d39d717a92964ac788a97',
      change:
        '【T-18-E10 演进】在单次模型调用采集时即对 `cache_read` 按 `[0, input_tokens]` 限幅再汇总，防止单条越界记录污染其他调用统计（不代表供应商账单）。',
    },
    {
      date: '2026.12.20',
      ref: '64f6d83',
      url: 'https://github.com/bytedance/deer-flow/commit/64f6d83e43893e6af8abfe3590905537ebe5095c',
      change:
        '【T-18-E11 演进】`dangling_tool_call_middleware.py` 引入 `_unnamed_result_slots`，具名工具结果优先占槽，剩余才按位置配给早到无名结果，缺证不乱补（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: '2ca766d',
      url: 'https://github.com/bytedance/deer-flow/commit/2ca766d2c2f745391a2063721ec99ed80fb28aa9',
      change:
        '【T-18-E12 演进】`journal.py` 将真正完成但缺 Token 的调用记入 `missing_usage_calls`、排除空/失败响应，补报实际 0 时修订同一调用不重复计次（静态核验，不等同外部账单）。',
    },
    {
      date: '2026.12.22',
      ref: 'f8fa22e',
      url: 'https://github.com/bytedance/deer-flow/commit/f8fa22e2e23adef1ad27a17b9a006b7f39b56f8f',
      change:
        '【T-18-E13 演进】`context_window.py` 的 `_has_tool_calls` 同时覆盖普通、无效与原始工具调用，收紧预算时与对应 `ToolMessage` 成组裁剪不拆散（静态核验，仅测中间件）。',
    },
    {
      date: '2026.12.22',
      ref: '1389653',
      url: 'https://github.com/bytedance/deer-flow/commit/13896534e833fff52022f63ffd7ff44147958351',
      change:
        '【T-18-E14 演进】`token_collector.py` 在批次存在缺报用量调用时保留 `usage_missing` 状态，与实报 0 区分且不把部分金额当完整成本（静态核验，不是账单对账）。',
    },
  ],
  engineeringChecklist: [
    '不要只靠子代理的最终总结判断任务成败：在流式外层同步收集 `tool_receipts` 与 `bash_executions` 退出证据，使其免疫子代理内部压缩。',
    '把“触顶原因（`token_capped`/`turn_capped`/`loop_capped`）”从终态中独立出来，让有可用半成品的封顶运行能被主代理接力而不是整段作废。',
    '支持一次批派发内用 `depends_on` 声明 DAG 依赖并在入队前做拓扑判环，减少主代理串行等待轮次。',
    '用独立的 `execution_done_event` 栅栏把对外 `TIMED_OUT` 发布与底层沙箱/流/配额回收解耦，防止超时后泄漏沙箱容器。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-harness-long-running-apps', 'openai-harness-engineering'],
};

export default teardown;
