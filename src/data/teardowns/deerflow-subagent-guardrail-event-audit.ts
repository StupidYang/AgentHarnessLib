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
  domain: '权限与审批',
  mechanisms: ['轨迹记录', '身份绑定', '参数校验'],
  scenarios: ['限制操作权限', '子任务协作异常'],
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
    },
    {
      id: "input-probe",
      path: "backend/packages/harness/deerflow/guardrails/typesafe.py",
      symbol: "_state_unusable",
      lines: [
        297,
        353
      ],
      role: "无法可靠编码的输入直接拒绝",
      commitSha: "32831ed226b4b4d750fb2df990eb64bbf0f21001"
    },
    {
      id: "input-shape",
      path: "backend/packages/harness/deerflow/guardrails/typesafe.py",
      symbol: "_strict_json_failure",
      lines: [
        418,
        454
      ],
      role: "参数结构检查",
      commitSha: "32831ed226b4b4d750fb2df990eb64bbf0f21001"
    },
    {
      id: "invalid-input",
      path: "backend/tests/test_typesafe_guardrail_provider.py",
      symbol: "test_deeply_nested_arguments_are_denied_even_when_fail_open",
      lines: [
        944,
        981
      ],
      role: "拒绝、零检查调用和零远程请求",
      commitSha: "32831ed226b4b4d750fb2df990eb64bbf0f21001"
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
    },
    {
      heading: "无法检查输入的本地失败不交给可用性策略",
      body: [
        "同一组回归先用策略服务返回 503，证实 `fail_closed=False` 时工具会获得执行资格。参数本身若无法表达成检查器可判断的状态，例如文本包含非法 Unicode 或结构深度令序列化失败，应在本地结束作用域判断。否则会误把输入检查失败当成远程服务事故，进而允许原工具执行。",
        "TypeSafe 在生成 probe 时检查表示和长度，失败产生 `state_unusable` 拒绝。深嵌套测试结合 fail_open 明确断言拒绝，原工具 handler 未调用，远端请求次数为零；孤立 surrogate 也被本地拒绝。"
      ],
      evidence: [
        "input-probe",
        "input-shape",
        "invalid-input"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12.31",
      ref: "32831ed2",
      url: "https://github.com/bytedance/deer-flow/commit/32831ed226b4b4d750fb2df990eb64bbf0f21001",
      change: "本地状态不可检查时直接拒绝，独立于策略服务故障的 fail-open。"
    }
  ],
  verification: {
    input: "拒绝的 bash 调用携带伪子 Agent context，分别注入正常 recorder、报错 recorder 和仅父 Journal 的 task 工具上下文。 此次还核对对开启 fail-open 的护栏输入不可编码文本或过深对象。",
    assertion: "拒绝时不调用 handler。正常 recorder 收到 guardrail 事件和 is_subagent，报错时只记录告警，关闭后的代理不写父 Journal。 此次还核对返回 state_unusable，工具处理器和实测替身远端均无调用。",
    result: "静态核对固定版本实现与回归断言，未运行上游测试。",
    limit: "零远程请求的计数在深嵌套用例，文本故障另检查工具未运行。",
    command: "# 59841690 · 在 backend 目录运行\nuv run pytest tests/test_guardrail_middleware.py tests/test_task_tool_core_logic.py -k 'journal or guardrail or recorder'"
  },
  invariants: [
    "审计写失败不改变策略拒绝的结果。",
    "记录是否具备入父 Journal 的路径取决于运行接入时有无父 Journal 或明确的 recorder。"
  ],
  engineeringChecklist: [
    "为同名的两个工具调用传不同 ID，从日志记录找回各自的子 Agent 标志。",
    "在审计写失败夹具里同时检查错误回执和底层执行计数。",
    "分别模拟策略服务超时和本地参数无法序列化，记录工具与服务端实际调用次数。"
  ]
} satisfies SourceTeardown;
