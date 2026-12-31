import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-runtime-protocol',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'd916b9a71b96bc1228586c0efe189ced59dc0bfe',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'OpenCode 正在处理一条消息，又收到两次唤醒怎么办？',
  subtitle: '从 pendingWake 的合并规则追到收件箱的消费时机',
  domain: '任务调度',
  mechanisms: ['队列调度', '状态机'],
  scenarios: ['任务排队与阻塞', '消息投递失败'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '同一个会话先收到新问题，紧接着又收到一条补充说明。若只保留最后一次唤醒的类型，原先排队的问题可能错过处理机会。',
  keyFindings: ['同一执行期间的多次唤醒会合并，范围更宽的 input 不会被后来的 steer 降级。', '收件箱保存业务输入，唤醒标记只需要记录下一次允许检查的范围。'],
  sourceFiles: [
    {
      path: 'packages/core/src/session/run-coordinator.ts',
      symbol: 'pendingWake',
      role: '已有执行时合并唤醒范围',
      id: 'ref-1',
      lines: [144, 153],
    },
    {
      path: 'packages/core/src/session/inbox.ts',
      symbol: 'Promotable',
      role: '区分步骤边界和普通输入边界',
      id: 'ref-2',
      lines: [67, 76],
    },
    {
      path: 'packages/core/src/session/run-coordinator.ts',
      symbol: 'execution.pendingWake',
      role: '本次处理结束后决定是否继续',
      id: 'ref-3',
      lines: [79, 92],
    },
  ],
  sections: [
    {
      heading: '合并的是通知，消息仍在收件箱里',
      body: [
        '`steer` 只允许取出插话。`input` 范围更宽，在没有插话时还允许提取一条排队输入。执行已经存在时，`wake` 只更新待处理范围。',
        '已有 input 时再来 steer，保留 input；反过来也会升级到 input。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '谁负责下一轮检查？',
      body: [
        '当前 `drain` 返回后，循环检查是否正在停止、是否还存在待处理唤醒。需要继续时，把待处理范围移到当前执行，清空标记并让出执行权，再开始下一次处理。',
        '合并两次通知不会把两条业务输入拼成同一条，也不表示允许同时运行两个消费者。',
      ],
      evidence: ['ref-3'],
    },
  ],
  verification: {
    input: '处理中依次收到 input 和 steer，交换两者顺序重复一次。',
    assertion: '两种顺序最终都保留 input 范围，当前处理结束后才重新检查。',
    result: '已在固定版本 d916b9a7 核对 pendingWake、Promotable、execution.pendingWake。',
    limit: '本次未运行上游测试。只分析同一个键的内存调度，未覆盖进程重启或分布式竞争。',
  },
  invariants: ['合并唤醒时不能把允许消费普通输入的范围降成只处理插话。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'd916b9a',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '首次建立 OpenCode 运行时内核与事件协议源码拆解：覆盖 Doorbell 协调器、三级收件箱、事务性 Bus 与背压 SSE EventFeed。',
    },
    {
      date: '2026.12.09',
      ref: 'PR #67880 / #68385 / 0d0dd19',
      url: 'https://github.com/anomalyco/opencode/commit/0d0dd1997bf62a4b77427a44836e28f0811b8bb4',
      change: '【T-06D-E1 演进】厘清旧回合收尾、排队新输入与后台子任务回报的跨恢复时间线：shutdown 保留 claim/Job 供重启优先 `Continue` 恢复旧回合，`settle()` 按 `pendingWake` 门铃与 `SessionInbox.boundary` 隔离 steer/control 与 queued input，`subagentReport.prepare` + 事务 `publishTerminal` 保证回报不丢、不重、无空回报。',
    },
    {
      date: '2026.12.15',
      ref: 'PR #70879 / #70870 / #70517',
      url: 'https://github.com/anomalyco/opencode/pull/70879',
      change: '【T-06D-E2/E3 演进】`latestSequence()` 联合查询游标/事件/消息/Inbox 四表最大值防游标缺失或落后时本地续号撞投影，外部重放仍按真实游标校验（#70879）；`Job.removeBlock` 按 `generation`（`job.scope`）隔离防旧代取消清理误解新代同名任务阻塞（#70870）；`WaitTool` 仅响应 `delivery === "steer"`（含动态提升）而不被普通 `queue` 输入反复打断（#70517）。',
    },
    {
      date: '2026.12.16',
      ref: '987c5a30',
      url: 'https://github.com/anomalyco/opencode/commit/987c5a30be0c2370c53108929d0ba5978d6e4a1e',
      change: '【T-06D-E4 演进】Code Mode 持久化快照改由 `RUN_STATE_FORMAT = "run-state/1"` 与 `psychoscript` 引擎相容性判定，同格式宿主升级可续跑，格式变化则丢弃快照并仅报告一次中断（静态核验，未运行测试）。',
    },
    {
      date: '2026.12.20',
      ref: '6d62256',
      url: 'https://github.com/anomalyco/opencode/commit/6d62256fea729ba16f4ed403871fdc3ce8557eb3',
      change: '【T-06D-E5 演进】`codemode-agents.ts` 保证 Code Mode 内带/不带 `system` 的两次 `llm` 调用互不共享前一次调用或父会话历史（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d916b9a7',
      url: 'https://github.com/anomalyco/opencode/commit/d916b9a71b96bc1228586c0efe189ced59dc0bfe',
      change: '同一执行期间的多次唤醒会合并，范围更宽的 input 不会被后来的 steer 降级。',
    },
  ],
  engineeringChecklist: ['在同一轮 drain 期间依次发 input 和 steer，然后交换顺序。', '比较两次的待处理范围，并分别统计通知数与实际消费的消息数。'],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks', 'full-nano-codex'],
  relatedArticleIds: ['openai-unlocking-codex', 'openai-unrolling-codex'],
};

export default teardown;
