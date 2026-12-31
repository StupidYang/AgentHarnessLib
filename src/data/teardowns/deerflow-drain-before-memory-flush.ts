import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-drain-before-memory-flush',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '84cd8d2e1e9d32165605d2a0384e84e9f3a88962',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'DeerFlow 关停时，记忆队列一定能写完吗？',
  subtitle: '从生产者排空追到刷新超时和后端关闭条件',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '并发控制', '超时控制'],
  scenarios: ['环境启动或退出'],
  difficulty: '专家',
  readMinutes: 3,
  oneLiner: '最后一次模型调用结束时还可能新增记忆。如果消费者先关闭，刚生成的观察记录就无人处理。',
  keyFindings: ['排空异常会被记录，flush 可能超时，是否关闭还取决于预热任务。', '同一截止时间内复查队列和处理线程，防止第一次 join 返回就误报完成。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'backend/app/gateway/app.py',
      symbol: '_shutdown_runs_and_memory',
      lines: [301, 317],
      role: '排空运行、暂停旁路观察和进入后端清理',
    },
    {
      id: 'ref-2',
      path: 'backend/app/gateway/app.py',
      symbol: 'shutdown_flush',
      lines: [320, 350],
      role: '落盘超时、失败与有条件的关闭逻辑',
    },
    {
      id: 'ref-3',
      path: 'backend/tests/test_gateway_run_drain_shutdown.py',
      symbol: 'test_langgraph_runtime_drains_runs_before_closing_checkpointer',
      lines: [268, 293],
      role: '运行排空与检查点存储关闭的顺序',
    },
    {
      id: 'loop-drain',
      path: 'backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/queue.py',
      symbol: 'flush_sync',
      lines: [398, 489],
      role: '单截止时间内等待、重新读取队列和保留 timer',
      commitSha: 'e70dd912f6ebf0ff35fa0b04689d34bdc35621a1',
    },
    {
      id: 'rearm-test',
      path: 'backend/tests/test_memory_queue.py',
      symbol: 'test_flush_sync_waits_for_rearmed_worker_that_races_shutdown_drain',
      lines: [514, 598],
      role: '让第二个 worker 在第一个 join 返回前获得工作',
      commitSha: 'e70dd912f6ebf0ff35fa0b04689d34bdc35621a1',
    },
    {
      id: 'deadline-test',
      path: 'backend/tests/test_memory_queue.py',
      symbol: 'test_flush_sync_preserves_pending_timer_when_budget_expires_before_followup',
      lines: [701, 760],
      role: '当预算提前到期，看后续 timer 是否保留',
      commitSha: 'e70dd912f6ebf0ff35fa0b04689d34bdc35621a1',
    },
  ],
  sections: [
    {
      heading: '先让生产者收尾',
      body: [
        '关停入口先等待运行排空，再尝试暂停扩展的系统模型观察，以免记忆刷新本身又触发观察。随后才进入记忆后端的关停逻辑。',
        '排空或暂停观察抛出普通异常时会记录日志，代码仍然继续清理。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '进入清理不等于写入成功',
      body: [
        '`shutdown_flush` 使用配置的超时时间。它返回假时，日志明确提示剩余更新可能丢失。进入 finally 后还要检查 close 是否可调用、检索预热是否结束。',
        '运行时测试能看到运行排空先于存储关闭；它没有逐条核对记忆队列中的数据。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
    {
      heading: '第一次 join 返回时，可能已有第二个 worker',
      body: [
        '提交 `e70dd912` 的内存队列在同一个截止时间内复查两项条件。队列为空并且没有 worker 处理，才可以返回成功。如果 worker 已取走最后一批，pending 看起来为空但 `_processing` 仍为真，就用剩余时间 join，回来后重新进锁复查。若仍有未处理条目并有剩余时间，取消防抖计时器，启动后台线程来 flush。',
        '回归把第一轮 updater 卡住，加入一条第二轮记录，直到关停线程开始 join 第一轮后才释放它。让第二轮先开始，第一轮 join 才返回。`flush_sync` 必须继续等待第二轮，最终两条都处理且 pending 为零。补一个截止时间先到的对照，队列还有 late arrival 时返回 false，恢复计时器仍留着。它存在于进程内，可让尚未退出的进程继续处理。',
      ],
      evidence: ['loop-drain', 'rearm-test', 'deadline-test'],
    },
  ],
  verification: {
    input: '排空抛出普通异常、刷新返回假，或预热尚未结束。 增加在第一轮处理期间入队第二条，join 尚未返回时让第二线程先取出。',
    assertion: '排空异常被记录后仍清理，刷新返回假会警告，预热未结束时不在此处调用 close。 第一次 join 完成后还需等第二线程；若超时且后续 timer 尚未触发，应返回 false 并保留唤醒。',
    result: '已在固定版本 84cd8d2e 核对 _shutdown_runs_and_memory、shutdown_flush、test_langgraph_runtime_drains_runs_before_closing_checkpointer。 只静态核对线程夹具的处理顺序与两个返回条件。',
    limit: '本次未运行上游测试。进程被强制终止时可能完全没有机会执行这些步骤。 纯内存队列的 graceful shutdown 不证明崩溃后可恢复。',
  },
  invariants: ['进入 finally 只能证明开始收尾，不能证明所有记忆已经持久化。', 'flush_sync 成功要求同一次锁内观察到空队列与无工作线程，而非单次 join 返回。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '84cd8d2',
      url: 'https://github.com/bytedance/deer-flow/commit/84cd8d2e1e9d32165605d2a0384e84e9f3a88962',
      change: '在 `gateway/app.py` 中确立先排空在途运行、再挂起系统观察、最后 flush/close 记忆后端的优雅关停顺序。',
    },
    {
      date: '2026.12.24',
      ref: '审校 84cd8d2e',
      url: 'https://github.com/bytedance/deer-flow/commit/84cd8d2e1e9d32165605d2a0384e84e9f3a88962',
      change: '排空异常会被记录，flush 可能超时，是否关闭还取决于预热任务。',
    },
    {
      date: '2026.12.29',
      ref: 'e70dd912',
      url: 'https://github.com/bytedance/deer-flow/commit/e70dd912f6ebf0ff35fa0b04689d34bdc35621a1',
      change: '补充运行时源自内存队列的续挂竞态和单一绝对截止时间。',
    },
  ],
  engineeringChecklist: ['记录最后一条记忆入队、排空返回和 flush 开始的时刻。', '分别让刷新超时与预热未完成，检查告警和 close 调用次数。', '在 flush join 第一轮期间触发第二轮，核 flush 等完第二轮才返回 true；再覆盖截止时间抢先到达。'],
  relatedLessonIds: ['memory-and-long-running', 'background-tasks'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
