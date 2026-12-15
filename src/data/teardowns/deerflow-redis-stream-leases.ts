import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-redis-stream-leases',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e23198270e3d4707b221af373b26d4a3c7b959c8',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Deer-Flow Redis 流式生产者租约：任务半路被取消，谁来把分布式锁清理干净？',
  subtitle: '拆解 bytedance/deer-flow #9084：防止中途取消毒化 `stopped` 状态、按 token 删锁以及关服前排干后台清理任务',
  difficulty: '专家',
  readMinutes: 8,
  oneLiner:
    '多实例流式输出时，Deer-Flow 用 Redis 活跃租约标记“当前哪个生产者正在往流里写”。一旦停止租约的动作在删 Redis 键的中途被 `asyncio` 取消，旧代码居然顺手把 `lease.stopped` 标成了 `True`，导致后续清理全部跳过、锁一直卡死到 TTL 过期。`#9084` 把“真正删过才标停止 + 关服排干 `owner_done` 清理 + 重试屏障”三道缝全补上了。',
  keyFindings: [
    '**中途被取消绝不能提前把 `lease.stopped` 标成 `True`**：`_stop_producer_lease()` 引入 `release_completed` 标志——只有 `_delete_if_token(active_key, lease.token)` 真正执行完（或遇到已处理的 `RedisError`/`TimeoutError`）才允许置 `lease.stopped = True`；如果在 `await` 删键中途吃到 `CancelledError`，`stopped` 保持 `False`，保证随后的 `owner_done`、`finish_producer_lease` 或 `close()` 仍会补删 Redis 活跃键。',
    '**按 token 条件删锁，旧拥有者只碰自己的租约**：所有释放操作都走 `_delete_if_token(key, lease.token)`，确保重试清理或延迟退出的旧拥有者绝不会误删新拥有者抢到的同名 `run_id` 租约，且在释放重试期间施加屏障防止并发写入交错。',
    '**关闭连接前必须排干所有 `owner_done` 后台清理任务**：`owner_done` 回调创建的清理 task 统一登记进 `self._owner_cleanup_tasks`；`close()` 在调用 `aclose()` 关掉 Redis 客户端之前，循环 `await asyncio.gather(*pending_cleanups)` 把在途清理全部排干，彻底避免“客户端先关了、清理任务报错漏删锁”。',
  ],
  storyGuide: {
    scenario:
      '在分布式部署的 **Deer-Flow** 里，一个 Agent 正在往 **Redis Stream** 持续推送流式输出，它在 Redis 里挂了一把带唯一 `token` 的“活跃生产者租约”，告诉所有订阅端和接管节点：“这轮流归我写，我还没结束。”',
    problem:
      '异步取消（`asyncio.CancelledError`）随时可能精准砸在清理代码的半路上：如果生产者正在 `await` 删 Redis 活跃键的那一瞬间被取消，旧 `finally` 块还是把本地状态标成了 `stopped = True`——结果后续兜底清理以为“已经关好了”直接跳过，把 Redis 活跃锁活活挂成僵尸直到 TTL 过期；或者 `close()` 提前关掉 Redis 连接，把后台 `owner_done` 清理任务直接掐死。',
    options: [
      {
        name: '方案 A：不主动删锁，全等 Redis TTL 自然过期',
        how: '生产者结束或取消时不管 Redis 活跃键，等 TTL 倒计时结束。',
        pros: '零清理代码。',
        cons: '在 TTL 过期前，订阅端一直误以为流还在跑，接管和恢复平白卡顿几十秒。',
      },
      {
        name: '方案 B：在 `finally` 里无条件标 `stopped = True` 并后台 fire-and-forget 删锁',
        how: '不管删锁有没有完成先把本地状态置停止，清理任务丢到后台不管。',
        pros: '正常路径简单。',
        cons: '中途取消会毒化 `stopped` 导致漏删；关服时 Redis 连接先关闭，后台清理直接失败。',
      },
      {
        name: '方案 C：完成标志门控 + token 条件删锁 + `close()` 排干清理任务',
        how: '只有删锁真正执行完才标 `stopped = True`；删锁必验 `lease.token`；所有 `owner_done` 清理 task 纳入集合，关连接前排干。',
        pros: '中途取消可被后续路径补救、旧拥有者绝不误删新锁、关服零竞态漏删。',
        cons: '需要把流的排空、租约释放和客户端关闭做成严格有序的三阶段生命周期。',
        chosen: true,
      },
    ],
    whyThis:
      '在 Python `asyncio` 里，**`CancelledError` 可以在任何 `await` 点打断清理逻辑**。把“分布式租约真正释放”与“本地标记已停”和“Redis 连接关闭”严格排好先后顺序，才能保证异常取消下不留僵尸锁。',
    solutionSteps: [
      '**用 `release_completed` 守住 `lease.stopped`**：`_stop_producer_lease()` 在 `await _delete_if_token` 真正完成（或命中已处理 Redis/超时错）后才置 `stopped = True`；中途被取消则保持 `False` 留给后续路径补删。',
      '**按 `lease.token` 条件删锁 + 重试屏障**：旧拥有者重试清理时只删匹配自己 token 的活跃键，绝不误伤新拥有者。',
      '**追踪 `owner_done` 清理任务**：拥有者任务退出时派生的清理 task 全部登记进 `_owner_cleanup_tasks` 并自动移除。',
      '**`close()` 先排干清理再 `aclose()`**：先等所有在途 `_owner_cleanup_tasks` 跑完，最后才关 Redis 客户端连接。',
    ],
  },
  sourceFiles: [
    {
      path: 'backend/packages/harness/deerflow/runtime/stream_bridge/redis.py',
      symbol: 'RedisStreamBridge._stop_producer_lease / owner_done / finish_producer_lease / _delete_if_token / close',
      role: 'Redis 流式生产者租约管理：防中途取消毒化 `stopped`、按 token 删活跃键、释放重试屏障与关闭前排干清理任务',
    },
    {
      path: 'backend/tests/test_stream_bridge.py',
      symbol: 'test_redis_cancelled_finish_producer_lease_still_releases_active_key / test_redis_close_drains_owner_cleanup_before_closing_client',
      role: '基于 `_FakeRedis` 的四路径回归单测：覆盖中途取消、拥有者退出清理、重试与关闭排干',
    },
  ],
  diagramTitle: 'bytedance/deer-flow · Redis 流式生产者租约释放与关服排干状态机（#9084）',
  diagramCaption:
    '只有 _delete_if_token 真正执行完才置 stopped=True；中途取消可由 owner_done / finish / close 补删，close() 排干所有清理后再关 Redis 客户端。',
  diagramSvg: `<svg viewBox="0 0 820 306" width="820" height="306" role="img" aria-label="DeerFlow Redis 流式生产者租约清理架构">
  <defs>
    <marker id="dfr-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="dfr-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="278" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">bytedance/deer-flow · Cancel-Safe Redis Producer Lease Release &amp; Drain</text>

  <rect x="34" y="58" width="228" height="114" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="148" y="80" text-anchor="middle" fill="var(--warn-text)" font-size="12.5" font-weight="800">1. 中途取消不毒化状态</text>
  <text x="148" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">await _delete_if_token 被取消</text>
  <text x="148" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">release_completed 仍为 False</text>
  <text x="148" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">lease.stopped 保持 False</text>
  <text x="148" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">后续路径仍会补删 Redis 活跃键</text>

  <line x1="262" y1="115" x2="296" y2="115" stroke="var(--accent)" stroke-width="2" marker-end="url(#dfr-accent)" />

  <rect x="302" y="58" width="224" height="114" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="414" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">2. Token 校验与重试屏障</text>
  <text x="414" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅删匹配 lease.token 的键</text>
  <text x="414" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">旧拥有者绝不误删新租约</text>
  <text x="414" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">owner_done 登记清理 task</text>
  <text x="414" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">释放重试期间屏障防交错</text>

  <line x1="526" y1="115" x2="560" y2="115" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#dfr-ok)" />

  <rect x="566" y="58" width="220" height="114" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="676" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. close() 排干再关连接</text>
  <text x="676" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">while _owner_cleanup_tasks:</text>
  <text x="676" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">await gather(*pending)</text>
  <text x="676" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">全部清理落定后才 aclose()</text>
  <text x="676" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">区分流排空与分布式锁释放</text>

  <rect x="34" y="192" width="752" height="80" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="216" fill="var(--text)" font-size="12.5" font-weight="700">核心边界：流排空 ≠ 分布式租约释放（#9084）</text>
  <text x="52" y="238" fill="var(--text-secondary)" font-size="11.5">• 即使 Redis 临时出错（RedisError/TimeoutError）导致主动删锁失败，键仍靠短 TTL 兜底过期，订阅端保持保守策略</text>
  <text x="52" y="258" fill="var(--text-secondary)" font-size="11.5">• 基于 PR #9084（27cbb45 / e231982）源码与 _FakeRedis 单测静态核验，未连真实 Redis 集群实跑</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么在 `finally` 里直接设 `stopped = True` 会把锁卡死到 TTL 过期？',
      body: [
        '在 Python 异步编程里，`try ... finally` 有个非常隐蔽的坑：如果 `try` 里的 `await _delete_if_token()` 还没发出去就收到了 `asyncio.CancelledError`，代码还是会照常冲进 `finally`。',
        '`#9084`（`27cbb45` / `e231982`）用四条路径把 `RedisStreamBridge` 的租约释放彻底焊牢：',
      ],
      bullets: [
        '**停止中途取消**：在 `_stop_producer_lease()` 中先设 `release_completed = False`，只有 `_delete_if_token` 正常结束或命中已处理的 `RedisError`/`TimeoutError` 才置 `True`；`finally` 仅在 `release_completed` 为真时才置 `lease.stopped = True`。因此中途被取消后，下一次 `finish_producer_lease`、`owner_done` 或 `close()` 仍会补删 Redis 活跃键。',
        '**拥有者完成与 `owner_done` 清理**：拥有者任务退出时派生的清理 task 全部存入 `self._owner_cleanup_tasks`，且只在 token 匹配时删除自身租约。',
        '**释放重试屏障与关闭排干**：重试释放期间给生产者加屏障防止竞态；`close()` 在关闭自有 Redis 客户端（`aclose()`）前，循环 `while self._owner_cleanup_tasks:` 把所有在途清理排干，彻底区分“流本身排空”与“分布式租约真正释放”。',
      ],
    },
  ],
  invariants: [
    '`_stop_producer_lease()` 仅在 `_delete_if_token()` 真正完成或命中已处理网络/超时异常时才可将 `lease.stopped` 置为 `True`，绝不在 `CancelledError` 路径上提前毒化状态。',
    '所有分布式活跃键删除必须经 `_delete_if_token(key, lease.token)` 校验拥有者 token，旧拥有者不得删除新拥有者的租约。',
    '`RedisStreamBridge.close()` 在调用自有 Redis 客户端 `aclose()` 之前必须排干全部 `_owner_cleanup_tasks`。',
  ],
  crossRepoCompare: [
    {
      repo: 'National-Compute/allen',
      approach: 'Rust `OwnerFence` 单调屏障 + 每次 `commit_step` 校验防旧副本写入',
      tradeoff: 'Allen 侧重持久化步骤提交层的防脑裂；Deer-Flow `#9084` 解决的是 Python `asyncio` 取消语义下 Redis 流式活跃租约的释放不泄漏与关服排干。',
    },
    {
      repo: 'agentscope-ai/AgentTeams',
      approach: 'Kubernetes Finalizer + 容器 `Terminated` 停机证明防双活',
      tradeoff: 'AgentTeams 在集群编排层用 Finalizer 挡住新实例启动；Deer-Flow 在流式传输层用带 token 的短 TTL 租约与排干机制守住流式生产者切换。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'PR #9084 (27cbb45 / e231982)',
      url: 'https://github.com/bytedance/deer-flow/pull/9084',
      change:
        '【T-31 首次建立】拆解 `RedisStreamBridge` 在中途取消、拥有者退出、释放重试与关闭连接四条路径上的分布式租约清理与排干机制。',
    },
  ],
  engineeringChecklist: [
    '在 Python `asyncio` 清理逻辑的 `finally` 里，不要无条件标记“已清理”：先用 `completed` 标志区分正常完成与 `CancelledError` 中途打断。',
    '分布式租约释放必须按唯一 `token` 条件删除，防止旧拥有者延迟清理误删新拥有者的锁。',
    '所有 `add_done_callback` 派生的后台清理 task 必须登记进集合，并在 `close()` 关闭底层网络连接前彻底排干。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['openai-harness-engineering', 'anthropic-harness-long-running-apps'],
};

export default teardown;
