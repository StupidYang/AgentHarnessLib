import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-steer-dispatch-proof',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "1b7b63581f84a6cecec827f591dadf528658001b",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "收到用户的纠正之后，什么证据允许把它交回队列？",
  subtitle: "分别检查输入接纳、模型请求和移交结果",
  domain: '执行循环',
  mechanisms: ['队列调度', '取消传播', '幂等与去重'],
  scenarios: ['用户中途打断', '消息投递失败'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "用户说“也改一下文档”，界面已经显示消息被接收，运行却马上中断。Hermes 需要判断这条纠正是否仍应单独执行，以及恢复后的消息该带哪个原提交 ID。",
  keyFindings: [
    "写入活动回合暂存属于接纳，真正进入发出的模型请求才越过退回界线。",
    "客户端对未发送证据可以回退，对未知结果只提示待确认。",
    "退回未消费内容仍使用原提交身份，向 Telegram Gateway 已交付的消息不应重新入队。"
  ],
  sourceFiles: [
    {
      id: "next-row-identity",
      commitSha: "3bc9a36f204b988ff0eb9f97113178226cd2b376",
      path: "agent/interrupt_control.py",
      symbol: "name_leftover_row",
      lines: [283, 295],
      role: "暂存的发送 ID 只可绑定连续的匹配发送。",
    },
    {
      id: "next-row-test",
      commitSha: "3bc9a36f204b988ff0eb9f97113178226cd2b376",
      path: "tests/agent/test_steer_leftover_identity.py",
      symbol: "test_the_turn_a_leftover_steer_becomes_carries_its_submission_id",
      lines: [48, 68],
      role: "反例包括下一轮不同文字和后一轮独立输入相同文字。",
    },
    {
      id: "api",
      commitSha: "03cec535af4fcd2cf6421f031e953abcea663cb4",
      path: "gateway/platforms/api_server_run_busy.py",
      symbol: "apply_if_busy",
      lines: [
        49,
        102
      ],
      role: "忙时按 owner 和 generation 选择队列、转向或中断"
    },
    {
      id: "api-check",
      commitSha: "03cec535af4fcd2cf6421f031e953abcea663cb4",
      path: "tests/gateway/test_api_run_if_busy.py",
      symbol: "test_if_busy_interrupt_stops_the_running_turn_and_runs_next",
      lines: [
        98,
        145
      ],
      role: "HTTP 接纳结果、撤回及结束状态分别断言"
    },
    {
      id: "staged",
      path: "agent/interrupt_control.py",
      symbol: "note_model_dispatch",
      lines: [
        226,
        265
      ],
      role: "记录本轮暂存行，在派发时撤销可回收状态"
    },
    {
      id: "dispatch-check",
      path: "tests/agent/test_steer_interrupted_tool_drain.py",
      symbol: "test_correction_dispatched_before_the_interrupt_is_never_handed_back",
      lines: [
        107,
        125
      ],
      role: "模型第一／第二次调用之间触发中断"
    },
    {
      id: "cli",
      commitSha: "80382b2e5ff10cf1fb6284511a77f089e6aab535",
      path: "hermes_cli/cli_loops_mixin.py",
      symbol: "_cmd_steer",
      lines: [
        636,
        659
      ],
      role: "命令行按网关接纳结论展示结果"
    },
    {
      id: "ambiguity",
      commitSha: "80382b2e5ff10cf1fb6284511a77f089e6aab535",
      path: "tests/hermes_cli/test_gateway_agent.py",
      symbol: "test_provably_undelivered_correction_falls_back_to_queue",
      lines: [
        1195,
        1251
      ],
      role: "结果不明与明确未送达走不同客户端动作"
    },
    {
      id: "identity",
      commitSha: "611105be360c6a68e5a5dd9c32652c2e8957a967",
      path: "agent/interrupt_control.py",
      symbol: "hand_back_unapplied_redirect",
      lines: [
        283,
        318
      ],
      role: "恢复未应用转向并保留每项提交身份"
    },
    {
      id: "identity-check",
      commitSha: "611105be360c6a68e5a5dd9c32652c2e8957a967",
      path: "tests/agent/test_steer_leftover_identity.py",
      symbol: "test_corrections_the_restart_cap_left_unapplied_keep_their_submission_ids",
      lines: [
        21,
        62
      ],
      role: "同文不同身份、已消费同文和次数耗尽的对照"
    },
    {
      id: "telegram",
      commitSha: "e543c32d557586cef527a7d882ba6cd631406fd1",
      path: "plugins/platforms/telegram/telegram_held_inbound.py",
      symbol: "_redispatch_held_inbound",
      lines: [
        243,
        287
      ],
      role: "按 gateway 接纳标记选择退回后缀"
    },
    {
      id: "telegram-check",
      commitSha: "e543c32d557586cef527a7d882ba6cd631406fd1",
      path: "tests/gateway/test_telegram_flush_failure_rehold.py",
      symbol: "test_handoff_cancelled_after_acceptance_is_not_held_again",
      lines: [
        36,
        107
      ],
      role: "已接纳取消、未接纳失败和后续重新移交"
    }
  ],
  sections: [
    {
      heading: "202 后还有哪些阶段",
      body: [
        "HTTP 忙时，合法的 `queue`、`steer` 或 `interrupt` 请求都可以接纳，但 delivery 分别说明保留队列位置、转交活动回合、要求结束旧回合再执行。夹具将排队项撤回后看不到对应模型输入。转向完成时活动回合记录了纠正，独立输入列表不再出现同一请求。另一个测试让中断结束旧回合，新输入才得到自己的回答。"
      ],
      evidence: [
        "api",
        "api-check"
      ]
    },
    {
      heading: "进了暂存行，还能被中断拿回来",
      body: [
        "带票据的纠正先写到候选请求，派发前记录对应行。若此时中断，候选行从内存移除，非持久场景重新交给队列。夹具只发生一次模型调用、票据保持 pending，持久 transcript 没有纠正正文。改成在第二次请求已经发出后中断，假模型输入包含纠正，票据变成 needs_confirmation，并不能撤回。客户端遇到不明确回执也不自行另排一次，只有明确未发出或拒绝才回退。"
      ],
      evidence: [
        "staged",
        "dispatch-check",
        "cli",
        "ambiguity"
      ]
    },
    {
      heading: "保持原身份，再看哪个阶段仍欠一次交付",
      body: [
        "当连续转向已用尽重启名额，未采用的部分回到等待区，并保留 send-1、send-2。相同文本的两个票据仍分别可撤回，先前消费过的同文票据不会重新出现。较早的 `3bc9a36f` 还检查这些 ID 是否真的进入恢复成下一轮的用户行。夹具第一次接进一条不同的问题，没有贴发送 ID；第二次正好接入暂存纠正，写入 `send-2`；用户再发一遍同文也没有沿用该 ID。另一个固定提交检查 Telegram 断线后移交：若 Gateway 已接纳批次第一条，即便等确认时取消，适配器只保留后续消息。若尚未接纳，则允许在下一次成功移交之后补交旧消息。"
      ],
      evidence: [
        "identity",
        "identity-check",
        "next-row-identity",
        "next-row-test",
        "telegram",
        "telegram-check"
      ]
    }
  ],
  verification: {
    input: "HTTP 忙时三策略、纠正候选行派发前后中断、相同文本的多票据及 Telegram 移交回执丢失。",
    assertion: "未发出票据可撤回，已发出但未确认票据留原归属；Telegram 已接纳的事件不重新加入等待列表。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "各段来自独立固定提交和假入口，不保证真实模型处理到所有已送内容或端到端恰好一次。"
  },
  invariants: [
    "消息正文不能替代提交票据。",
    "不知道是否接纳时不能当成确认未送。"
  ],
  engineeringChecklist: [
    "在候选组包前后分别中断并核对模型请求、队列和 transcript 三份记录。",
    "用两个相同字符串配不同票据，分别撤回和检查顺序。",
    "记录接纳与返回回执的两处时间，再把断线放到两者之间。"
  ]
};

export default article;
