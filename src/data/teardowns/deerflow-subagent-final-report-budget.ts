import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-subagent-final-report-budget',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: '3aef2e200d39902a82a7ec10c253a895e5f53c2b',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '子 Agent 用完执行预算后，主 Agent 还能拿到什么报告？',
  subtitle: '把搜集、父层收尾和历史结果携带设成三个独立判断',
  domain: '多智能体协作',
  mechanisms: ['预算分配', '终止条件', '上下文注入'],
  scenarios: ['子任务协作异常', '控制调用成本'],
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '子 Agent 要查五个来源，限时内只拿到三个。DeerFlow 会在硬上限前给它一次汇报机会。主 Agent 如果也耗尽委派额度，可以再请求一次总结，并从被压缩的委派结果取到有界的摘要。',
  keyFindings: [
    "子 Agent 的轮次按图节点计数；重发一次模型请求不多扣一轮。",
    "时间窗口内会优先交接当前产出，`time_capped` 的部分报告仍可阻止后继批任务启动。",
    "父 Agent 的收尾授权按 run 发一次。委派账本优先保留状态与验收信息，片段仅使用剩余字符额度。"
  ],
  sourceFiles: [
    {
      id: 'turn',
      path: 'backend/packages/harness/deerflow/subagents/final_turn.py',
      symbol: 'FinalTurnMiddleware',
      lines: [
        37,
        100
      ],
      role: '轮次计数与送达确认'
    },
    {
      id: 'turn-test',
      path: 'backend/tests/test_subagent_final_turn.py',
      symbol: 'test_a_retried_request_does_not_use_up_a_turn',
      lines: [
        129,
        197
      ],
      role: '重试、无空间与不服从末轮提示的结果'
    },
    {
      id: 'clock',
      path: 'backend/packages/harness/deerflow/subagents/final_turn.py',
      symbol: 'report_start_time',
      lines: [
        42,
        96
      ],
      role: '以时限比例和上界计算报告开始时间',
      commitSha: '0d7de33b03079eb5c161b1c0bfb85d1fe0eb501a'
    },
    {
      id: 'clock-test',
      path: 'backend/tests/test_subagent_final_turn.py',
      symbol: 'test_time_that_is_almost_up_is_spent_on_the_report',
      lines: [
        238,
        289
      ],
      role: '假时钟检验报告、提前结束及硬超时',
      commitSha: '0d7de33b03079eb5c161b1c0bfb85d1fe0eb501a'
    },
    {
      id: 'dependency',
      path: 'backend/tests/test_subagent_final_turn.py',
      symbol: 'test_an_early_report_does_not_release_dependent_batch_items',
      lines: [
        338,
        360
      ],
      role: '对照文本收尾与直接结果释放下游',
      commitSha: '0d7de33b03079eb5c161b1c0bfb85d1fe0eb501a'
    },
    {
      id: 'parent',
      path: 'backend/packages/harness/deerflow/agents/middlewares/subagent_limit_middleware.py',
      symbol: '_prepare_wrap_up',
      lines: [
        183,
        243
      ],
      role: '裁掉超额调用、请求级提示与每次回复后状态迁移',
      commitSha: 'd1939952efa784d3d2966583e5c0e5dc01490732'
    },
    {
      id: 'jump',
      path: 'backend/packages/harness/deerflow/agents/middlewares/subagent_limit_middleware.py',
      symbol: 'SubagentLimitWrapUpMiddleware',
      lines: [
        272,
        291
      ],
      role: '一次收尾跳转保留外层记账回调',
      commitSha: 'd1939952efa784d3d2966583e5c0e5dc01490732'
    },
    {
      id: 'parent-test',
      path: 'backend/tests/test_subagent_limit_middleware.py',
      symbol: 'test_exhausted_total_limit_leaves_one_call_for_the_final_answer',
      lines: [
        297,
        369
      ],
      role: '假父模型继续委派或复用消息 ID 的回归',
      commitSha: 'd1939952efa784d3d2966583e5c0e5dc01490732'
    },
    {
      id: 'ledger',
      path: 'backend/packages/harness/deerflow/agents/middlewares/delegation_ledger.py',
      symbol: 'render_delegation_sections',
      lines: [
        217,
        288
      ],
      role: '账本占预算优先，按活跃结果引用选片段',
      commitSha: '3121aa053db28b5a1203132d5c890549ab49e5c1'
    },
    {
      id: 'ledger-test',
      path: 'backend/tests/test_delegation_ledger.py',
      symbol: 'test_only_compacted_results_share_spare_space_after_escaping',
      lines: [
        460,
        488
      ],
      role: '验证活跃排除、转义后总字符额度',
      commitSha: '3121aa053db28b5a1203132d5c890549ab49e5c1'
    }
  ],
  sections: [
    {
      heading: '第四轮回报已有事实',
      body: [
        "上限是四轮时，子 Agent 已完成三次查询。轮限中间件在第四次请求加一条内部提示，让模型汇报已有结果并说明缺口。计数发生在 `before_model`，请求失败后的重试仍处于同轮。提示可能因输入预算被删，停止原因以实际送出的消息为依据。第一轮不加提示，以免任务还没行动就要求结束。",
        "这里使用提示引导收尾，模型仍可能继续请求工具。回归中持续请求工具的假模型最后进入 `FAILED`，错误显示达到四轮上限。"
      ],
      evidence: [
        "turn",
        "turn-test"
      ]
    },
    {
      heading: '按剩余时间提前报告也有证据门槛',
      body: [
        "后续提交 0d7de33b 同时看单调时钟，收尾预留取总时限的 20% 与 180 秒两者较小值。总时限 100 秒时从 80 秒起提示收尾，三个查询各需 27 秒，第三个完成时已到 81 秒。假模型此时汇报三条且标 `time_capped`，第 54 秒后主动结束的对照组无该标记。若轮数也耗尽，优先采用 `turn_capped`。",
        "测试还把汇报交给批任务调度。文本式提前报告带 `time_capped`，依赖项继续等待。另一组直接结果工具返回已交付的文本，结果无该标记，依赖项可领取。忽略提示继续跑过硬限制仍然超时，结果为空。"
      ],
      evidence: [
        "clock",
        "clock-test",
        "dependency"
      ]
    },
    {
      heading: '父层需要自己的最后机会',
      body: [
        "在独立提交 d1939952 中，父 Agent 若只输出已超额的 task 工具调用，调用会从 AIMessage 删除，运行上下文记为待收尾。待收尾状态只给一次跳回模型的授权，收到下一次回复就标为已答。第二次请求使用编辑后的历史并去掉响应续链标识，避免旧供应商响应里的已删除调用重新进入上下文。若期间没有新用户输入，收尾提示只追加到该模型请求副本。",
        "测试把父模型写成两种脚本，第一种第二次返回报告，第二种再次委派。两种脚本都只调用模型两次。复用同一个模型消息 ID 的脚本也保持这一行为；另一条预算守卫仍可能影响最终停止原因。"
      ],
      evidence: [
        "parent",
        "jump",
        "parent-test"
      ]
    },
    {
      heading: '父层拿不到原 ToolMessage 时再补片段',
      body: [
        "提交 3121aa05 为委派账本增加补片段入口。先渲染可见任务的状态、验收结论与缺口。从其中选择引用已不在活跃消息中、已完成且足够长的结果，再按剩余候选数分配字符额度。各片段先做脱敏，再在预算内截断并转义。三条结果都很长时，活跃的 `tm_2` 继续从原工具消息读取，额外片段只含 `tm_0`、`tm_1`。"
      ],
      evidence: [
        "ledger",
        "ledger-test"
      ]
    }
  ],
  verification: {
    input: '假子 Agent 已查询三项，应用轮数和假时钟驱动收尾。再用已满的父 Agent 委派额度和一条仍活跃的历史 ToolMessage。',
    assertion: '子层区分部分报告、自然完成与超时。父层至多获准一次额外模型调用。账本附录排除活跃结果并守住字符上限。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '各节基于各自固定提交，假消息与时钟不验证真实模型遵循、延迟或实际任务验收。'
  },
  invariants: [
    "子 Agent 的报告机会不延长硬时间或轮数预算。",
    "父层收尾授权按运行状态区分，供应商可能重用消息 ID。",
    "委派账本的附录选择以可见条目、结果引用与剩余字符为依据。"
  ],
  engineeringChecklist: [
    "让模型忽略末轮提示，核对工具仍会碰到硬退出。",
    "先看 stop_reason 再领取依赖项，在文本部分报告和直接结果之间做对照。",
    "让父模型复用 AIMessage ID 并连续派任务，记录实际调用次数。",
    "把引用 tm_2 留在活跃窗口，验附录缺少该条且转义后总长度合法。"
  ]
} satisfies SourceTeardown;
