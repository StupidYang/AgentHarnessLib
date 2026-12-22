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
  title: 'OpenAI Agents SDK 怎么一边做安全检查、一边抢跑回复，还不会把子 Agent 卡死？',
  subtitle: '拆解 openai/openai-agents-python：输入护栏什么时候能并发抢跑、什么时候必须停下来等，以及会话保存怎么走快路径',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '做对话 Agent 时，如果每次都要等安全审核（输入护栏）跑完才开始调模型，用户等首字输出会非常慢；但如果放任所有操作并发抢跑，又可能把违规输入直接喂给子 Agent。OpenAI Agents SDK 用四条清晰的门控边界解决了这个矛盾，还顺手给会话保存配了“普通批次走快路、复杂续跑走全检”的双轨策略。',
  keyFindings: [
    '**哪些能并发抢跑、哪些必须等审核过关，划出四条硬边界**：普通首轮工具可以和输入护栏并行抢跑来压低延迟（但被拒后只会发取消请求，**不会回滚已经做完的外部动作**）；进入流式下一轮或正式交接（Handoff）给别的 Agent 前必须等输入裁决；`Agent.as_tool()` 子 Agent 首次调模型前必须等父护栏；而护栏自己内部调的小模型验证器则在独立作用域里跑，防止“等自己审核自己”死锁。',
    '**多个护栏并发跑时，绝不漏掉已经算完的兄弟结果**：流式模式下多个输入护栏并发执行，只要其中一个亮红灯（tripwire），系统会先捞出其他已经跑完但还没吐出来的结果，再通知取消在途工具和剩余护栏，保证观测日志完整。',
    '**会话保存分快慢两条路，压缩只认最近一次成功交换**：如果是还没落过盘的普通函数调用批次，直接切片落盘跳过耗时的全量缺项扫描；遇到部分已保存的续跑回合或复杂项，自动退回完整配对校验防重防漏；自动压缩也只绑定最近一次成功的模型响应摘要，绝不用失败请求的过期状态乱压缩。',
  ],
  storyGuide: {
    scenario:
      '**OpenAI Agents SDK** 是 OpenAI 官方的 Python Agent 开发框架。在线上对话产品里，为了防违规输入，通常要给 Agent 配上“输入安全护栏（Input Guardrails）”，同时还要把每轮对话增量存进会话数据库。',
    problem:
      '这里藏着一个经典的“速度 vs 安全”两难：如果每轮都先死等安全审核跑完才调模型，用户等第一个字出来会慢半拍；但如果全放开并发抢跑，违规输入可能早就喂给了子 Agent，或者护栏里内嵌的小模型验证器还会死等自己的裁决直接死锁。',
    options: [
      {
        name: '方案 A：全程串行，先等所有护栏跑完再调模型',
        how: '不管什么场景，一律等输入检查全部通过才发主模型请求。',
        pros: '最安全，绝不会提前执行任何工具。',
        cons: '每轮首字延迟（TTFT）硬生生多出一截，实时对话体验卡顿。',
      },
      {
        name: '方案 B：所有操作无脑全并发，被拒后再尝试取消',
        how: '主模型、工具、子 Agent 全和护栏同时跑。',
        pros: '首字延迟最低。',
        cons: '未过审的输入直接烧掉子 Agent 额度，护栏内部再调验证器 Agent 还会触发死锁。',
      },
      {
        name: '方案 C：按四条执行边界精细门控 + 会话保存快慢双轨',
        how: '普通首轮工具可并行（注明取消不回滚，敏感操作可关并发）；下一轮/交接与子 Agent 首次调用必须等裁决；护栏内验证器开独立作用域防死锁。',
        pros: '压低首字延迟的同时守住多轮推进和子 Agent 边界，绝不死锁，普通批次保存走快路。',
        cons: '开发者必须清楚“并发取消不等于事务回滚”，高危首轮动作要显式配 `run_in_parallel=False`。',
        chosen: true,
      },
    ],
    whyThis:
      '真实生产里不能一刀切地牺牲延迟或安全。OpenAI Agents SDK 用 `ContextVar` 把四种调用场景的等待时机精确划开，让低延迟和安全边界各得其所。',
    solutionSteps: [
      '**普通首轮工具默认并发，但明确取消 ≠ 回滚**：被拒后发取消回调；对不能提前执行的写操作，显式设 `run_in_parallel=False`。',
      '**下一轮与正式交接（Handoff）前必等输入裁决**：被拒即停步，且把 `RunState` 标为不可恢复，绝不绕过检查续跑。',
      '**子 Agent 首次调模型用 `asyncio.shield` 等父护栏**：既防白烧子模型，又防子取消误杀父护栏；护栏内验证器开新作用域防死锁。',
      '**会话保存快慢双轨**：未落盘普通批次走免扫描快路，部分落盘续跑退回全量配对校验；区分客户端与服务端会话提交时机。',
    ],
  },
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
    {
      id: 'memory-cancel-guard',
      commitSha: '9d839c474599dfd4b2490a527f99c4126fe80bff',
      path: 'src/agents/run.py',
      symbol: 'sandbox_runtime.cleanup',
      lines: [2518, 2550],
      role: '演进第一步（`9d839c4`）：把 `sandbox_runtime.cleanup()` 放进记忆入队之后的 `finally`，确保记忆入队被取消时仍释放沙箱；此时 `dispose_resolved_computers` 与 span 收尾仍在 `finally` 外。',
    },
    {
      id: 'nested-teardown-finally',
      commitSha: 'f7ac2cad8e334d781edc43ec7e1b7362093242f1',
      path: 'src/agents/run.py',
      symbol: 'dispose_resolved_computers',
      lines: [2536, 2565],
      role: '演进第二步（`f7ac2ca`）：用嵌套 `finally` 串联沙箱清理、computer 释放与 tracing span 收尾，防止在清理阶段中途取消导致后续资源泄漏。',
    },
    {
      id: 'test-teardown-cancel',
      commitSha: 'f7ac2cad8e334d781edc43ec7e1b7362093242f1',
      path: 'tests/sandbox/test_runtime.py',
      symbol: 'test_runner_releases_resources_when_cancelled_during_teardown',
      lines: [3137, 3197],
      role: '在 `model` / `memory` / `pre_stop` / `dispose` 四个清理阶段分别注入取消，验证沙箱删除、computer 释放、span 闭合与并发锁归还。',
    },
    {
      id: 'nonstream-run-cancel',
      commitSha: 'efd5a2db80cca05c4f45d4bc4cc2ec17f5d2e536',
      path: 'src/agents/run_internal/run_cancellation.py',
      symbol: '_Owner',
      lines: [117, 160],
      role: '演进（T-21-E3）：非流式运行协作式停止状态机（`_Owner` / `_Callback` / `_forwarded_stop`），在模型解析、工具发现、应用回调和并发容量等待前检查停止信号。',
    },
    {
      id: 'test-nonstream-run-cancel',
      commitSha: 'efd5a2db80cca05c4f45d4bc4cc2ec17f5d2e536',
      path: 'tests/test_run_cancellation_dispatch.py',
      symbol: 'test_stopped_approval_resume_skips_discovery_and_can_retry',
      lines: [94, 145],
      role: '对照回合接受后、审批恢复发现前、准备阶段应用回调前、发现后归还连接及容量等待中触发 stop 时的阻断、清理与 Runner 再用。',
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
      heading: '1. 一边安检、一边抢跑：四条必须分清的并发门控边界',
      body: [
        '做实时对话 Agent，如果每轮都老老实实等所有内容安全检查（输入护栏）跑完才去调模型，首字延迟（TTFT）会明显变慢；但如果放任所有调用一起抢跑，违规输入可能早就喂给了子 Agent。`guardrails.py` 配合 `run_loop.py` 划出了四条非常清晰的界线：',
      ],
      bullets: [
        '**普通首轮工具：默认可以并发抢跑，但取消 ≠ 回滚**：开启默认并发（`run_in_parallel=True`）时，首轮模型和普通工具会和输入护栏同时启动。如果护栏半路亮红灯，系统会调用取消回调去拦在途工具——但**如果工具已经发了邮件或写了库，取消不会帮你回滚**。所以对“绝对不能先执行”的危险操作，必须配成 `run_in_parallel=False` 先审后跑。',
        '**流式下一轮或正式交接（Handoff）：必须等输入裁决落地**：首轮可以重叠，但只要要进入下一轮模型（`NextStepRunAgain`）或正式把控制权交给另一个 Agent（`NextStepHandoff`），循环必须停下来等输入护栏出结果。一旦被拒立刻停步，已有的 `RunState` 也会标成不可恢复，绝不能绕过检查续跑（但注意，这不保证首轮工具或交接准备工作之前没先跑过）。',
        '**`Agent.as_tool()` 子 Agent：第一次调模型前必须等父护栏**：子 Agent 通过 `ContextVar` 继承父级的门控，在真正发出首次模型请求前会用 `asyncio.shield(parent.task)` 等父护栏放行——既防止违规输入白烧子模型，又保证子任务自己提前取消时不会误杀父级护栏。',
        '**护栏自己内部调的验证器 Agent：单独开新作用域防死锁**：如果输入护栏本身也用一个小模型 Agent 来审合规，`run_single_input_guardrail()` 会专门开一个全新的 `input_guardrail_tool_gate_scope()` 并清空父引用，防止验证器死等自己所属护栏的裁决。',
      ],
    },
    {
      heading: '2. 会话保存怎么既不慢、又绝不漏存或重复存？',
      body: [
        '流式运行随时可能重试或中断，`session_persistence.py` 在“正常情况少干活”和“异常情况绝不出错”之间做了非常务实的切分：',
      ],
      bullets: [
        '**没落过盘的普通工具批次走快路，复杂续跑退回全量比对**：`save_result_to_session()` 先切出本轮还没保存的新增项；如果本轮之前一条都没存过（`already_persisted == 0`）且全是普通函数调用/输出，直接跳过昂贵的缺项扫描切片落盘；一旦遇到部分已保存的续跑回合或自定义复杂项，自动退回完整配对与去重比对。',
        '**分清客户端托管与服务端托管会话**：本地客户端会话在发模型请求前就可以把新输入落盘；而服务端托管会话（`OpenAIServerConversationTracker`）必须先挂着 `pending_input`，等服务端明确返回成功响应后才确认提交，防止网络报错导致两边历史分叉。',
        '**自动压缩只认最近一次成功的模型交换**：每次发请求前先清空旧记录，只有拿到成功响应才写入摘要；如果本地还有未关联到响应链的工具输出或审批响应，自动压缩必须推迟。',
      ],
    },
    {
      heading: '3. 2026.12 演进：暂停恢复后，shell / patch 工具必须重查当前权限规则（`#6692`）',
      body: [
        '当一个运行因人工审批暂停并在稍后恢复时，期间审批策略或工具规则可能已经变化。`#6692`（`3663006`）在 `run_steps.py`、`tool_actions.py`、`tool_planning.py` 与 `turn_resolution.py` 中将“之前存下的审批状态”和“恢复后的实时权限判断”彻底拆开：',
      ],
      bullets: [
        '**三类对照核验**：恢复执行 shell 与 apply-patch 工具前重新核查当前规则——① 规则仍许可 → 正常执行；② 规则已变严 → 拒绝沿用旧放行，要求按新规则重新确认；③ 明确拒绝 → 立即阻断不执行。全套经 `test_native_tool_resume_binding.py` 替代工具夹具验证，不执行真实命令。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-21-E2）：取消发生在 runner 清理阶段，后续资源还会释放吗？',
      body: [
        '在 Python `asyncio` 中，`CancelledError` 属于 `BaseException` 而非 `Exception`，普通的 `except Exception` 根本拦不住它。commit `9d839c47` 先把 `sandbox_runtime.cleanup()` 挪进了记忆入队（`enqueue_memory_result` / `enqueue_memory_payload`）之后的 `finally` 块，避免记忆入队被取消时沙箱泄漏；但当时 `dispose_resolved_computers()` 以及 `current_span.finish()` / `current_task_span.finish()` 仍留在外层，若取消刚好发生在沙箱 `pre_stop` 清理阶段，computer 与追踪 span 依旧会漏掉。',
        '随后的 commit `f7ac2cad` 把沙箱清理、computer 释放和 span 收尾改成了三层嵌套 `finally`。上游测试 `test_runner_releases_resources_when_cancelled_during_teardown` 用 stub 沙箱和假模型在 `["model", "memory", "pre_stop", "dispose"]` 四个阶段分别暂停并触发 `run.cancel()`：四种情况下都断言 `session.shutdown_calls == client.delete_calls == 1`、`disposed_by == [run]`、agent/task span 正常闭合，并且同一个 agent 可以立刻跑起第二次 `Runner.run`（证明并发守卫已归还）。注意该测试使用的是 `_FakeClient` / `FakeComputer` stub，不代表所有真实外部资源提供方在清理中途取消时都无副作用。',
      ],
      evidence: ['memory-cancel-guard', 'nested-teardown-finally', 'test-teardown-cancel'],
    },
    {
      heading: '5. 2026.12 演进（T-21-E3）：非流式 Runner 收到 stop 后，哪些入口会阻止下一步工具工作？',
      body: [
        '在非流式 `Runner` 运行中，取消不是等整个回合自然结束才生效，而是通过 `run_cancellation.py`（`efd5a2db`）中的协作式停止作用域（`_Owner`、`_Callback` 与 `_forwarded_stop`）向下传播停止状态。上游在五个关键入口前检查是否已收到 stop：① 回合已接受但尚未解析模型（`test_stop_after_accepted_turn_skips_model_resolution`）；② 审批恢复后尚未开始工具发现（`test_stopped_approval_resume_skips_discovery_and_can_retry`）；③ Agent 准备阶段调用应用回调前（`test_preparing_agent_checks_stop_before_using_application_callback`）；④ 工具发现被停止后归还连接（`test_return_connection_after_stopped_discovery`）；⑤ 等待并发容量时被停止（`test_stop_while_waiting_for_capacity`）。',
        '这些检查点保证收到协作式 stop 后不再启动下一步工具发现或调度，并及时清理连接/锁，使同一个 `Runner` 可以干净地发起下一次重试或新运行。边界同样需要说清：该机制属于协作式门控，**不承诺强杀已经在外部进程或远端服务里跑起来的工具**。',
      ],
      evidence: ['nonstream-run-cancel', 'test-nonstream-run-cancel'],
    },
  ],
  verification: {
    input:
      '固定提交 `f7ac2cad` 的 `test_runner_releases_resources_when_cancelled_during_teardown`（以及 `9d839c47` 对比）：在 `model`、`memory`、`pre_stop`、`dispose` 四个清理阶段分别挂起并取消 `Runner.run` 任务，随后对同一 agent 发起第二次运行。',
    assertion:
      '四个阶段取消后均抛出 `CancelledError`，且 `session.shutdown_calls == client.delete_calls == 1`、`disposed_by == [run]`、agent/task span 闭合、第二次运行成功返回 `"two"`。',
    result:
      '本轮未在本地安装 `openai-agents` 依赖运行 pytest；T-21-E2 演进结论基于固定提交 `9d839c474599dfd4b2490a527f99c4126fe80bff` 与 `f7ac2cad8e334d781edc43ec7e1b7362093242f1` 源码及测试静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit:
      '上游测试仅使用 `_FakeClient` / `_FakeSession` / `FakeComputer` stub，未覆盖真实远程沙箱、真实外部模型请求或清理回调自身再次阻塞超时场景。',
    command:
      '在 openai-agents-python 仓库根目录安装开发依赖后运行：uv run pytest -q tests/sandbox/test_runtime.py -k cancelled_during_teardown',
  },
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
    {
      date: '2026.12.15',
      ref: 'PR #6692 (3663006)',
      url: 'https://github.com/openai/openai-agents-python/pull/6692',
      change:
        '【T-21-E1 演进】暂停恢复时对 shell 与 patch 工具重新校验当前权限规则（区分仍许可、规则改变与明确拒绝），将历史审批状态与恢复后的实际权限判断分开（基于源码与夹具单测静态核验）。',
    },
    {
      date: '2026.12.17',
      ref: '9d839c4 / f7ac2ca',
      url: 'https://github.com/openai/openai-agents-python/commit/f7ac2cad8e334d781edc43ec7e1b7362093242f1',
      change:
        '【T-21-E2 演进】先在 `9d839c4` 保证记忆入队被取消时沙箱仍释放，再在 `f7ac2ca` 用嵌套 `finally` 保护沙箱清理、computer 释放与 span 收尾，经四阶段取消测试（stub）静态核验。',
    },
    {
      date: '2026.12.19',
      ref: 'efd5a2d',
      url: 'https://github.com/openai/openai-agents-python/commit/efd5a2db80cca05c4f45d4bc4cc2ec17f5d2e536',
      change:
        '【T-21-E3 演进】`run_cancellation.py` 建立非流式 Runner 协作式停止门控，在模型解析、审批恢复发现、应用回调与容量等待前阻断下一步工作并清理资源以便 Runner 再用；不承诺强杀已在外部运行的工具（静态核验）。',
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
