import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-durable-stop-recovery-fence',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Hermes 按下停止后，怎样避免当场重试和重启后续跑？',
  subtitle: '按回合所有权处理在途保存、重试和启动交接',
  domain: '执行循环',
  mechanisms: ['取消传播', '版本校验', '补偿清理'],
  scenarios: ['用户中途打断', '运行中断后继续'],
  difficulty: '专家',
  readMinutes: 8,
  oneLiner: '请求缩减后要重新检查停止信号，后台保存完成后也要核对当前修订。前者防止多发一次请求，后者防止重启后继续旧任务。',
  keyFindings: [
    '候选状态写盘时仍可能被停止动作抢先，发布前需要重新核对修订号。',
    '若旧候选已经写入，下一次对账应以当前运行状态为准。',
    '请求缩减、流重连退避、TUI 准入和线程交棒均有各自的停止收口。',
  ],
  sourceFiles: [
    {
      id: 'hermes-persist-candidate-fence',
      path: 'gateway/session_persistence.py',
      symbol: '_persist_entry_candidate',
      lines: [1128, 1176],
      role: '共享的 durable-before-publish 写入栅栏：结合 `key_write_lock`、`bump_key_revision_locked` 与 `reconcile` 阻止迟到候选写入复活已停止回合。',
    },
    {
      id: 'test-hermes-durable-stop-fence',
      path: 'tests/gateway/test_active_turn_recovery.py',
      symbol: 'test_mark_durable_active_turn_cancellation_aborts_late_worker_and_compensates_inflight_save',
      lines: [664, 795],
      role: '验证 Stop 后清除活跃/待恢复状态、按 owner 独立守卫不误清新拥有者，以及中止迟到旧标记并补偿在途保存。',
    },
    {
      id: 'case-72-0',
      path: 'agent/turn_overflow.py',
      symbol: '_try_shrink_413_images',
      lines: [343, 369],
      role: '缩图返回后的中断检查',
      commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
    },
    {
      id: 'case-72-1',
      path: 'agent/turn_overflow.py',
      symbol: '_try_strip_image_parts_from_tool_messages',
      lines: [436, 447],
      role: '去除视觉内容后先检查中断',
      commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
    },
    {
      id: 'case-72-2',
      path: 'tests/agent/test_overflow_stop_and_safe_exhaustion.py',
      symbol: 'test_stop_during_a_413_request_shrink_ends_interrupted_without_another_request',
      lines: [333, 358],
      role: '两条处理路径和两个缩减结果的交叉用例',
      commitSha: '76b6726636dfcb3e3e2f22be4022b4fe88c01349',
    },
    {
      id: "hold-order",
      commitSha: "200e57beae0eb5088995702026fb7f846c406ba8",
      path: "gateway/session_queue_hold.py",
      symbol: "store_hold",
      lines: [
        76,
        143
      ],
      role: "已持有队首及有序持久写入"
    },
    {
      id: "hold-race",
      commitSha: "200e57beae0eb5088995702026fb7f846c406ba8",
      path: "tests/gateway/test_session_queue_hold.py",
      symbol: "test_resume_during_wait_for_hold_stop_is_not_reheld",
      lines: [
        1080,
        1127
      ],
      role: "异常和 Stop、Resume 竞态"
    },
    {
      id: "stop-backoff",
      commitSha: "df97327d46e1bb61d3fbfbd7bcc69e936a64b625",
      path: "agent/chat_completion_helpers.py",
      symbol: "_wait_stream_retry_backoff",
      lines: [
        2326,
        2336
      ],
      role: "重连等待检查取消"
    },
    {
      id: "stop-backoff-test",
      commitSha: "df97327d46e1bb61d3fbfbd7bcc69e936a64b625",
      path: "tests/agent/test_stream_retry_backoff.py",
      symbol: "test_backoff_wait_returns_immediately_on_interrupt",
      lines: [
        58,
        67
      ],
      role: "插入两种取消后迅速返回"
    },
    {
      id: "claim-entry",
      commitSha: "3777cc024d74d5547de1b26cbd67906b8132dc4e",
      path: "tui_gateway/prompt_turn.py",
      symbol: "_admit_prompt_turn",
      lines: [
        150,
        193
      ],
      role: "准入检查中断和归还新领租约"
    },
    {
      id: "claim-stop",
      commitSha: "45ab9e5b2a5cb6b347aa95d9d0757788fc016f5e",
      path: "tui_gateway/session_lifecycle.py",
      symbol: "_turn_stop_latch",
      lines: [
        876,
        892
      ],
      role: "Stop 绑定现有 claim"
    },
    {
      id: "close-own-lease",
      commitSha: "2d57dd5ebd2428c79219a7ccfa54e1bccca1d84b",
      path: "tests/tui_gateway/test_closed_session_turn_lease.py",
      symbol: "test_closing_refusal_keeps_a_lease_the_session_already_held",
      lines: [
        75,
        142
      ],
      role: "Close 与准入竞态验证租约归属"
    },
    {
      id: "replacement-test",
      commitSha: "3777cc024d74d5547de1b26cbd67906b8132dc4e",
      path: "tests/tui_gateway/test_tui_claim_bound_stop.py",
      symbol: "test_stop_interrupts_replacement_agent_rebuilt_during_turn_setup",
      lines: [
        245,
        281
      ],
      role: "替换 Agent 后仍收到 Stop"
    },
    {
      id: "thread-return",
      commitSha: "db0f50282be2d90d8d42a3aa45d4b05314de042a",
      path: "tui_gateway/methods_prompt.py",
      symbol: "_start_submit_turn_thread",
      lines: [
        706,
        729
      ],
      role: "未启动或未交接归还自己所领 claim"
    },
    {
      id: "thread-return-test",
      commitSha: "db0f50282be2d90d8d42a3aa45d4b05314de042a",
      path: "tests/tui_gateway/test_tui_claim_bound_stop.py",
      symbol: "test_prompt_submit_thread_start_failure_releases_the_claim",
      lines: [
        183,
        225
      ],
      role: "失败后恢复前一线程并释放 claim"
    }
  ],
  sections: [
    {
      heading: 'Stop 返回了，磁盘上为什么还能有待恢复标记？',
      body: [
        '保存候选状态时，Hermes 在锁内分配修订号，再到锁外写入。此时用户按下停止，内存已经撤销恢复意图，较早发出的保存却可能刚写完磁盘。仅丢弃过期回调，下一次启动仍可能读到旧标记。',
        '`_persist_entry_candidate` 回到锁内检查当前键的修订号和快照代次。若先前尝试可能已经把过期候选写入存储，就需要按当前状态再做一次对账。',
        '验证时应该重新打开存储，检查 `active_turn_token` 和 `resume_pending`，还要让另一轮取得所有权，确认旧停止请求没有把新回合也清除。',
      ],
      evidence: ['hermes-persist-candidate-fence', 'test-hermes-durable-stop-fence'],
    },
    {
      heading: '另一个时间窗口：图片正在缩小',
      body: [
        '另看 `76b67266` 的请求处理路径。模型服务返回 413 后，框架可能缩小图片，也可能去掉工具消息里的图像部分。两个操作都需要时间，用户可以在这期间按下停止。',
        '测试把两种处理路径分别与“有缩减”和“没有缩减”组合。模拟函数先设置中断标志，再返回处理结果。四种情况下都要求 `interrupted` 为真，也不能带 `compression_exhausted`。如果先检查处理结果，就可能把用户停止误报成预算耗尽，或者多发一次请求。',
      ],
      evidence: ['case-72-0', 'case-72-1', 'case-72-2'],
    },
    {
      heading: "队列 hold 失败时，仍先传递这次 Stop",
      body: [
        "`200e57be` 中内存先记下需要冻结的准入项，持久写再按写入顺序提交。若 Resume 已清掉本轮 hold，晚到的写入发现快照不再属于当前持有集合就跳过。测试向 hold 注入异常，检查 Stop 对指定执行代已挂起或送达。另一组让 Resume 插进等待窗口，确认内存和持久 hold 都不复活。"
      ],
      evidence: [
        "hold-order",
        "hold-race"
      ]
    },
    {
      heading: "等待供应商重连也响应 Stop",
      body: [
        "`df97327d` 的流重连退避按最多 0.1 秒的小步等候，同时读 Agent 中断与请求取消状态，两个条件都能让等待提前退出。测试给退避等待中插入 0.2 秒后的取消，断言一秒内返回。"
      ],
      evidence: [
        "stop-backoff",
        "stop-backoff-test"
      ]
    },
    {
      heading: "TUI 交接中持有的是这一轮的 claim",
      body: [
        "`45ab9e5b` 的停止入口在锁内记录取消并取出当前 claim，释放锁后取消该 claim。后来获得的新 claim 具有独立中断范围。`3777cc02` 的准入会拒绝在 Agent 准备完成之前就被取消的 claim。若 Stop 落在 Agent 重建期间或其替身开始运行后，测试断言旧 Agent 未运行，替身仅执行一次且能看到中断。另一个 `2d57dd5e` 版本专测 Close 交接，晚到准入只释放自己新取得的租约，先前持有的租约留在原交接路径。"
      ],
      evidence: [
        "claim-entry",
        "claim-stop",
        "close-own-lease",
        "replacement-test"
      ]
    },
    {
      heading: "没有成功交棒的线程自己归还 claim",
      body: [
        "`db0f5028` 为线程启动失败和在线程体出错时分别设置归还点。启动失败仅在仍发布着自己的线程句柄时恢复前一把句柄。线程体异常只在 worker 尚未接手时归还 claim。测试分别让通知 worker 或 Prompt submit 线程启动失败，检查不遗留 `running`。"
      ],
      evidence: [
        "thread-return",
        "thread-return-test"
      ]
    }
  ],
  verification: {
    input: '停止与后台保存、413 请求缩减、队列 Resume、流重连退避和 TUI 准入交错。另加线程启动失败。',
    assertion: "过期恢复标记不复活。图片缩减后以 interrupted 结束。Resume 后不重新 hold，替身保留中断，未交棒线程归还自身占用。",
    result: '已按固定提交静态核对运行分支和对应上游测试断言。未运行 pytest。',
    limit: '未运行本地 pytest，且控制面停止栅栏不代表外部工具调用已撤销。',
    command: "# 1022d5a2 · 在上游仓库根目录运行\npytest -q tests/gateway/test_active_turn_recovery.py -k \"stop or durable_active_turn\"",
  },
  invariants: ['停止旧回合不能清掉后来取得所有权的新回合。', '请求处理过程中到达的停止信号优先于重试决定。'],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: '1022d5a',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
      change: '【T-187 首次建立】拆解 Hermes Stop 后的修订号栅栏与孤儿候选对账机制（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '并稿 hermes-stop-during-413-shrink',
      url: 'https://github.com/NousResearch/hermes-agent/commit/76b6726636dfcb3e3e2f22be4022b4fe88c01349',
      change: '413 处理期间收到停止，无论缩图是否有效都应中断。',
    },
    {
      date: '2026.12.24',
      ref: '审校 1022d5a2',
      url: 'https://github.com/NousResearch/hermes-agent/commit/1022d5a2e7b3b53d95bcf5d7a76b2f5e7001c829',
      change: '停止要在当前请求和重启后的恢复状态上分别生效。',
    },
    {
      date: "2026.12",
      ref: "200e57be",
      url: "https://github.com/NousResearch/hermes-agent/commit/200e57beae0eb5088995702026fb7f846c406ba8",
      change: "Stop 与持久队列 hold 独立送达，Resume 之后跳过旧的 hold。"
    },
    {
      date: "2026.12",
      ref: "df97327d",
      url: "https://github.com/NousResearch/hermes-agent/commit/df97327d46e1bb61d3fbfbd7bcc69e936a64b625",
      change: "流式重连的指数退避可被中断。"
    },
    {
      date: "2026.12",
      ref: "3777cc02",
      url: "https://github.com/NousResearch/hermes-agent/commit/3777cc024d74d5547de1b26cbd67906b8132dc4e",
      change: "TUI 准入按 claim 锁定 Stop，Close 仅回收本次后来获取的租约。"
    },
    {
      date: "2026.12",
      ref: "db0f5028",
      url: "https://github.com/NousResearch/hermes-agent/commit/db0f50282be2d90d8d42a3aa45d4b05314de042a",
      change: "提交线程或工作线程启动失败后归还本轮占用。"
    }
  ],
  engineeringChecklist: [
    '把 SQLite/磁盘 I/O 移出内存锁时，配套 key 级修订号校验和 `abort` 时的磁盘 `reconcile`，防止未发布候选残留在磁盘。',
    '为“Stop 后迟到旧写”与“新拥有者接管”分别写并发回归测试。',
    '让停止发生在图片处理过程中，检查结束原因和后续请求数。',
    "在线程句柄写入之后让启动报错，核对占用已释放、旧句柄仍正确且下一轮可提交。"
  ],
  relatedLessonIds: ['agent-loop-protocol', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
