import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-turn-trace-per-turn-delta',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "evals-observability",
  commitSha: "3bc7175778f4d865b825e06f53274abd754b6405",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "一个回合结束时，怎样记录本轮消耗和真正的终止原因？",
  subtitle: "在回合边界取差分，在清理中断位之前保留发起方",
  domain: '可观测性',
  mechanisms: ['轨迹记录', '用量统计', '终止条件'],
  scenarios: ['排查运行异常', '控制调用成本'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "第二轮结束时，公开结果一共显示 900 个输出 token，第一轮已有 600。本轮 trace 应写 300。如果中途又被 watchdog 停止，还需要把系统停止与用户主动取消分开。",
  keyFindings: [
    "运行开始采集基线，结束用当前会话计数减去基线，公开结果仍是累计值。",
    "工具调用通过运行时计数采集，压缩掉历史不影响次数。",
    "终止分类使用结构化退出原因，只有用户停止算用户中断摩擦。"
  ],
  sourceFiles: [
    {
      id: "initial",
      commitSha: "de03708d09937f9d6053706ba9424b852a5f1f95",
      path: "agent/turn_trace_fact.py",
      symbol: "emit_turn_trace",
      lines: [
        125,
        148
      ],
      role: "初始版按已注册 observer 发出类型化事实"
    },
    {
      id: "diff",
      path: "agent/turn_trace_fact.py",
      symbol: "begin_turn_trace",
      lines: [
        147,
        182
      ],
      role: "从会话累计计算差分，读取工具 tally 并隔离观察失败"
    },
    {
      id: "wire",
      path: "agent/conversation_loop.py",
      symbol: "end_turn_trace",
      lines: [
        1802,
        1849
      ],
      role: "将采集挂到正常回合执行入口和结束"
    },
    {
      id: "sum",
      path: "tests/agent/test_turn_trace_fact_properties.py",
      symbol: "test_each_turns_fact_carries_that_turns_usage_while_the_result_stays_cumulative",
      lines: [
        282,
        296
      ],
      role: "以多步不同计数验证 trace 差分和累计结果"
    },
    {
      id: "tools",
      path: "tests/agent/test_turn_trace_fact_properties.py",
      symbol: "test_tool_calls_survive_a_mid_turn_compaction_that_summarizes_the_tool_rounds",
      lines: [
        372,
        416
      ],
      role: "工具历史消失仍保留计数，没有观察者不生成记录"
    },
    {
      id: "cause",
      commitSha: "20cfe3c60709438547a66e2685c2692e7777a51c",
      path: "agent/interrupt_control.py",
      symbol: "interrupt_issuer",
      lines: [
        95,
        132
      ],
      role: "系统发起者作为终止原因提供给回合退出"
    },
    {
      id: "event",
      commitSha: "20cfe3c60709438547a66e2685c2692e7777a51c",
      path: "tests/agent/test_steer_soft_interrupt_abort.py",
      symbol: "test_provider_error_abort_reports_issuer_to_turn_end_observers",
      lines: [
        128,
        168
      ],
      role: "退避和提供方错误后终结仍保留原因"
    },
    {
      id: "metric",
      commitSha: "fc49b9223bd641fa793ca6b240d65be8752f901f",
      path: "hermes_cli/observability/shared_metrics_contract.py",
      symbol: "task_terminal_state",
      lines: [
        1724,
        1751
      ],
      role: "拆开 reason code 和 detail 组合终止标签"
    },
    {
      id: "metric-test",
      commitSha: "fc49b9223bd641fa793ca6b240d65be8752f901f",
      path: "tests/hermes_cli/test_shared_metrics_efficiency.py",
      symbol: "test_the_exit_reason_code_and_issuer_decide_how_a_turn_ended",
      lines: [
        101,
        139
      ],
      role: "比对故障标签、摩擦与浪费计数"
    }
  ],
  sections: [
    {
      heading: "为什么结束结果不能直接用作本轮 trace",
      body: [
        "开启观察者时先捕获会话输入、输出和读取缓存等累计以及当前压缩计数。结束后用差分写入类型化事件。测试为多个回合逐一计算 before/after，对比事件字段正好是差值，公开结果保持累计数。最初固定版也只在存在 callback 时构造对象，后续增加了运行时真实差分。"
      ],
      evidence: [
        "initial",
        "diff",
        "wire",
        "sum"
      ]
    },
    {
      heading: "工具与压缩各带一个当轮信号",
      body: [
        "夹具先执行一条工具调用，再执行两条，随后模型响应进了溢出恢复，摘要已经不含任意工具行。trace 仍记工具次数 3，并标记该回合成功提交过压缩。没有 callback 的用例中事件构造器完全没调用，callback 抛异常也不会改掉用户看到的完成结果。"
      ],
      evidence: [
        "diff",
        "tools"
      ]
    },
    {
      heading: "中断标志清理前已经要决定归谁",
      body: [
        "系统 watchdog 在退避中停止时，settlement 会清除中断位，所以退出分支先记录发起方。在固定夹具里两种情况都返回 interrupted，但系统原因进 `system_aborted`，用户 Stop 进 `user_cancelled`。共享指标只认终止代码和已知的细节位置，普通异常描述中出现 cancelled 也不能误算。测试只有用户主动停止才写摩擦和浪费用量行。"
      ],
      evidence: [
        "cause",
        "event",
        "metric",
        "metric-test"
      ]
    }
  ],
  verification: {
    input: "多轮不同使用量、一次工具轮中途压缩，以及用户 Stop／watchdog 在退避和错误后的中断。",
    assertion: "trace 是本轮增量，公开结果仍累计；三次工具参与后即使已压缩，计数仍为 3；用户和系统进入不同终止标签。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "固定版本假用量和本地指标记录，未测试云端计费与线上看板。"
  },
  invariants: [
    "会话累计值和当轮事件计数使用不同时间范围。",
    "终止归因的读取必须早于清理中断来源。"
  ],
  engineeringChecklist: [
    "测试连续两轮不同 token，逐项核对 before/after 差分。",
    "让工具执行后历史在本轮压缩，检查工具次数与提交计数。",
    "将 cancelled 放进普通错误 detail，对照真正由用户中止的指标。"
  ]
};

export default article;
