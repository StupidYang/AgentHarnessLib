import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-scheduler-stop-fencing',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c68ee2c88a6987ca6cad1b973e4a0fe354f81278',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow 定时器领到了任务但还没启动，停机交还哪一批？',
  subtitle: '跟踪一次批量领取后突然发生的停机',
  domain: '任务调度',
  mechanisms: ['锁与租约', '取消传播', '幂等与去重'],
  scenarios: ['并发写入冲突', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '一次领取 A、B、C，派出 A 后收到停机信号。游标要准确指出还有哪些租约需要交回，尤其是取消恰好打断派发时。',
  keyFindings: [
    '停机时尝试交还尚未派发的批次后缀。取消发生在派发中时，当前项也用原 owner 条件尝试交还。',
    '三组竞态分别检查对端领取全部任务、对端只领取批次剩余任务，以及轮询取消后第一项的 active run 仍存在且对端只领取剩余两项。',
    '后续通知 worker 只即时退还还未进入发送函数的通知。被取消打断的通知仍为 sending，留给超时恢复。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-scheduler-release-leases',
      path: 'backend/app/scheduler/service.py',
      symbol: 'remaining_index',
      lines: [529, 563],
      role: '停止、派发中取消与批次后缀',
    },
    {
      id: 'test-deerflow-scheduler-stop-race',
      path: 'backend/tests/test_scheduled_task_dispatch_race.py',
      symbol: 'active_task_1',
      lines: [555, 575],
      role: '派发中轮询取消后第一项的 active run 仍存在，剩余两项解除租约并由对端领取',
    },
    {
      id: 'scheduler-owner-release',
      path: 'backend/app/scheduler/service.py',
      symbol: 'expected_lease_owner',
      lines: [763, 779],
      role: '计划任务归还时传入原租约 owner，逐项处理批次后缀',
    },
    {
      id: 'scheduler-stop-after-claim',
      path: 'backend/tests/test_scheduled_task_dispatch_race.py',
      symbol: 'launched_a',
      lines: [436, 447],
      role: '领取后立即停机时本方未派发，原两项的租约为空，对端领到全部',
    },
    {
      id: 'scheduler-stop-mid-batch',
      path: 'backend/tests/test_scheduled_task_dispatch_race.py',
      symbol: 'launched_a',
      lines: [497, 508],
      role: '本方仅派出第一项，其余两项解除租约并由对端领取',
    },
    {
      id: 'outbox-release',
      path: 'backend/app/scheduler/notification_delivery.py',
      symbol: 'run_once',
      lines: [144, 164],
      role: '按 iterator 的尚未读取项归还原 claim token',
      commitSha: '674a9cc37f81eda19c590d381b5e46f8760e72aa',
    },
    {
      id: 'outbox-stale',
      path: 'backend/app/scheduler/notification_delivery.py',
      symbol: '_recover_stale_sending',
      lines: [185, 197],
      role: '已开始通知的过期恢复入口',
      commitSha: '674a9cc37f81eda19c590d381b5e46f8760e72aa',
    },
    {
      id: 'outbox-test',
      path: 'backend/tests/test_notification_deliveries_repository.py',
      symbol: 'test_cancelled_worker_releases_only_unstarted_deliveries',
      lines: [286, 320],
      role: '验证已开始与未开始通知的领取、计数和过期',
      commitSha: '674a9cc37f81eda19c590d381b5e46f8760e72aa',
    },
    {
      id: 'sqlite-wait',
      path: 'backend/tests/test_notification_deliveries_repository.py',
      symbol: 'test_release_bounds_sqlite_writer_wait_and_restores_busy_timeout',
      lines: [323, 353],
      role: 'writer 锁定时清理有界失败且原领取仍有效，释放锁后回收并恢复连接超时',
      commitSha: '674a9cc37f81eda19c590d381b5e46f8760e72aa',
    },
    {
      id: "sqlite-claim",
      path: "backend/packages/harness/deerflow/persistence/scheduled_tasks/sql.py",
      symbol: "claim_due_tasks",
      lines: [
        492,
        550
      ],
      role: "SQLite 挑候选与领取租约",
      commitSha: "58a9d6300f4ed873b6f3efcbac0dbdf005d4c6f9"
    },
    {
      id: "pause-race",
      path: "backend/tests/test_scheduled_task_dispatch_race.py",
      symbol: "lease_owner",
      lines: [
        286,
        350
      ],
      role: "并发领取和暂停",
      commitSha: "58a9d6300f4ed873b6f3efcbac0dbdf005d4c6f9"
    },
    {
      id: "cursor-projection",
      path: "backend/packages/harness/deerflow/persistence/scheduled_task_runs/projection.py",
      symbol: "has_later_cron_cursor",
      lines: [
        67,
        110
      ],
      role: "投影前识别已超前游标",
      commitSha: "9e30379a5581e3fa4c3b468732de9edc9f1b3ddb"
    },
    {
      id: "launch-accounting",
      path: "backend/packages/harness/deerflow/persistence/scheduled_task_runs/projection.py",
      symbol: "account_launch",
      lines: [
        151,
        168
      ],
      role: "运行次数入账边界",
      commitSha: "9e30379a5581e3fa4c3b468732de9edc9f1b3ddb"
    },
    {
      id: "late-ack",
      path: "backend/tests/test_scheduler_unschedulable_task.py",
      symbol: "test_late_gateway_response_preserves_the_recovered_cron_slot",
      lines: [
        97,
        132
      ],
      role: "交接后放行旧 Acknowledgement",
      commitSha: "9e30379a5581e3fa4c3b468732de9edc9f1b3ddb"
    }
  ],
  sections: [
    {
      heading: '批次拿到租约后，停机发生在哪一步？',
      body: [
        '设调度器一次领取 A、B、C。A 派发完成后收到停机信号，循环在处理 B 前发现停止标记。此时要交还的是 B 和 C。如果把 A 一起退回，其他实例可能再次领取已经派出的任务。',
        '`remaining_index` 记录待清理后缀的起点。开始派发当前项时先推进游标，取消恰好打断这一项时再退回，把它也交给带原 holder 条件的退租操作。如果派发已经释放原租约，这次退租不会匹配。回归分别断言领取后停机时对端拿到全部，派出一项后只拿到剩余项，以及派发中取消时首项的 active run 仍存在、对端还是只拿到后两项。',
      ],
      evidence: ['deerflow-scheduler-release-leases', 'scheduler-owner-release', 'scheduler-stop-after-claim', 'scheduler-stop-mid-batch', 'test-deerflow-scheduler-stop-race'],
    },
    {
      heading: '通知 outbox 也需要记录已交出边界',
      body: [
        '在 `674a9cc3` 中，通知 worker 一次领取四条。第一条发送完成，第二条在发送途中被取消，第三和第四条还没取出。`run_once` 把领取结果包成迭代器，进入单条发送前就推进。收到取消时，只从剩余项提取 `(id, claim_token)` 交还，再向上抛出取消。当时正在发送的一条保留 `sending`，因为它可能已到达 IM 供应商。',
        '对应回归让接替实例马上领取未开始的两条，两类尝试计数都为零。把时钟推进十一分钟，再用十分钟阈值回收，只有被打断的一条重新可领。归还步骤设一秒异步超时。独立 SQLite 测试持有 writer 锁，直接调用仓库的退租方法，在测试的两秒上限内收到 database is locked。领取仍有效，连接的 busy_timeout 恢复为 4000 毫秒。放锁后再次退租，原记录随即可以重领。',
      ],
      evidence: ['outbox-release', 'outbox-stale', 'outbox-test', 'sqlite-wait'],
    },
    {
      heading: "SQLite 在挑候选之前取得写事务",
      body: [
        "`58a9d630` 处理 SQLite 领取边界。调度器准备领到期项时，管理员已持有 SQLite 写事务，正在暂停同一任务。领取方在读候选前先执行 `BEGIN IMMEDIATE`，等暂停提交后只读到新状态。回归用 SQL 监听确认领取方确实开始争夺 writer，然后放行暂停；暂停返回 paused、领取结果为空、最终行仍 paused 且没有 lease owner。"
      ],
      evidence: [
        "sqlite-claim",
        "pause-race"
      ]
    },
    {
      heading: "迟到的启动响应不能把恢复过的 cron 再推进",
      body: [
        "`9e30379a` 处理另一个时序。网关先接受运行但旧协程还未拿到响应，接管者可按持久记录恢复并推进时钟。投影检查 occurrence 是否仍可推进以及游标是否已经超前，运行计数按 occurrence 的首次入账。",
        "测试让恢复先得出原时刻后两分钟的槽位，放行旧响应后下一槽仍保持该时间，计数仍为 1。只按收到启动响应次数投影会漏期或多记。"
      ],
      evidence: [
        "cursor-projection",
        "launch-accounting",
        "late-ack"
      ]
    }
  ],
  verification: {
    input: "固定提交 `c68ee2c8` 的 `app/scheduler/service.py` 与 `test_scheduled_task_dispatch_race.py`：在领取后、批中途和轮询器取消三个时点触发停机。 补一批四条通知，在第二条实际开始发送后触发取消。 此次还核对在 SQLite 争取领取时并发 pause，另先恢复 cron 再释放旧网关响应。",
    assertion: "未启动任务的租约被释放并可由对端立即领取；已入队/运行中任务及较新状态不被覆盖。 后两条即时可领且两类 attempts 为零，中断项只在 stale 重置后恢复。 此次还核对SQLite 先提交 pause，后到的领取为空且 lease_owner 为空。已恢复的下次运行时间和计数不被旧响应覆盖。",
    result: "静态核对固定版本源码和测试断言，未运行上游测试。",
    limit: "SQL 竞争与网关迟到响应取自各自提交。",
    command: "# c68ee2c8 · 在 backend 目录运行\npytest -q tests/test_scheduled_task_dispatch_race.py -k \"releases\"",
  },
  invariants: ['调度器停机或轮询器取消时，只释放尚未启动的租约，绝不重置或覆写已入队/运行中任务的状态。',
    '退租操作必须带 owner/状态条件保护，防止覆盖对端或下游写入的较新状态。', '通知 outbox 的即时归还只处理尚未发出的领取项。'],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'c68ee2c',
      url: 'https://github.com/bytedance/deer-flow/commit/c68ee2c88a6987ca6cad1b973e4a0fe354f81278',
      change: '【T-175 首次建立】拆解 DeerFlow 定时调度器停机时仅交还未启动租约与防覆写护栏（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 c68ee2c8',
      url: 'https://github.com/bytedance/deer-flow/commit/c68ee2c88a6987ca6cad1b973e4a0fe354f81278',
      change: '将释放函数和批次游标的调用位置一起列入证据。',
    },
    {
      date: '2026.12.29',
      ref: '674a9cc3',
      url: 'https://github.com/bytedance/deer-flow/commit/674a9cc37f81eda19c590d381b5e46f8760e72aa',
      change: '补充通知 outbox 被取消时仅归还未开始派发，保留发送中项目的过期恢复路径。',
    },
    {
      date: "2026.12.31",
      ref: "58a9d630",
      url: "https://github.com/bytedance/deer-flow/commit/58a9d6300f4ed873b6f3efcbac0dbdf005d4c6f9",
      change: "SQLite 领取和暂停使用先取写事务的顺序。"
    },
    {
      date: "2026.12.31",
      ref: "9e30379a",
      url: "https://github.com/bytedance/deer-flow/commit/9e30379a5581e3fa4c3b468732de9edc9f1b3ddb",
      change: "恢复时钟后的迟到回执不重复推进时钟或记账。"
    }
  ],
  engineeringChecklist: ['批量领取型调度器在 `try/finally` 或取消处理中追踪“已派发索引”，只退还剩余未启动子集的租约。',
    '退租 SQL/存储更新必须带原 owner 与未启动前置条件，避免覆盖并发推进的新状态。', '同批四条让首条完成、第二条发送中取消，分别验证即时可领项、计数与超时恢复项。',
    '在 SQLite pause 未提交时发起 claim，用 SQL 监听确认争用顺序。放行后校验任务状态、租约和返回列表。',
    '让恢复先写下一次 cron，再放行原网关响应，对照下一次时间和运行计数。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'multi-agent-and-harness2'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
