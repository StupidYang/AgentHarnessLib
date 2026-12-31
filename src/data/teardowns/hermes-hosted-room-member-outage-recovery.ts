import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-hosted-room-member-outage-recovery',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "1467ac5c8d2c58bbad0d22f27f0169413ee915a1",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "房间里的 Agent 离线后，哪些消息该等，哪些回合该结束？",
  subtitle: "用派发前拒绝、已开始记录和新的用户意图区分恢复路径",
  domain: '多智能体协作',
  mechanisms: ['断点恢复', '重试与退避', '取消传播'],
  scenarios: ['子任务协作异常', '消息投递失败'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "同一名房间成员有可能在收到任务前离线，也可能已经开始执行才重启。Hermes 对前者保留后续处理机会，对后者收尾中断，避免再次执行可能已有副作用的工作。恢复时还要重新确认用户没有发 Stop 或在同一线程改了任务。",
  keyFindings: [
    "能力探针在派发前失败，产生可重试且未准入的结果。",
    "已开始而丢失的 hosted room 回合在新 epoch 结成 terminal/interrupted，释放后续准入。",
    "自动补投延续执行代，补投结束后还要处理途中到达的 Stop。"
  ],
  sourceFiles: [
    {
      id: "probe",
      path: "tui_gateway/hosted_room_outage.py",
      symbol: "offline",
      lines: [
        61,
        107
      ],
      role: "按目标安装与地址共享探针与恢复状态"
    },
    {
      id: "pre",
      path: "tui_gateway/hosted_room_outage.py",
      symbol: "require_online",
      lines: [
        168,
        182
      ],
      role: "未派发时返回未准入的可重试错误，并从等待计数排除被停止消息"
    },
    {
      id: "daemon",
      path: "tests/gateway/test_session_group_peer_outage_daemons.py",
      symbol: "test_member_killed_mid_turn_ends_that_turn_with_a_reason_and_goes_on",
      lines: [
        93,
        151
      ],
      role: "本地 daemon 夹具对照执行中重启与离线积压"
    },
    {
      id: "boot",
      commitSha: "d1f3393266b62447574d2869c3b19375105c8b98",
      path: "gateway/session_unattended_unknown.py",
      symbol: "settle_recovered_unattended",
      lines: [
        57,
        130
      ],
      role: "重启后按执行批次和发起者分类收尾"
    },
    {
      id: "boot-check",
      commitSha: "d1f3393266b62447574d2869c3b19375105c8b98",
      path: "tests/gateway/test_hosted_room_unknown_orphan.py",
      symbol: "test_the_room_admits_the_next_member_turn_after_that_settlement",
      lines: [
        39,
        85
      ],
      role: "对照房间丢失回合终止、新任务准入与个人回合保留"
    },
    {
      id: "arm",
      commitSha: "9575d2647b3fd9fe732f0868aa490719358e27c0",
      path: "tui_gateway/hosted_room_driver.py",
      symbol: "_superseded_by_newer_user_message",
      lines: [
        414,
        426
      ],
      role: "同线程新用户消息撤销自动补投资格"
    },
    {
      id: "due",
      commitSha: "9575d2647b3fd9fe732f0868aa490719358e27c0",
      path: "tui_gateway/hosted_room_driver.py",
      symbol: "deferred_retry_due",
      lines: [
        477,
        515
      ],
      role: "Stop 范围、线程最新消息和执行代共同约束补投计时"
    },
    {
      id: "reopen",
      commitSha: "9575d2647b3fd9fe732f0868aa490719358e27c0",
      path: "tui_gateway/hosted_room_driver.py",
      symbol: "_retry_deferred",
      lines: [
        616,
        661
      ],
      role: "同一执行代补投，重新开启后补查 Stop"
    },
    {
      id: "race",
      commitSha: "9575d2647b3fd9fe732f0868aa490719358e27c0",
      path: "tests/tui_gateway/test_hosted_room_peer_recovery.py",
      symbol: "test_stop_pressed_during_an_automatic_peer_retry_still_cancels_the_run",
      lines: [
        436,
        494
      ],
      role: "模拟自动补投进行中 Stop 及手工重试对照"
    },
    {
      id: "cron-close",
      commitSha: "ffcf342a68c53e3c7b10436f303f7a3d91bf7ba2",
      path: "gateway/session_unattended_unknown.py",
      symbol: "_end_cron_run_session",
      lines: [
        94,
        145
      ],
      role: "启动恢复结束 cron run 会话"
    },
    {
      id: "cron-drain",
      commitSha: "ffcf342a68c53e3c7b10436f303f7a3d91bf7ba2",
      path: "gateway/session_unattended_unknown.py",
      symbol: "_end_cron_run_session",
      lines: [
        279,
        296
      ],
      role: "运行中 drain 收尾"
    },
    {
      id: "cron-close-tests",
      commitSha: "ffcf342a68c53e3c7b10436f303f7a3d91bf7ba2",
      path: "tests/gateway/test_session_inbox.py",
      symbol: "test_interrupted_cron_admission_settled_at_boot_ends_run_session_and_clears_inbox_running",
      lines: [
        345,
        409
      ],
      role: "两端都清除 Inbox 状态"
    },
    {
      id: "cron-inbox",
      commitSha: "ffcf342a68c53e3c7b10436f303f7a3d91bf7ba2",
      path: "gateway/session_inbox.py",
      symbol: "_cron_admission_terminal",
      lines: [
        62,
        91
      ],
      role: "用终态补足缺失会话结束时间"
    },
    {
      id: "cron-inbox-test",
      commitSha: "ffcf342a68c53e3c7b10436f303f7a3d91bf7ba2",
      path: "tests/gateway/test_session_inbox.py",
      symbol: "test_inbox_treats_terminal_cron_admission_as_not_running_even_if_ended_at_is_null",
      lines: [
        413,
        441
      ],
      role: "活跃保持 cron，结清允许续接"
    }
  ],
  sections: [
    {
      heading: "派发之前就联不上，消息怎么留",
      body: [
        "房间驱动在派发前探测成员所在 Gateway。成员机器以安装 ID 和 URL 标识，当前退避期间，同机成员挂在同一个 outage 下。探针没有得到回答时，`require_online` 抛出 `retryable=True, not_admitted=True`。成员离线状态和待处理数可以向房间显示。夹具中同一线程的两条提问可被新的回合一起看到，另外线程的请求仍单独处理，断言离线和恢复通知各一。"
      ],
      evidence: [
        "probe",
        "pre",
        "daemon"
      ]
    },
    {
      heading: "已知开始后再断开，需要结清原执行",
      body: [
        "另一个夹具故意等模型 gate 已进入才关闭成员 Gateway。回来后，旧执行报 `member gateway restarted`，后来提交的任务能接着运行，两条输入各被假模型看到一次。重启收尾按 session、owner epoch、generation 聚合未知记录。房间成员的旧 `started` 回合转为 `terminal/interrupted`，解除下一条准入阻塞。普通 GUI 用户启动的未知回合继续等待用户决策，持有未确认 detached 执行的组也被排除在自动收尾之外。"
      ],
      evidence: [
        "daemon",
        "boot",
        "boot-check"
      ]
    },
    {
      heading: "自动补投恢复的是原任务，新的 Stop 仍生效",
      body: [
        "补投仍用原执行代，避免把远端可能已接管的任务变成另一项执行。若记录的源消息序号落在 Stop 边界内，或同线程用户已经发了序号更大的消息，就不自动唤醒。测试让 Stop 在补投回执返回前到达，当时停止零条；回执返回并重开原执行后再检查 Stop，假 peer 对同一任务和执行代先回 running，第二次才回 cancelled，最终任务确为 `cancelled`。用户显式点击 Retry 的对照仍沿用原执行代，但不会被旧 Stop 边界自动取消；当前可观察状态是 `indeterminate`，还要继续看远端是否出结果。"
      ],
      evidence: [
        "arm",
        "due",
        "reopen",
        "race"
      ]
    },
    {
      heading: "结清自动任务后，再结束 Inbox 中的运行会话",
      body: [
        "`ffcf342a` 在启动恢复和运行中 drain 把 cron admission 判为终态之后，确认原会话由 cron 创建，并结束当前 lineage tip。完成时使用 `cron_complete`，其他该分支的结清使用 `cron_incomplete_no_output`。"
      ],
      evidence: [
        "cron-close",
        "cron-drain",
        "cron-close-tests"
      ]
    },
    {
      heading: "读到旧记录也能还原终态",
      body: [
        "Inbox 检查会话自身的 cron admissions 是否均已终止。测试先让活跃项保持 `running=true` 及 cron 绑定，直接结清后保留空的会话结束时间，列表仍清除运行标志，手动续对话可接为 GUI 绑定。"
      ],
      evidence: [
        "cron-inbox",
        "cron-inbox-test"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12",
      ref: "ffcf342a",
      url: "https://github.com/NousResearch/hermes-agent/commit/ffcf342a68c53e3c7b10436f303f7a3d91bf7ba2",
      change: "结清 cron admission 后收束对应运行会话，兼容缺失结束时间的 Inbox 旧记录。"
    }
  ],
  verification: {
    input: "模拟派发前离线、模型已启动后 Gateway 重启、同线程新消息及自动补投途中 Stop。",
    assertion: "前置离线出现 deferred，执行中重启不再跑旧任务，后续可准入；补投原代后发现 Stop，任务达到 cancelled。 启动恢复和运行时 drain 均结束丢失的 cron run，Inbox 据终态清除运行标志。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "上游含本地 daemon 和假 peer 两种夹具，本轮均未运行。不同阶段属于三个固定提交，未验证跨机器恰好一次。"
  },
  invariants: [
    "未准入可成为重试前提，已开始的执行要按原身份结清。",
    "自动补投和显式 Retry 对 Stop 边界的处理不同。"
  ],
  engineeringChecklist: [
    "把 Gateway 断点分别放到能力探针和模型已启动之后，核对旧任务实际执行计数。",
    "故意让补投回执晚于 Stop，确认同一执行代随后收到取消。",
    "把房间自动启动的任务与真实人的 GUI 回合分别重启，核对队头是否按所有者规则释放。",
    "结束 cron admission，并保留空的会话结束时间，核对 Inbox 状态及继续对话资格。"
  ]
};

export default article;
