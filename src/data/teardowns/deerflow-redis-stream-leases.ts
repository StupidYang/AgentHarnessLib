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
  title: 'Deer-Flow 取消了 Redis 租约释放，旧生产者还能继续写吗？',
  subtitle: '一次取消会留下两种状态。先停本地写入，再决定远端的清理是否需要重试。',
  domain: '会话与持久化',
  mechanisms: ['锁与租约', '取消传播', '幂等与去重'],
  scenarios: ['用户中途打断', '并发写入冲突'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '假设你在关停一个正在推送进度的 Agent。Redis 删键请求刚发出，任务就被取消。此时可以确定旧生产者必须停写，却无法仅凭取消异常知道远端的键还在不在。',
  keyFindings: [
    '`stopped` 管本地写入和复用，`release_completed` 管这条释放路径下次是否还要执行。',
    '删除前和删除后都可能收到取消。两种情况下，旧生产者都不能再发事件。',
    '重试需要带旧令牌。即使同名租约已有新主人，也不能删掉新租约。',
  ],
  sourceFiles: [
    {
      id: 'release',
      path: 'backend/packages/harness/deerflow/runtime/stream_bridge/redis.py',
      symbol: '_stop_producer_lease',
      lines: [547, 599],
      role: '先禁止本地发布和租约复用，再异步停止续租和释放。',
    },
    {
      id: 'deletion',
      path: 'backend/packages/harness/deerflow/runtime/stream_bridge/redis.py',
      symbol: '_delete_if_token',
      lines: [235, 247],
      role: '只在令牌匹配时尝试删除。',
    },
    {
      id: 'close',
      path: 'backend/packages/harness/deerflow/runtime/stream_bridge/redis.py',
      symbol: '_owner_cleanup_tasks',
      lines: [1043, 1074],
      role: '在关闭自有连接前等待拥有者退出时派生的清理任务。',
    },
    {
      id: 'cancel',
      path: 'backend/tests/test_stream_bridge.py',
      symbol: 'test_redis_cancelled_finish_fences_producer_and_retries_release',
      lines: [1818, 1884],
      role: '把取消放在删除前和删除后，随后验证拒绝迟到发布以及两次释放尝试。',
    },
    {
      id: 'successor',
      path: 'backend/tests/test_stream_bridge.py',
      symbol: 'test_redis_old_owner_exit_cannot_release_transferred_lease',
      lines: [1377, 1408],
      role: '租约交给新拥有者后，旧拥有者退出不会清除新租约。',
    },
    {
      id: 'drain',
      path: 'backend/tests/test_stream_bridge.py',
      symbol: 'test_redis_close_drains_owner_cleanup_before_closing_client',
      lines: [1938, 1981],
      role: '模拟清理尚未结束时关闭连接。',
    },
    {
      id: "producer-gap",
      path: "backend/packages/harness/deerflow/runtime/stream_bridge/redis.py",
      symbol: "_RECOVER_EXPIRED_PRODUCER_SCRIPT",
      lines: [
        144,
        172
      ],
      role: "原子补 END，规避重建",
      commitSha: "97fad7dba454d7669c1c01acbe53b8b4be4ed8e1"
    },
    {
      id: 'removed-stream',
      path: 'backend/tests/test_redis_stream_cleanup_gap.py',
      symbol: 'test_sse_rechecks_store_only_run_after_cleanup_before_first_read',
      lines: [443, 509],
      role: '已清理的 Redis 流不会被重放读者复建',
      commitSha: '97fad7dba454d7669c1c01acbe53b8b4be4ed8e1',
    },
    {
      id: "multiple-readers",
      path: "backend/tests/test_redis_stream_cleanup_gap.py",
      symbol: "test_expired_producer_recovery_survives_other_readers",
      lines: [
        597,
        634
      ],
      role: "两种触发方和多个读者",
      commitSha: "97fad7dba454d7669c1c01acbe53b8b4be4ed8e1"
    }
  ],
  diagramTitle: '释放被取消后的两条状态',
  diagramCaption: '普通 finish 路径。数字表示是否已停写，以及是否结束本轮释放处理。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="释放被取消后的两条状态">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">① 开始停止</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">stopped = True</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">release_completed = False</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">先拒绝本地后续发布</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">② 删键时被取消</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">stopped = True</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">release_completed = False</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">远端键可能在，也可能已删</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">③ 再次清理</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">按旧 token 条件删除</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">正常返回后记录完成</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">不同 token 的新租约保留</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">已处理的超时同样会结束本轮释放处理。远端遗留的键可能需要等 TTL 到期。</text>
</svg>`,
  sections: [
    {
      heading: '同一个取消异常，远端有两种可能',
      body: [
        '把删除请求想成一次往返。假设旧令牌是 `t1`。如果在请求到达 Redis 之前取消，活跃键还在，订阅端可能继续等待。如果 Redis 已经删掉它，回包前才取消，键已经不在了。调用者看到的都是 `CancelledError`。',
        '把 `stopped` 留成 `False` 会留下一个危险窗口，旧生产者可能继续向已经交接的流写数据。提交 `e2319827` 在第一个可中断的等待之前就设置 `lease.stopped = True`。测试刻意在两个时点打断释放，随后都尝试补发一条普通事件和一条结束事件，两个入口都必须拒绝。',
      ],
      evidence: ['release', 'cancel'],
    },
    {
      heading: '为什么还需要第二个标志',
      body: [
        '停止本地发布后，还要判断是否需要再和 Redis 交互。普通释放分支只在 `lease.release_completed` 为假时尝试删除。取消打断了这次等待，给该字段赋真值的语句就不会执行。后续的 finish、拥有者退出清理或 close 还有机会再试。',
        '若在两次尝试之间，新生产者已经拿到 `t2`，旧任务依然只能用 `t1` 请求删除。判断依据是键上的令牌，而非仅凭相同的 run ID。',
      ],
      evidence: ['deletion', 'successor'],
      callout: {
        type: 'warning',
        title: '这个标志也不是 Redis 的删除回执',
        content: '删除遇到已处理的 RedisError 或超时，代码会记录告警，然后设置 release_completed。此时旧键可能仍在。订阅端在键失效前仍可能观察到活跃生产者。',
      },
    },
    {
      heading: '关连接前，谁等清理任务结束',
      body: [
        '拥有者结束时，回调创建的清理任务加入 `_owner_cleanup_tasks`。关闭流程等待这组任务排空，再关闭由桥接器持有的 Redis 客户端。关闭连接、禁止本地发布、远端活跃键消失是三个可独立观察的结果。',
      ],
      evidence: ['close', 'drain'],
    },
    {
      heading: "生产者消失后任意读者都能接到同一结束项",
      body: [
        "`97fad7db` 的例子从运行已持久成功、生产者尚未写 END 就退出开始。任一 SSE 或 wait 发现缺口时，恢复 Lua 先确认无有效 producer 且会话仍在追踪，只有仍存在的 stream 且本批没有 END 才追加，最后撤掉追踪标记。这次追加不裁短历史、不续 TTL；已消失的流不重建。",
        "测试先让慢订阅拿最后一个值，再由另外一个订阅或 wait 发起恢复。慢订阅接到 END，随后重放得到值和 END，wait 读到持久成功。旁路对照先清除已完成的 stream。有断点游标时 SSE 报重放缺口，引导读持久状态，底层仍无 stream；没有游标与缺口要求时才发送本连接的结束帧。"
      ],
      evidence: [
        "producer-gap",
        "multiple-readers",
        "removed-stream"
      ]
    }
  ],
  verification: {
    input: "在带旧令牌的删除操作前后分别取消。每种情况再分成原令牌未变、已被新令牌接替两组，另加一次 Redis 异常。 此次还核对运行已持久成功且 producer 退出，SSE 或 wait 先发现。",
    assertion: "取消后本地已停写，释放仍可重试。重试不删除新令牌。已处理的网络错误不能作为键已消失的证据。 另核对保留流里慢读者和重放得到同一 END，已清理的流保持缺席。",
    result: "静态核对固定版本源码和测试断言，未运行上游测试。",
    limit: "夹具覆盖若干后端组合，未实际跑 Redis 用例。",
  },
  invariants: ['可取消的释放动作开始前先禁止旧生产者发布。', '删除被取消后保留重试机会。重试沿用原令牌。', '关闭自有客户端前等待已登记的清理任务。'],
  crossRepoCompare: [
    {
      repo: 'National-Compute/allen',
      approach: '每次提交持久化步骤时校验执行器归属。',
      tradeoff: '保护的是数据库提交。这里的两个状态分别约束本地事件发布和远端清理。',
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
    {
      date: '2026.12.15',
      ref: '27cbb45 → e231982',
      url: 'https://github.com/bytedance/deer-flow/commit/e23198270e3d4707b221af373b26d4a3c7b959c8',
      change: '纠正前一版的描述。早期以 stopped 同时表达停止和释放，后续改动拆开两种状态。同步修正图、测试名和异常边界。',
    },
    {
      date: "2026.12.31",
      ref: "97fad7db",
      url: "https://github.com/bytedance/deer-flow/commit/97fad7dba454d7669c1c01acbe53b8b4be4ed8e1",
      change: "producer 丢失后同一流原子封口，并保留既有读者的重放。"
    }
  ],
  engineeringChecklist: [
    '分别记录“禁止新写入”“释放流程结束”和“远端键消失”，排障时按三条证据核对。', '在远端已执行但响应未返回的位置也插入取消测试。', '旧任务清理要带上取得租约时的令牌。',
    "让一个慢订阅停在最后值，分别用新的 SSE 或 wait 恢复，再核其余读者。另清空 stream，核对 Lua 恢复只清理标记，不产生新流。"
  ],
  relatedLessonIds: ['agent-loop-protocol', 'background-tasks'],
  relatedArticleIds: ['openai-harness-engineering', 'anthropic-harness-long-running-apps'],
};

export default teardown;
