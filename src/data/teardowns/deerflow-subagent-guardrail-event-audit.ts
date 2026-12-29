import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-subagent-guardrail-event-audit',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '5984169070f51c01ac52bcbe5910e931cd120f61',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '子 Agent 拒绝执行工具，父运行怎样留下可归因的决策？',
  subtitle: '让跨事件循环的代理把明细交给父运行 journal',
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '子 Agent 想调用 `bash`，策略拒绝。它收到一条错误工具消息，排查人员也需要在父运行日志里定位是哪次调用被哪条策略拦住。',
  keyFindings: [
    "Guardrail 把策略拒绝记录为中间件事件，并携带工具调用 ID、Agent 标识和子 Agent 标志。",
    "`task` 工具把父运行持有的 Journal 包成代理，子执行器通过代理转交事件。",
    "写审计失败会告警，原拦截仍按策略执行。"
  ],
  sourceFiles: [
    {
      id: 'request',
      path: 'backend/packages/harness/deerflow/guardrails/middleware.py',
      symbol: '_build_request',
      lines: [
        73,
        120
      ],
      role: '决定工具与子 Agent 的审计来源'
    },
    {
      id: 'event',
      path: 'backend/packages/harness/deerflow/guardrails/middleware.py',
      symbol: '_record_guardrail_event',
      lines: [
        133,
        181
      ],
      role: '事件字段与审计失败处理'
    },
    {
      id: 'decide',
      path: 'backend/packages/harness/deerflow/guardrails/middleware.py',
      symbol: 'wrap_tool_call',
      lines: [
        184,
        231
      ],
      role: '策略异常、拒绝与成功处理'
    },
    {
      id: 'wiring',
      path: 'backend/packages/harness/deerflow/tools/builtins/task_tool.py',
      symbol: 'guardrail_recorder',
      lines: [
        1287,
        1301
      ],
      role: '将父运行 recorder 通过代理传给 executor'
    },
    {
      id: 'guard-test',
      path: 'backend/tests/test_guardrail_middleware.py',
      symbol: 'test_subagent_denial_records_through_task_tool_recorder',
      lines: [
        444,
        483
      ],
      role: '代理录制、拒绝以及审计失败断言'
    },
    {
      id: 'hook-test',
      path: 'backend/tests/test_task_tool_core_logic.py',
      symbol: 'guardrail_recorder',
      lines: [
        735,
        770
      ],
      role: '执行器共享代理及关闭后的调用结果'
    }
  ],
  sections: [
    {
      heading: '拒绝事件与工具结果各有消费者',
      body: [
        "首先构造包含运行、线程、工具调用和子 Agent 标志的 `GuardrailRequest`，交给策略提供方。拒绝时中间件先放入授权结果，再提交 `deny_tool_call` 事件，随即返回状态为 error 的 ToolMessage，底层 handler 无机会执行。普通允许路径直接执行，提供方异常按 fail-closed 或 fail-open 走各自的显式事件。"
      ],
      evidence: [
        "request",
        "event",
        "decide"
      ]
    },
    {
      heading: '给子执行器传递代理，保留父 Journal 的线程归属',
      body: [
        "`task` 工具若拿到父 Journal，创建绑定父事件循环的记录代理，并与工具提升、进度和循环检测共享。子 Agent context 里可以只有 recorder，因此 Guardrail 查找 recorder 时不会要求子层另建一个 Journal。测试分别确认 `task` 给 executor 的代理是同一对象，守卫使用注入的 recorder 上报 `is_subagent: true`，代理关闭后不再接收。没有 Journal 或代理的嵌入调用会跳过持久事件。",
        "让 recorder 抛错，拒绝回执依然是 error，底层 handler 的调用计数为零，同时日志保留审计失败。测试分开观察代理接线和守卫分支，覆盖了先关代理再尝试写入时父 Journal 零调用。"
      ],
      evidence: [
        "wiring",
        "guard-test",
        "hook-test"
      ]
    }
  ],
  verification: {
    input: '拒绝的 bash 调用携带伪子 Agent context，分别注入正常 recorder、报错 recorder 和仅父 Journal 的 task 工具上下文。',
    assertion: '拒绝时不调用 handler。正常 recorder 收到 guardrail 事件和 is_subagent，报错时只记录告警，关闭后的代理不写父 Journal。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '测试静态覆盖 recorder 与子代理接线，未验证真实持久库、审计积压或部署策略。',
    command: 'uv run pytest tests/test_guardrail_middleware.py tests/test_task_tool_core_logic.py -k \'journal or guardrail or recorder\''
  },
  invariants: [
    "审计写失败不改变策略拒绝的结果。",
    "记录是否具备入父 Journal 的路径取决于运行接入时有无父 Journal 或明确的 recorder。"
  ],
  engineeringChecklist: [
    "为同名的两个工具调用传不同 ID，从日志记录找回各自的子 Agent 标志。",
    "在审计写失败夹具里同时检查错误回执和底层执行计数。"
  ]
} satisfies SourceTeardown;
