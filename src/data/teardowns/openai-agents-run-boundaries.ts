import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-run-boundaries',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2d094f436867dc060d15a02fc4ab1f5143ff73bb',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'openai/openai-agents-python 调度与持久化边界深拆：输入护栏并发门控与会话保存快路径',
  subtitle: '直读 run_internal/guardrails.py 与 session_persistence.py：看 OpenAI Agents SDK 如何界定“哪些调用可与输入检查并行、哪些必须等待，以及普通批次如何走会话保存快路径”',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'OpenAI Agents SDK 用基于 `ContextVar` 的 `_InputGuardrailToolGate` 区分四条边界：普通首轮工具可与输入护栏并行，拒绝只请求取消，不回滚已发生的外部动作；流式下一轮或正式切换 Agent 要等输入裁决；`Agent.as_tool()` 子 Agent 首次模型调用等父护栏，护栏内部的验证器则在独立作用域运行；会话持久化则对未落盘普通函数批次走免全量比对快路径，部分落盘或复杂批次自动回退。',
  keyFindings: [
    '**普通工具、子 Agent 和验证器的门控差异（`run_internal/guardrails.py`）**：默认并发模式下，普通首轮工具可先运行。触发 tripwire 后，`_reject_input_guardrail_tools()` 调用已注册的取消回调，但不会撤销已发生的外部动作；`Agent.as_tool()` 经 `agent_tool_input_guardrails()` 传递父级门控，子 Agent 首次模型调用前调 `wait_for_parent_input_guardrails()`（用 `asyncio.shield(parent.task)` 等待，取消权仍归父运行）；而输入护栏内部本身再调验证器 Agent 时，`run_single_input_guardrail()` 会开全新 `input_guardrail_tool_gate_scope()` 阻止验证器死等自己的裁决。',
    '**流式推进门（`run_internal/run_loop.py`）**：首轮可与输入检查重叠，但进入仍有轮次的 `NextStepRunAgain` 或正式应用 `NextStepHandoff` 前，循环先等待并检查输入裁决。拒绝时不推进；若有 `RunState`，标为不可恢复，不能绕过检查续跑。这个门不保证首轮工具或交接准备没有先执行。',
    '**流式并发护栏零漏报收集（`run_input_guardrails_with_queue`）**：多个输入护栏并发执行并按 `asyncio.as_completed` 逐条写入 `streamed_result.input_guardrail_results`；一旦某条触发 tripwire，先用 `_unreported_guardrail_results()` 捞出已完成但尚未被 `as_completed` 吐出的兄弟护栏结果，再触发工具取消、取消剩余护栏任务并挂接追踪 Span 错误。',
    '**会话持久化快路径与回退边界（`session_persistence.py`）**：`save_result_to_session()` 在 `already_persisted == 0` 且 `_is_plain_function_batch(new_items)` 为真时跳过昂贵的 `missing_outputs` 二次扫描直走快路；一旦处于部分已保存的续跑回合（`already_persisted > 0`）或包含自定义/复杂运行项，自动回退完整比对以防漏存工具输出。同时用 `prepare_compaction_model_input` / `record_compaction_model_response` 把自动压缩授权绑定到最近一次成功的模型交换摘要。',
  ],
  sourceFiles: [
    {
      path: 'src/agents/run_internal/guardrails.py',
      symbol: '_InputGuardrailToolGate / agent_tool_input_guardrails / wait_for_parent_input_guardrails / cancel_tools_on_input_guardrail_rejection / run_input_guardrails_with_queue',
      role: '输入/输出护栏并发调度与取消门控：区分普通首轮工具、`Agent.as_tool()` 子运行与护栏内嵌验证器的阻塞语义',
    },
    {
      path: 'src/agents/run_internal/session_persistence.py',
      symbol: 'save_result_to_session / admit_pending_input / prepare_compaction_model_input / record_compaction_model_response',
      role: '会话增量持久化与快路径判断：防流式重试重复写入、区分客户端与服务端会话输入接纳边界、绑定压缩授权摘要',
    },
    {
      path: 'src/agents/run_internal/run_loop.py',
      symbol: 'run_loop',
      role: '流式循环在 NextStepRunAgain / NextStepHandoff 前等待输入裁决，拒绝时阻止推进',
    },
  ],
  diagramTitle: 'openai/openai-agents-python · 输入护栏门控矩阵与会话持久化快路径（commit 2d094f4）',
  diagramCaption:
    '普通首轮工具可并行但已发生的副作用不会回滚；流式下一轮及正式交接等输入裁决。子 Agent 首次模型调用等父裁决，护栏内部验证器独立运行。',
  diagramSvg: `<svg viewBox="0 0 820 388" width="820" height="388" role="img" aria-label="OpenAI Agents SDK 输入护栏门控与会话保存快路径">
  <defs>
    <marker id="oa-run-openai" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--openai)" />
    </marker>
    <marker id="oa-run-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="360" rx="14" fill="var(--bg-elevated)" stroke="var(--openai)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--openai)" font-size="13.5" font-weight="800">openai/openai-agents-python · Input Guardrail Gate Matrix + Session Save Fast Path</text>

  <!-- Box 1: Ordinary First-Turn Tools -->
  <rect x="34" y="58" width="236" height="118" rx="10" fill="var(--openai-soft)" stroke="var(--openai-border)" />
  <text x="152" y="80" text-anchor="middle" fill="var(--openai)" font-size="12" font-weight="700">普通首轮工具：可并行</text>
  <text x="152" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">与输入护栏并发启动降延迟</text>
  <text x="152" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">注册 cancel 回调至 tool_gate</text>
  <text x="152" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">拒绝时请求取消在途工具</text>
  <text x="152" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10">已发生的外部动作不会回滚</text>

  <!-- Box 2: Agent.as_tool() -->
  <rect x="292" y="58" width="236" height="118" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="410" y="80" text-anchor="middle" fill="var(--warn-text)" font-size="12" font-weight="800">Agent.as_tool()：首调前等待父护栏</text>
  <text x="410" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">经 _agent_tool_parent 继承父门</text>
  <text x="410" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">asyncio.shield(parent.task) 等待</text>
  <text x="410" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">父级保留取消权，子停不误杀父</text>
  <text x="410" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10">父拒批则子侧直抛 Tripwire</text>

  <!-- Box 3: Validator inside Guardrail -->
  <rect x="550" y="58" width="236" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="668" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12" font-weight="700">护栏内嵌验证器：隔离防自锁</text>
  <text x="668" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">新开 input_guardrail_tool_gate_scope</text>
  <text x="668" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">清空 _agent_tool_parent 引用</text>
  <text x="668" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">验证器绝不死等自身护栏裁决</text>
  <text x="668" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10">嵌套退出 finally 自动还原 Token</text>

  <rect x="34" y="191" width="752" height="53" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="212" fill="var(--warn-text)" font-size="12.5" font-weight="700">流式推进：下一轮模型 / 正式切换 Agent 前，先等输入裁决</text>
  <text x="52" y="231" fill="var(--text-secondary)" font-size="11">拒绝则不推进；已执行的首轮操作不撤销，也不能绕过检查续跑。</text>

  <!-- Bottom: Session Persistence Fast Path -->
  <rect x="34" y="259" width="752" height="96" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="283" fill="var(--text)" font-size="12.5" font-weight="700">会话持久化快路径与回退边界（session_persistence.py）</text>
  <text x="52" y="305" fill="var(--text-secondary)" font-size="11.5">• 快路径：already_persisted == 0 且 _is_plain_function_batch(new_items) → 跳过 missing_outputs 扫描，按切片直接落盘</text>
  <text x="52" y="327" fill="var(--text-secondary)" font-size="11.5">• 回退路径：部分已保存回合、自定义项或 held batch 结算 → 恢复全量配对与去重比对，防止流式重试重复或孤儿工具输出污染会话</text>
</svg>`,
  sections: [
    {
      heading: '1. 四条执行边界的输入护栏门控',
      body: [
        '在流式 Agent 运行时里，如果每轮都串行等所有输入护栏跑完才发模型请求，首字延迟（TTFT）会显著增加；但如果完全放任并发，子 Agent 工具可能在父输入被判违规前就已经发起外部模型调用。`src/agents/run_internal/guardrails.py` 用两个 `ContextVar`（`_input_guardrail_tool_gate` 与 `_agent_tool_parent`）配合 `run_loop.py` 的状态推进，划清下列四条边界：',
      ],
      bullets: [
        '**普通首轮工具（可并行，不可假定回滚）**：`run_in_parallel` 默认开启；输入检查可与首轮模型、普通工具重叠。此前已拒绝就抛 `InputGuardrailTripwireTriggered`；运行中才拒绝就调用已注册的取消回调。若工具已经写入记录或发出通知，取消不会撤销它。对不能先执行的操作，可配置 `run_in_parallel=False`，让相应输入检查先于首轮模型请求。',
        '**流式下一轮或正式交接（等待输入裁决）**：如果首轮返回 `NextStepRunAgain` 且还有轮次，或返回 `NextStepHandoff`，`run_loop.py` 在进入下一轮或切换当前 Agent 前先等待输入护栏任务并检查 tripwire。拒绝时，已有的 `RunState` 标为不可恢复；先前工具记录仍可保留，不意味着交接准备工作也全部在门后。',
        '**`Agent.as_tool()` 子 Agent（首次模型调用前阻塞等父裁决）**：父运行经 `agent_tool_input_guardrails()` 把自己的门控传递给子运行；子运行在真正发出首次模型请求前调用 `wait_for_parent_input_guardrails()`，使用 `await asyncio.shield(parent.task)` 等待父护栏出结果——既阻止未过审的输入被子模型消费，又确保子任务提前取消时不会连坐取消父级护栏任务。',
        '**护栏内部验证器（新 Scope 隔离防死锁）**：当输入护栏自身用一个小模型 Agent 做合规审查时，`run_single_input_guardrail()` 显式进入一个全新的 `input_guardrail_tool_gate_scope()` 并把 `_agent_tool_parent` 置空，避免验证器卡死在等待自己所属护栏的结果上。',
      ],
    },
    {
      heading: '2. 会话持久化快路径与压缩授权绑定（`session_persistence.py`）',
      body: [
        '`src/agents/run_internal/session_persistence.py` 承担流式重试、工具输出补齐与跨回合持久化，重点解决了“常见场景零冗余扫描”与“异常/中断场景绝不丢项或重项”之间的平衡：',
      ],
      bullets: [
        '**普通整批快路径 vs 复杂批次回退**：`save_result_to_session()` 先按 `run_state._current_turn_persisted_item_count` 切片未保存项；当 `already_persisted == 0` 且 `_is_plain_function_batch(new_items)` 成立时，所有普通函数调用与输出均已完整落在该切片内，直接跳过 `missing_outputs` 扫描；反之对部分已保存回合或含自定义项的批次保留完整比对。',
        '**客户端 vs 服务端待接纳输入边界**：`admit_pending_input()` 对客户端托管会话在模型调用前即落盘并清空 `pending_input`，而对 `OpenAIServerConversationTracker` 服务端托管会话则保持 pending，直到 `commit_server_pending_input()` 确认服务端已接收响应后才提交。',
        '**自动压缩仅信任最近成功交换**：`prepare_compaction_model_input()` 先清空旧交换记录再算输入摘要元组，直到请求成功才由 `record_compaction_model_response()` 写入 `(input_digests + response_digests, reasoning_item_id_policy)`，防止失败请求复用上一轮过期证据误触发压缩。',
      ],
    },
  ],
  invariants: [
    '取消请求不是事务回滚；流式首轮已执行的外部动作可能仍然存在，输入检查未通过时不得推进到下一轮模型或正式交接。',
    '子 Agent 工具等待父级输入护栏必须使用 `asyncio.shield(parent.task)`，取消权归父运行独占，子运行提前终止绝不能取消父护栏。',
    '护栏内部调用的验证器 Agent 必须运行在独立 `input_guardrail_tool_gate_scope()` 下，严禁继承外层 `_agent_tool_parent` 导致死锁。',
    '流式护栏触发 tripwire 退出前必须调用 `_unreported_guardrail_results()` 回收已完成但未出队的兄弟护栏结果，保证观测记录不丢失。',
    '只要存在本地延续输出（`_LOCAL_CONTINUATION_OUTPUT_TYPES`，含工具输出与托管 MCP 审批响应）尚未关联到对应响应链，就必须推迟该响应的自动压缩。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: '基于 Effect `Deferred` 与 `PermissionPolicy` 代数树在工具执行前挂起审批，护栏偏静态策略 + 插件钩子',
      tradeoff: 'OpenCode 的权限代数更适合本地文件/命令细粒度放行；OpenAI Agents SDK 的 `ContextVar` 护栏门控则专为“LLM 异步内容安全检查与主循环并发重叠”优化延迟。',
    },
    {
      repo: 'National-Compute/allen',
      approach: '持久化租约 + 步进事务 `commit_step` + 失败即 `Fail-Closed` 的强一致状态机',
      tradeoff: 'Allen 面向跨进程崩溃恢复；OpenAI Agents SDK 的 `session_persistence.py` 则侧重单进程流式重试幂等与 OpenAI Responses/Conversations 服务端会话协同。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '2d094f4',
      url: 'https://github.com/openai/openai-agents-python/commit/2d094f436867dc060d15a02fc4ab1f5143ff73bb',
      change: '首次建立 OpenAI Agents SDK 调度与持久化边界源码拆解：覆盖输入护栏三类门控（PR #6524）与会话持久化快路径（#6249）。',
    },
    {
      date: '2026.12.10',
      ref: '#6524',
      url: 'https://github.com/openai/openai-agents-python/blob/2d094f436867dc060d15a02fc4ab1f5143ff73bb/src/agents/run_internal/run_loop.py#L2188-L2208',
      change: '同一上游版本的内容更正：取消不回滚已发生的外部动作；补上流式下一轮与正式交接的输入裁决门，以及三种合成验收用例。',
    },
  ],
  engineeringChecklist: [
    '用假的本地回执和可延迟的输入检查验收：并发拒绝时首轮回执可以保留但无下一轮或正式交接；阻塞拒绝时首轮模型和工具均不启动；并发通过时后续步骤只在检查放行后开始。不要用真实外部写入演示。',
    '若让输入安全护栏与首轮工具并发以压低 TTFT，务必给子 Agent 工具在首次模型调用前加 `asyncio.shield` 等待门，并给护栏内嵌验证器开独立 `ContextVar` 作用域防死锁。',
    '会话增量保存应为“未落盘的普通工具批次”设快路径，同时对“部分已落盘续跑 / 自定义项 / 中断暂存批次”回退完整去重与配对校验。',
    '区分客户端会话（发请求前即可落盘新输入）与服务端托管会话（收到成功响应后才确认接纳），避免网络失败造成客户端与服务端历史分叉。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp'],
  relatedArticleIds: ['openai-unrolling-codex', 'anthropic-building-effective-agents'],
};

export default teardown;
