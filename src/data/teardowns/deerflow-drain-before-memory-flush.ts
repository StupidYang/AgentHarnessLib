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
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '最后一次模型调用结束时还可能新增记忆。如果消费者先关闭，刚生成的观察记录就无人处理。',
  keyFindings: ['排空异常会被记录，flush 可能超时，是否关闭还取决于预热任务。', '如果预热尚未完成，后端关闭函数即使存在也不会在这里执行。'],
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
  ],
  verification: {
    input: '排空抛出普通异常、刷新返回假，或预热尚未结束。',
    assertion: '排空异常被记录后仍清理，刷新返回假会警告，预热未结束时不在此处调用 close。',
    result: '已在固定版本 84cd8d2e 核对 _shutdown_runs_and_memory、shutdown_flush、test_langgraph_runtime_drains_runs_before_closing_checkpointer。',
    limit: '本次未运行上游测试。进程被强制终止时可能完全没有机会执行这些步骤。',
  },
  invariants: ['进入 finally 只能证明开始收尾，不能证明所有记忆已经持久化。'],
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
  ],
  engineeringChecklist: ['记录最后一条记忆入队、排空返回和 flush 开始的时刻。', '分别让刷新超时与预热未完成，检查告警和 close 调用次数。'],
  relatedLessonIds: ['memory-and-long-running', 'background-tasks'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
