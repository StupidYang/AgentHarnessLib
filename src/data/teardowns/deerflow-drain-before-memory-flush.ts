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
  title: 'Deer-Flow 关停时，为什么要先排空在途运行再 flush 和关闭记忆后端？',
  subtitle: '拆解 `gateway/app.py` 的 `_shutdown_runs_and_memory`：先 `drain_runs()` 接住最后一条观察、再挂起系统回调、最后才 `shutdown_flush` 与 `close`。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '网关优雅关停（lifespan shutdown）期间，如果先关闭记忆管理器再去排空在途运行，正在收尾的 Agent 发出的最后一条记忆观察就会撞上已关闭的队列或数据库直接丢失；反过来如果先挂起观察再排空，收尾阶段的记忆又会被截断。Deer-Flow 把关停顺序锁死成三段：`drain_runs()` → 挂起扩展系统观察 → `_shutdown_memory_backend()`。',
  keyFindings: [
    '`_shutdown_runs_and_memory()`（`backend/app/gateway/app.py` L301-318）严格按序执行：① `await drain_runs()` 等在途运行排空（期间允许收尾运行继续产生最后一项记忆观察）；② `suspend_extension_system_observations()` 屏蔽随后记忆 flush 自身触发的旁路系统模型回调；③ `await _shutdown_memory_backend(...)` 在调用方取消屏蔽内执行 `manager.shutdown_flush(flush_timeout)` 与 `close()`。',
    '记忆检索索引预热任务（`_warm_memory_retrieval`）在关停时只给很短的预算（`_RETRIEVAL_WARM_SHUTDOWN_TIMEOUT_SECONDS = 1.0`），而规范的记忆队列落盘（`shutdown_flush`）保留完整配置超时预算，不被预热任务挤占。',
    '`test_gateway_run_drain_shutdown.py`（L70-520）覆盖了在途运行排空、排空先于关闭 checkpointer、排空期间完成的运行保留终态以及超时有界收尾等路径（优雅关停顺序保障，不等同于 SIGKILL 强杀时的持久性保证）。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-shutdown-runs-memory',
      path: 'backend/app/gateway/app.py',
      symbol: '_shutdown_runs_and_memory',
      lines: [301, 342],
      role: '编排网关优雅关停三阶段：先排空在途运行，再挂起扩展系统观察，最后 flush 并关闭记忆后端。',
    },
    {
      id: 'test-deerflow-drain-shutdown',
      path: 'backend/tests/test_gateway_run_drain_shutdown.py',
      symbol: 'test_langgraph_runtime_drains_runs_before_closing_checkpointer',
      lines: [265, 355],
      role: '验证关停时先排空在途运行并刷完真实图检查点，再关闭底层持久化与记忆后端。',
    },
  ],
  diagramTitle: 'Deer-Flow 网关优雅关停三阶段顺序：排空运行 → 挂起旁路观察 → Flush 并关闭记忆',
  diagramCaption: '确保排空期最后一条观察安全入队并随 shutdown_flush 落盘，且 flush 自身不触发新的旁路写入。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="Deer-Flow 网关关停先排空再 flush 记忆">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="234" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="135" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. drain_runs()</text>
  <text x="135" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">排空所有在途运行</text>
  <text x="135" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">收尾期仍允许送入最后</text>
  <text x="135" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">一项记忆观察与检查点</text>

  <path d="M256 94h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="284" y="24" width="244" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="406" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 挂起扩展系统观察</text>
  <text x="406" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">suspend_extension_system_observations</text>
  <text x="406" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">阻止后续记忆 flush 触发的</text>
  <text x="406" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">系统模型回调再产生新写入</text>

  <path d="M532 94h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="560" y="24" width="242" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="54" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">3. _shutdown_memory_backend</text>
  <text x="681" y="84" font-size="11.5" text-anchor="middle" fill="var(--text)">manager.shutdown_flush(budget)</text>
  <text x="681" y="108" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保留完整 flush 超时预算</text>
  <text x="681" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">最后关闭后端，关闭后再无写入</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">该顺序保障的是优雅关停（SIGTERM/lifespan）下的零丢序，不构成 SIGKILL 强杀的持久性保证。</text>
