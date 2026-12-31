import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-redirect-crossed-usage',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "evals-observability",
  commitSha: "6abadf242e9a57b98e2e940871cf84bb29bb0c95",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "模型已经回答，但用户转向了。这次调用怎么记账？",
  subtitle: "把 API 消耗与采纳到上下文的响应分开记录",
  domain: '成本与预算',
  mechanisms: ['用量统计', '幂等与去重', '取消传播'],
  scenarios: ['用户中途打断', '控制调用成本'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "模型刚准备提交 A，用户就改问 B。第一轮的输出可能没进入对话，服务端却已经返回用量。Hermes 将发生过的消耗记到账本，只用采纳的响应更新当前上下文读数。",
  keyFindings: [
    "转向交叉到达时，未采用响应仍携带消耗，但不能替代新请求的上下文锚点。",
    "流关闭前的有效尾帧按尝试结算，空用量对象不能覆盖计数。",
    "多模型顾问的总花费与聚合器的单次窗口分别核算。"
  ],
  sourceFiles: [
    {
      id: "redirect",
      path: "agent/turn_api_call.py",
      symbol: "_redirect_crossed_response",
      lines: [
        146,
        173
      ],
      role: "记账但拒绝将迟到响应作为当前上下文"
    },
    {
      id: "ledger",
      path: "tests/agent/test_redirect_crossed_usage.py",
      symbol: "test_redirect_crossed_attempt_is_booked_without_mutating_context_anchor",
      lines: [
        39,
        71
      ],
      role: "比较有用量和没有用量的迟到响应"
    },
    {
      id: "receipts",
      commitSha: "c5e99b984f24dd0a75efe00a2e035b46730b5563",
      path: "agent/chat_completion_helpers.py",
      symbol: "_book_owned_receipts",
      lines: [
        2665,
        2691
      ],
      role: "按尝试去重并沿原发出路由结算"
    },
    {
      id: "read-error",
      commitSha: "c5e99b984f24dd0a75efe00a2e035b46730b5563",
      path: "tests/agent/test_stream_final_receipts.py",
      symbol: "test_final_receipt_booked_before_early_exit",
      lines: [
        18,
        77
      ],
      role: "实际断言断流和中断前账本与重新请求次数"
    },
    {
      id: "fields",
      commitSha: "2692b836d4dffb4e2893ca833161155b4f807085",
      path: "agent/usage_pricing.py",
      symbol: "has_chat_usage_counts",
      lines: [
        730,
        735
      ],
      role: "空值、别名、单列或显式零的判定"
    },
    {
      id: "sparse",
      commitSha: "2692b836d4dffb4e2893ca833161155b4f807085",
      path: "tests/agent/test_run_agent_providers_streaming.py",
      symbol: "test_counts_less_usage_never_replaces_snapshot",
      lines: [
        571,
        596
      ],
      role: "用量无计量与显式零分别验证"
    },
    {
      id: "ignored",
      commitSha: "d9a8d56cc39591729222b2110c6619140e150210",
      path: "tests/agent/test_early_exit_response_usage.py",
      symbol: "test_cut_tool_call_retry_books_both_calls_and_never_anchors_dropped_output",
      lines: [
        75,
        100
      ],
      role: "拒绝、截断和缺用量的 STATE DB 账本"
    },
    {
      id: "route",
      commitSha: "9b6ea3b69c42303a5059bf7267c7caf78a54b1f1",
      path: "agent/turn_usage.py",
      symbol: "_pop_moa_for_response",
      lines: [
        506,
        532
      ],
      role: "以真实聚合器定价并独立将顾问成本计入会话"
    },
    {
      id: "retire",
      commitSha: "9b6ea3b69c42303a5059bf7267c7caf78a54b1f1",
      path: "agent/turn_usage.py",
      symbol: "retire_moa_facade",
      lines: [
        314,
        350
      ],
      role: "退役旧路由时结算仍挂在上面的顾问用量"
    },
    {
      id: "moa",
      commitSha: "9b6ea3b69c42303a5059bf7267c7caf78a54b1f1",
      path: "tests/agent/test_moa_usage_and_context.py",
      symbol: "test_moa_compressor_and_cache_report_use_aggregator_only_while_ledger_books_folded_spend",
      lines: [
        112,
        175
      ],
      role: "按聚合器 10000 与总量 100000 分别验窗口和账本"
    },
    {
      id: "late",
      commitSha: "9b6ea3b69c42303a5059bf7267c7caf78a54b1f1",
      path: "tests/agent/test_moa_usage_and_context.py",
      symbol: "test_late_advisor_callback_after_facade_retirement_books_directly_onto_agent",
      lines: [
        207,
        239
      ],
      role: "旧顾问迟到结到旧预设并且只记一次"
    }
  ],
  sections: [
    {
      heading: "试着只改变第一份响应有没有用量",
      body: [
        "假模型将 A 的响应交回时，用户新请求 B 已 pending。运行器停止旧显示，将响应标记为 `accepted=False` 记账，然后重新组装请求。对照丢弃有用量和缺用量的第一份响应，两边请求次数都是 2，但前者本地账本的记录值更大。两次请求开始时都没有从 A 引入上下文锚点。只有 B 的实际答复留下 4205 的锚点。"
      ],
      evidence: [
        "redirect",
        "ledger"
      ]
    },
    {
      heading: "断流后重试前，先结算手里的可靠收据",
      body: [
        "一次流已报确定的 token 计数，连接随后报错。流读取按 attempt 保存合格的用量，在重新 POST 前按原请求路由记账，已结算 attempt 不能再扣一次。空对象既不能作为计数，也不能替代此前有值的统计。显式零仍然有效。如果截断的工具调用消耗了 1000 个输出 token，本地账会包含它，再发的请求也不会把这段工具碎片计入上下文。拒绝和缺少用量均保留测试可核对的调用次数，缺少数值当然不能补一个真实账单整数。"
      ],
      evidence: [
        "receipts",
        "read-error",
        "fields",
        "sparse",
        "ignored"
      ]
    },
    {
      heading: "同一决策由多个模型参加，窗口只属于最后那一个",
      body: [
        "另一固定提交的 MoA 聚合测试有 10000 个聚合器输入 token 和 90000 个顾问输入及缓存读取 token。会话合计 100000 输入与 2400 输出，压缩器只读聚合器的 10000，其缓存展示按 1000/10000 得 10%。切换 client 时结清旧顾问当前账目，之后迟到的 40 输入 token 仍归旧预设。夹具本地费用从 0.02 到 0.03，未把它塞回新模型窗口。"
      ],
      evidence: [
        "route",
        "retire",
        "moa",
        "late"
      ]
    }
  ],
  verification: {
    input: "转向在响应返回时发生，或流尾帧后出错。加入无用量和显式零、截断、拒答以及 MoA 切换的对照。",
    assertion: "调用费用及次数按各尝试记账，压缩锚点只由采用的输出决定，MoA 汇总与聚合器请求读数分别匹配。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "多个固定版本和合成 token、费用数据，未运行上游测试或对账真实提供方。"
  },
  invariants: [
    "应计用量的响应不必由本轮采纳。",
    "聚合器窗口不能拿多模型总费用代替。"
  ],
  engineeringChecklist: [
    "在同一记录中写出收到的 token、是否采纳和更新的上下文读数。",
    "在最终用量帧与下次 POST 之间丢连接，检查同 attempt 只入账一次。",
    "切换 MoA 预设后让旧顾问迟到，对照调用路由与账目。"
  ]
};

export default article;
