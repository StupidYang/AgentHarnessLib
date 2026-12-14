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
  title: 'bytedance/deer-flow 长程 SuperAgent Subagent 深拆：抗压缩证据保留、DAG 批依赖与封顶状态契约',
  subtitle: '直读 backend/packages/harness/deerflow/subagents/*：看字节如何为长程多 Agent 协作构建“可验收证据链 + 有向无环批调度 + 准入与生命周期栅栏”',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '字节跳动 Deer-Flow 2.0 将子代理委派打磨成面向长程复杂任务的生产级执行引擎：通过按流式分块累积 `bash_executions` 与 `tool_receipts` 让验收证据免疫中途摘要压缩，用 `stop_reason` 区分“干净完成”与“触顶截断但有可用产物”，并以 `TopologicalSorter` DAG 批依赖、`execution_done_event` 清理栅栏和独立沙箱租约实现高可靠多 Agent 批处理。',
  keyFindings: [
    '**抗压缩的流式验收证据累积（`executor.py`, RFC `#4651`）**：`SubagentResult` 在子代理运行期间逐个流式 chunk 累积 `bash_executions`（按结果消息 ID 归并，携带退出 `status_marker` 与沙箱 `shell_persistent` 标志）与 `tool_receipts`——即便子代理因长程运行触发了中途摘要压缩把早期消息折叠掉，父代理验收 `tests_passed:<command>` 所需的真实执行证据也绝不会丢失，且 `shell_persistent` 无法识别时匹配器 Fail-Closed。',
    '**`stop_reason` 与终态解耦（`#3875`）**：当子代理撞到护栏上限（`token_capped` / `turn_capped` / `loop_capped`）提前结束时，若已产出可用部分结果，`status` 仍为 `COMPLETED`（保留 `result`）同时在 `stop_reason` 标明封顶原因；无可用输出才置 `FAILED`。让主代理能精确区分“真正做完”与“额度用尽但半成品可继续接力”。',
    '**DAG 批依赖与生命周期清理栅栏（`batch_dependencies.py` + `executor.py`）**：原生子代理批任务支持通过 `depends_on` 声明子任务间依赖，由标准库 `graphlib.TopologicalSorter` 强校验唯一键、合法引用与无环拓扑；每个子代理配有 `execution_done_event` 内部生命周期栅栏，确保在流关闭、沙箱释放、扩展通知与容量配额归还全部落定后才放行清理，即便 `TIMED_OUT` 提前对外发布也能防止资源泄漏。',
  ],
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
      heading: '1. 抗压缩证据链：用运行期流式收据替代“听子代理口头汇报”',
      body: [
        '在长程多 Agent 协作里，主代理最常踩的坑是轻信子代理一句“所有测试已通过”。如果子代理运行了 30 步并在第 20 步触发了上下文压缩，连子代理自己都可能记混测试结果。',
        '`backend/packages/harness/deerflow/subagents/executor.py` 在 `SubagentResult` 中引入了两套硬证据结构（RFC `#4651`）：',
      ],
      bullets: [
        '**流式逐块累积 `bash_executions`**：在子代理流式输出每个 chunk 时实时抽取 bash 类工具执行记录（按结果消息 ID 去重合并），同时记录退出码标记 `status_marker` 与沙箱 `shell_persistent` 标志。因为是在流式外层累积，子代理内部的上下文摘要压缩绝不会擦除已观测到的测试证据，主代理可直接核验 `tests_passed:<command>` 验收叶节点。',
        '**独立 `tool_receipts` 收据**：精确区分 `None`（流开始前取消、未开启或采集失败）与 `[]`（成功运行且确实零工具调用），避免把“采集故障”与“真的没调工具”混为一谈。',
        '**双 ID 隔离防碰撞**：服务端生成的 `task_id` 与模型 Provider 返回的 `external_task_id` 严格分栏，注释明确提醒“不同父回合里 Provider 的 `tool_call_id` 可能重复”，防止主键碰撞覆盖执行记录。',
      ],
    },
    {
      heading: '2. 护栏封顶语义、DAG 批调度与资源回收栅栏',
      body: [
        '长程子代理的另一个难点是超时、额度封顶与批量并发下的资源管理。Deer-Flow 给出了非常干净的状态机切分：',
      ],
      bullets: [
        '**`stop_reason` 与终态解耦**：撞到 `token_capped`、`turn_capped` 或 `loop_capped` 护栏时，如果子代理已经产出可用阶段结果，`status` 记为 `COMPLETED` 并保住 `result`，同时把封顶原因写在 `stop_reason` 里，方便主代理决定直接采纳还是续派下一棒；无可用结果才置 `FAILED`。',
        '**DAG 原生批处理（`batch_dependencies.py`）**：允许主代理在一次批派发中通过 `depends_on` 声明子任务先后依赖，先用 `graphlib.TopologicalSorter` 校验唯一键与无环图再调度，省去主代理反复轮询串联多阶段子任务的 Token 开销。',
        '**`execution_done_event` 生命周期栅栏**：即使配置超时提前对外发布了 `TIMED_OUT`，内部的 `execution_done_event` 也必须等到流关闭（超 10 秒记慢告警）、沙箱租约释放、扩展回调（3 秒超时）与并发配额归还全部完成后才打开，杜绝僵尸沙箱泄漏。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-18-E1）：异步批处理的 Skill 视图版本固定与 `ThreadSkillViewPin` 租约（#8938）',
      body: [
        '在 `#8760` 引入独立 Skill 视图后，持久异步批处理 Worker（`batch_task`）在构造 `SubagentExecutor` 时没有继承主代理（Lead）的沙箱 Skill 视图，导致每个声明了 Skill 的子任务都尝试新建独立视图；在不支持线程数据挂载的沙箱提供方（如 `OpenSandboxProvider`）上，子任务首次调用沙箱工具即以 `"cannot share the thread workspace"` 失败。',
        '2026-12 上游合入 `#8938`（提交 `79448fc`）后，批处理任务通过 **Skill 视图版本固定（`ThreadSkillViewPin`）** 实现了受控的父子共享与安全降级：',
      ],
      bullets: [
        '**何时固定 Skill 视图版本：** 主代理提交 `batch_task` 时即将当前的沙箱 Skill 视图及精确的线程视图版本（thread view revision）写入执行规格（execution spec），并由公共 `skill_view` 模块统一供中间件与 Worker 读取，确保两者对 Skill 列表的判定口径一致。',
        '**父任务结束后仍可安全共享（直到清理栅栏打开）：** 子任务只有在成功持有对应精确视图版本的 `ThreadSkillViewPin` 时，才以 `parent_sandbox_skills` 共享主代理沙箱；即使主任务已结束或子任务触发硬超时提前发布终态，Worker 的 `finally` 与 detached release 路径也不再凭终态立即撤 pin，而是将 pin 移交给等待 `result.execution_done_event` 清理栅栏的 waiter（按 Worker 生命周期节拍轮询，每租期至少 3 次并按剩余时间封顶休眠，超出一整个租期则自然过期），避免流与沙箱还在拆卸时视图已被重建。',
        '**防陈旧续租与启动前复检：** `ThreadSkillViewPin.refresh()` 在锁内先检查是否已过期再写续约，杜绝卡顿心跳复活已失效 pin（失效即走 pin-loss 取消路径）；Worker 在启动前最后一次租约续期后还会**无 `await` 间隙地复检 pin 活性**，若已失效则自动退回隔离路径并在后台释放旧 pin。',
        '**提供方覆盖边界（OpenSandbox vs 其他提供方）：** 只有支持保留线程 Skill 视图版本的提供方（目前源码明确覆盖 **OpenSandbox**）才能走共享视图路径；其他未覆盖保留视图能力的提供方，或当线程 Skill 投影已发生变化/pin 失效时，子任务仍保持原有隔离执行路径，不强行共享。',
      ],
      callout: {
        type: 'insight',
        title: '边界说明',
        content:
          '上述机制基于上游提交 `79448fc`（`#8938`）源码与提交记录核验：视图共享依赖精确版本 pin 与支持该能力的沙箱提供方（OpenSandbox），其他提供方不作泛化承诺；若清理耗时超过单次租期，pin 会按 TTL 过期而非无限占住线程视图。',
      },
    },
    {
      heading: '5. 2026.12 演进（T-18-E2 / T-18-E3 / T-18-E4）：超窗请求裁剪与 Responses 重放、断点恢复视图校验与子任务用量入账',
      body: [
        '2026-12-10 至 12-13 上游连续合入了三组关键稳健性演进，分别补齐了“自动摘要失败后的模型请求边界”、“断点恢复后的子 Agent 视图隔离”以及“子任务 Token 缺失时的父账本归集”：',
      ],
      bullets: [
        '**T-18-E2 · 自动摘要失败后的出站裁剪与 Responses 链重放（`#9102` `d127ddb7` + `#9236` `2d7d8f24`）：** 自动摘要跳过或失败时，持久历史保持不变；`ContextBudgetMiddleware` 与 `LLMErrorHandlingMiddleware` 只在出站请求副本上经 `context_window.py::trim_messages_to_budget()` 按 `context_window`（扣除系统提示、输出上限与框架开销）保住系统提示、当前轮次与工具配对，先摘要化旧工具输出再删最旧轮次。服务端仍报上下文溢出时识别溢出码后仅裁剪**重试一次**，再次失败即退出；普通 400 不触发此分支，重试前后持久历史与检查点一致。`#9236` 进一步在裁剪后的出站副本上调用 `without_response_chain_id(message)` 清除链式响应 ID——因此**未裁剪对照组可沿用 `previous_response_id`**，而**预算主动裁剪和超窗重试均省略该字段**，确保最终序列化的 Responses 请求 `input` 携带保留历史与当前问题而不含已裁内容，原检查点与存储响应 ID 均保持不变。',
        '**T-18-E3 · 断点恢复后子 Agent 复用父 Skill 视图的版本校验（`#9020`，固定提交 `0e4afd8b`）：** 区别于 `E1`（`#8938`）的异步批处理视图固定，本演进针对的是检查点断点恢复（含从待执行工具节点恢复）场景。`sandbox/middleware.py` 与 `skill_view.py` 将父视图的 Skill 名称与投影版本（projection revision）成对持久化在同一私有通道中（仅当存在版本或需清除旧值时写出该键，不破坏旧消费者结构）。恢复后 `task_tool.py` 必须通过现有 pin 机制核验并持有该版本（且运行期续租、直到 teardown 释放）：**同名且同版本才允许复用父沙箱**；同名但版本已变更、版本缺失、提供方无法确认或 pin 失败一律 **Fail-Closed 隔离运行**。',
        '**T-18-E4 · 子任务模型调用入父 RunJournal 账本（`#9235`，固定提交 `d34d8618`）：** `subagents/token_collector.py::SubagentTokenCollector` 将记录改为按 `source_run_id` 索引并标记 `count_call: 1`，按响应实际 `model_name` 归桶：进度快照调用 `snapshot_records(include_pending=False)` **不提前结算待定项**（允许后续回调补报实测用量覆盖缺省记录；正数用量 > 明确报告零 > 缺失用量）；任务终态快照（含完成、取消、超时）若仍缺用量，计一次调用并递增该模型的 `missing_usage_calls`（不编造 Token、费用保持未知，且不混入 task/batch 的 Token 汇总）；明确报告零则计一次调用且不标缺失；重复终态回报按 `source_run_id` 去重不双计。此机制仅验证本地 RunJournal 归集，不推断服务商账单。',
      ],
      callout: {
        type: 'warning',
        title: '核验范围说明',
        content:
          '上述 E2/E3/E4 结论均基于对应固定提交（`d127ddb7`、`2d7d8f24`、`0e4afd8b`、`d34d8618`）的源码、文档与单测静态核验，上游合入不等同于已随正式版本发布，亦未打线上 API。',
      },
    },
  ],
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