</svg>`,
  sections: [
    {
      heading: '把生产者和消费者的关停依赖排成单向流水线',
      body: [
        '在带异步记忆队列的 Agent 网关里，在途运行的 Agent 是记忆观察的**生产者**，而记忆后端（`MemoryManager`）是**消费者**。如果关停钩子按注册逆序或并发方式先关了消费者，在途运行在收尾瞬间产出的最后一条观察就会写入失败；而如果记忆 flush 自己还会调用系统模型做总结、并被扩展观测钩子捕获成新事件，就会在关闭期形成自激写入循环。',
        '`gateway/app.py` 的 `_shutdown_runs_and_memory()`（L301-342）用清晰的三步单向顺序解开死结：先 `await drain_runs()` 等所有生产者收尾完毕，再调用 `suspend_extension_system_observations()` 关掉系统模型旁路采集，最后调用 `_shutdown_memory_backend()` 以完整预算执行 `shutdown_flush` 并关闭后端，确保关闭后再无新写入。',
      ],
      evidence: ['deerflow-shutdown-runs-memory', 'test-deerflow-drain-shutdown'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `deer-flow` 依赖运行 pytest；结论基于固定提交 `84cd8d2e` 源码与单测静态核对，且仅覆盖优雅关停路径，不构成强杀（SIGKILL）或断电时的持久性保证。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `84cd8d2e` 的 `backend/app/gateway/app.py` 与 `test_gateway_run_drain_shutdown.py`：在途运行排空、检查点刷新与记忆后端关停顺序测试。',
    assertion:
      '关停先执行 `drain_runs()`，再挂起扩展系统观察，最后才执行记忆队列 `shutdown_flush` 与关闭，关闭后无新写入。',
    result:
      '本轮未在本地安装 `deer-flow` 依赖运行 pytest；结论基于固定提交 `84cd8d2e1e9d32165605d2a0384e84e9f3a88962` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未覆盖 SIGKILL 强制终止或外部数据库网络断开下的半写恢复。',
    command:
      '在 deer-flow/backend 目录安装测试依赖后运行：pytest -q tests/test_gateway_run_drain_shutdown.py',
  },
  invariants: [
    '优雅关停必须严格遵循“先排空生产者（`drain_runs`）→ 挂起旁路观测 → 最后 flush 并关闭消费者（记忆后端）”的单向顺序。',
    '记忆检索预热等非关键后台任务的关停超时不得挤占主记忆队列的 `shutdown_flush` 预算。',
  ],
  codeExcerpts: [
    {
      title: '优雅关停三阶段编排',
      lang: 'python',
      code: `async def _shutdown_runs_and_memory(*, drain_runs, retrieval_warm_finished):
    if drain_runs is not None:
        await drain_runs()                      # 1. 先排空所有在途运行
    suspend_extension_system_observations()     # 2. 防止 flush 自身的系统模型调用再产观察
    await _shutdown_memory_backend(...)         # 3. 完整预算 flush 并关闭记忆后端`,
      caption: '摘自 `backend/app/gateway/app.py` L301-318 核心顺序。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '84cd8d2',
      url: 'https://github.com/bytedance/deer-flow/commit/84cd8d2e1e9d32165605d2a0384e84e9f3a88962',
      change: '在 `gateway/app.py` 中确立先排空在途运行、再挂起系统观察、最后 flush/close 记忆后端的优雅关停顺序。',
    },
  ],
  engineeringChecklist: [
    '梳理服务 lifespan shutdown 时，按“生产者排空 → 关闭旁路钩子 → 消费者 flush/close”严格串行，不要把所有清理塞进 `asyncio.gather` 并发关。',
    '给非关键后台预热任务设置极短的关停超时（如 1s），把大部分优雅退出窗口留给核心状态与记忆落盘。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'background-tasks'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
