import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-replayed-external-tool-completion',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'a82d52ac05fcbdb70981e36c73940bc66810140c',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'AgentScope 外部工具结果晚于恢复到达，怎样从待执行变为完成？',
  subtitle: '拆解 `message/_base.py` 与 `hitl_external_execution_test.py`：在回放外部工具状态时正确接住迟到结果并交由 `TOOL_RESULT_END` 收尾，既不误重跑也不永久挂起。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '当带在途外部工具调用的回合先完成恢复、而外部工具结果稍后才到达时，如果事件归并逻辑忽略恢复后重放的结果或错误重触发工具，会话就会永远卡在“待执行”或把外部动作重跑一遍。AgentScope 在 `message/_base.py` 中处理 `REQUIRE_EXTERNAL_EXECUTION` 与 `EXTERNAL_EXECUTION_RESULT` 的状态衔接，保证匹配结果平滑转入完成态。',
  keyFindings: [
    '`src/agentscope/message/_base.py`（`a82d52ac` L616-645）在消息事件折叠中显式处理 `EventType.REQUIRE_EXTERNAL_EXECUTION` 与 `EventType.EXTERNAL_EXECUTION_RESULT`：跳过迟到的冗余回执，交由 `TOOL_RESULT_END` 完成对应工具调用的终态收口。',
    '`tests/hitl_external_execution_test.py`（L1660-1775）覆盖重放被拒绝外部结果并重试（`test_replay_rejected_external_result_and_retry`）、恢复部分外部输出（`test_resume_partial_external_output`）与部分 base64 输出恢复，验证匹配结果到达后能从待执行平滑转为完成而不误重跑。',
    '测试范围限定于 AgentScope 本地 HITL 外部执行协议与消息状态机，不测试任意第三方外接服务的网络语义。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-external-tool-replay',
      path: 'src/agentscope/message/_base.py',
      symbol: 'EXTERNAL_EXECUTION_RESULT',
      lines: [616, 645],
      role: '处理 `REQUIRE_EXTERNAL_EXECUTION` 与 `EXTERNAL_EXECUTION_RESULT` 的事件折叠，忽略迟到冗余回执并由 `TOOL_RESULT_END` 完成状态收口。',
    },
    {
      id: 'test-agentscope-external-replay',
      path: 'tests/hitl_external_execution_test.py',
      symbol: 'test_replay_rejected_external_result_and_retry',
      lines: [1660, 1775],
      role: '验证带在途外部工具的回合在恢复后接收匹配结果、重放拒绝与部分输出恢复时不误重跑也不永久卡死。',
    },
  ],
  sections: [
    {
      heading: '让恢复后的迟到外部结果平滑落入终态，避免“卡死”和“重跑”两端踩坑',
      body: [
        '在人机协同或外部执行器（HITL external execution）架构里，工具并非在 Agent 进程内同步跑完，而是发出 `REQUIRE_EXTERNAL_EXECUTION` 后挂起等待外部提交 `EXTERNAL_EXECUTION_RESULT`。当会话先恢复、结果晚到时，事件重放必须把该结果精准对齐到待执行调用上，并跳过重复迟到回执让 `TOOL_RESULT_END` 完成闭环。',
        'AgentScope 在 `message/_base.py`（L616-645）中统一了外部执行事件折叠逻辑，并由 `hitl_external_execution_test.py`（L1660-1775）核对重放拒绝重试与部分输出恢复（`a82d52ac` 静态核验；不测任意外接服务）。',
      ],
      evidence: ['agentscope-external-tool-replay', 'test-agentscope-external-replay'],
    },
  ],
  verification: {
    input: '固定提交 `a82d52ac` 的 `message/_base.py` 与 `hitl_external_execution_test.py`：恢复带在途外部工具的回合并提交匹配结果、拒绝重试及部分输出。',
    assertion: '匹配结果到达后调用从待执行转为完成，不误重跑也不永久挂起；迟到冗余回执被安全跳过。',
    result: '本轮未在本地安装 AgentScope 测试依赖运行 pytest；结论基于固定提交 `a82d52ac` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不覆盖任意外部服务的网络重传语义。',
    command: '在 agentscope 仓库根目录安装依赖后运行：pytest -q tests/hitl_external_execution_test.py -k "replay_rejected or resume_partial"',
  },
  invariants: [
    '恢复带在途外部工具的回合后，匹配的迟到 `EXTERNAL_EXECUTION_RESULT` 必须能推动调用转入完成态而不触发重复执行。',
    '已完成工具调用再收到迟到冗余回执时必须跳过，不得破坏已落定的 `TOOL_RESULT_END` 状态。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'a82d52a',
      url: 'https://github.com/agentscope-ai/agentscope/commit/a82d52ac05fcbdb70981e36c73940bc66810140c',
      change: '【T-237 首次建立】拆解 AgentScope 恢复后迟到外部工具结果的事件折叠与终态收口机制（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '把“请求外部执行”“接收外部结果”“工具结果终态结束”建模为独立事件，确保恢复后晚到的结果能精确按 call_id 闭合。',
    '为迟到重复回执和部分输出恢复分别写回归测试，防止死锁或二次执行外部副作用。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
