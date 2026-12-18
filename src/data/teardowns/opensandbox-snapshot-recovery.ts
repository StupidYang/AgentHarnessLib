import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-snapshot-recovery',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '10daf76c68c7655af08bbac5f97d3817604a364d',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'OpenSandbox 快照恢复写数据库失败，为什么不能立刻把快照判失败？',
  subtitle: '拆解快照恢复循环对存储锁错误与运行时失败的边界划分：保留待恢复状态、跳过单行不阻断同批记录。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '服务重启后开始扫描未完成的 `CREATING` 快照。远端容器运行时其实已经提交好了可用镜像，但写回元数据库状态时撞上了锁超时。如果恢复循环把这次异常直接标成 `FAILED`，一张已经造好的快照就会被误判报废。',
  keyFindings: [
    '`recover_unfinished_snapshots()` 用 `(created_at, id)` 游标遍历未完成记录，并把单条恢复包在 `try/except` 中：写库报错只记 warning，既不把行改写为 `FAILED`，也不中断同批其余记录的恢复。',
    '遇到元数据库暂时不可写时，行继续停留在原状态（`CREATING` 或 `DELETING`），等待下一轮恢复重试；锁释放后无需重新触发运行时创建即可直接收敛到 `READY`。',
    '只有当运行时明确回报缺失镜像或创建失败时，`_complete_snapshot()` 才通过状态比对写入（CAS）把记录落到终态；单纯的查询失败（`runtime_status is None`）同样保持待恢复。',
  ],
  sourceFiles: [
    {
      id: 'recover-loop',
      path: 'server/opensandbox_server/services/snapshot_service.py',
      symbol: 'recover_unfinished_snapshots',
      lines: [764, 797],
      role: '游标分页扫描未完成快照，捕获单条恢复异常并仅记录告警，保留记录可重试且不中断同批后续行。',
    },
    {
      id: 'recover-one',
      path: 'server/opensandbox_server/services/snapshot_service.py',
      symbol: '_recover_unfinished_snapshot',
      lines: [798, 833],
      role: '按 `CREATING` / `DELETING` 分发恢复动作：运行时查询返回 `None` 时直接跳过，删除路径先删运行时产物再删元数据。',
    },
    {
      id: 'complete-cas',
      path: 'server/opensandbox_server/services/snapshot_service.py',
      symbol: 'update_if_state',
      lines: [744, 762],
      role: '调用 `update_if_state` 以预期旧状态做条件更新，避免覆盖已被其他路径转换的快照记录。',
    },
    {
      id: 'test-locked',
      path: 'server/tests/test_snapshot_service.py',
      symbol: 'test_recovery_keeps_snapshot_retryable_when_write_is_locked',
      lines: [950, 1001],
      role: '用 SQLite `BEGIN IMMEDIATE` 锁阻塞写库，对照单次阻塞与全程阻塞后再次恢复，验证记录最终收敛为 `READY` 且无多余运行时调用。',
    },
    {
      id: 'test-delete-err',
      path: 'server/tests/test_snapshot_service.py',
      symbol: 'test_recovery_does_not_repeat_runtime_delete_on_metadata_error',
      lines: [1003, 1018],
      role: '在 `DELETING` 恢复时注入 `repo.delete` 锁异常，验证本轮只删一次运行时产物、行保持 `DELETING`，下一轮恢复清除元数据。',
    },
  ],
  diagramTitle: '快照恢复遇到异常时：区分“存储写失败”与“运行时真失败”',
  diagramCaption: '单条记录的写库失败不会改写其状态为 FAILED，也不会让同批排在后面的快照一起跳过。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="快照恢复遇到异常时区分存储写失败与运行时真失败">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="210" height="168" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="121" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">扫描未完成快照</text>
  <text x="121" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">keyset 游标分页</text>
  <text x="121" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">(created_at, id)</text>
  <text x="121" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">逐条进入</text>
  <text x="121" y="156" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">_recover_unfinished_snapshot</text>

  <path d="M230 56h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M230 116h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M230 166h24m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="258" y="18" width="546" height="50" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="272" y="39" font-size="12" font-weight="700" fill="var(--accent)">运行时已 READY，但写元数据库抛错（如 SQLite 锁忙）</text>
  <text x="272" y="58" font-size="11.5" fill="var(--text-secondary)">外层 except 仅记 warning → 行保持 CREATING → 继续扫下一条 → 下轮恢复直接写 READY</text>

  <rect x="258" y="78" width="546" height="50" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="272" y="99" font-size="12" font-weight="700" fill="var(--accent)">运行时已删除产物，但删元数据行抛错</text>
  <text x="272" y="118" font-size="11.5" fill="var(--text-secondary)">外层 except 仅记 warning → 本轮不重复清理、行保持 DELETING → 下轮重扫完成删除</text>

  <rect x="258" y="138" width="546" height="48" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="272" y="159" font-size="12" font-weight="700" fill="var(--accent)">运行时明确回报镜像缺失或构建失败</text>
  <text x="272" y="177" font-size="11.5" fill="var(--text-secondary)">_complete_snapshot 经 update_if_state CAS 写入 FAILED（明确终态）</text>

  <rect x="16" y="200" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="223" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">写库异常不代表产物损坏；但 DELETING 在下轮重扫仍会再次调用运行时删除，运行时删除须保持幂等。</text>
</svg>`,
  sections: [
    {
      heading: '为什么恢复期最容易把“写库失败”误判成“快照失败”',
      body: [
        'OpenSandbox 服务端在启动或定时巡检时会调用 `recover_unfinished_snapshots()`，把数据库里还停在 `CREATING`、`DELETING` 或发布中状态的快照与底层容器运行时（Docker / Kubernetes）对账。这里存在两层完全独立的状态：一层是底层已经生成或删除的镜像产物，另一层是本地/远端数据库里的元数据行。',
        '如果在恢复循环里把单条记录抛出的任何异常都当成“这个快照失败了”，顺手往数据库写一个 `FAILED`（或者直接让整个恢复循环中止），就会制造两类事故：要么把已经成功提交好的镜像标成报废，要么因为第一条记录撞上瞬时写锁，把同批次排在后面的其他待恢复快照全部卡住。',
      ],
      evidence: ['recover-loop', 'complete-cas'],
    },
    {
      heading: '阻断一次写库：看 CREATING 与 DELETING 两条路径如何保留可重试性',
      body: [
        '固定提交 `10daf76c` 的做法非常克制：`recover_unfinished_snapshots()` 用 `(created_at, id)` 游标分批读取（避免记录在恢复中途离开过滤集导致 offset 分页漏行），对每条记录的 `_recover_unfinished_snapshot(record)` 单独包一层 `try/except Exception`。一旦捕获异常，只写一条 warning 日志，绝不改写该行的状态，循环继续处理下一条。',
        '上游测试 `test_recovery_keeps_snapshot_retryable_when_write_is_locked` 用真实 SQLite 连接开 `BEGIN IMMEDIATE` 锁并把忙等待超时设为 0，对照“只锁第一次更新”和“整轮锁住”两种情况：第一条 `snap-a` 在 `update_if_state` 抛 `sqlite3.OperationalError` 后停留在 `CREATING`；若锁随后释放，同一轮里的 `snap-b` 照常收敛到 `READY`。等锁解除后再跑一次 `recover_unfinished_snapshots()`，两条记录都收敛为 `READY` 且镜像地址完整保留，期间没有重复调用运行时创建或删除。',
      ],
      evidence: ['recover-loop', 'recover-one', 'test-locked'],
    },
    {
      heading: '删除路径的边界与未验证范围',
      body: [
        '同样的原则也用在 `DELETING` 行上：`_recover_unfinished_snapshot()` 先调 `delete_snapshot()` 清理运行时产物，再调 `repository.delete(record.id)` 删除元数据。上游测试 `test_recovery_does_not_repeat_runtime_delete_on_metadata_error` 让 `repo.delete` 抛 `sqlite3.OperationalError("busy")`：在本轮失败中，异常直接落到外层 `except` 记告警，不会在异常处理里再次触发清理或把行翻成 `FAILED`；元数据行保持 `DELETING`，等到下一轮 `recover_unfinished_snapshots()` 再清理掉。',
        '但要注意一条隐含契约：该测试是在第二轮调用**之前**断言 `runtime.delete_calls` 只有 1 次的。到了第二轮重扫，`DELETING` 分支仍会再次调用 `self._snapshot_runtime.delete_snapshot(...)` 才会执行 `repo.delete`。因此这套恢复策略依赖底层 `delete_snapshot` 具备幂等性（目标已不存在时视为成功而非报错）。此外，上游这组锁测试全部基于本地 SQLite 文件，不能直接等同于线上 PostgreSQL 事务隔离、连接池抖动或多副本并发巡检。',
      ],
      evidence: ['recover-one', 'test-delete-err'],
      callout: {
        type: 'warning',
        title: 'SQLite 单机锁测试不代表多副本 PostgreSQL',
        content:
          '本地 SQLite `BEGIN IMMEDIATE` 验证的是单进程内“写库抛错后行保持待恢复”的控制流，并未覆盖生产 PostgreSQL 死锁、长事务阻塞或多节点同时扫同一张表时的竞争表现。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `10daf76c` 的 `snapshot_service.py` 与 `test_snapshot_service.py`：用 SQLite `BEGIN IMMEDIATE` 写锁和 mock `repo.delete` 异常，分别拦截 `CREATING → READY` 更新与 `DELETING` 删除元数据。',
    assertion:
      '写库抛 `OperationalError` 时，受阻记录保持原状态（`CREATING` / `DELETING`）而不被改写为 `FAILED`，同批未受阻记录继续收敛；锁释放后再次调用 `recover_unfinished_snapshots()`，记录收敛到终态且不触发多余的运行时创建。',
    result:
      '本轮未在本地安装 `opensandbox_server` Python 环境运行 pytest；全部结论基于固定提交 `10daf76c68c7655af08bbac5f97d3817604a364d` 源码与单元测试的静态核对，并通过 `npm run check:sources` 在线校验全部 5 条引用路径、行号与符号文本。',
    limit:
      '上游测试仅使用本地 SQLite 与 `StubSnapshotRuntime`，未覆盖线上 PostgreSQL、真实 Docker/Kubernetes 集群并发恢复以及连续多次写库失败后的告警降噪或退避策略。',
    command:
      '在 OpenSandbox 仓库的 server 目录安装测试依赖后运行：pytest -q tests/test_snapshot_service.py -k "keeps_snapshot_retryable_when_write_is_locked or does_not_repeat_runtime_delete_on_metadata_error"',
  },
  invariants: [
    '恢复循环对每条记录独立捕获异常，单行写库失败不会中断同批其他未完成记录的扫描。',
    '元数据库写失败或运行时查询返回 `None` 时，记录保持原中间态等待下轮重试，不直接落盘为 `FAILED`。',
    '状态收敛写入使用 `update_if_state` 条件更新，防止过期结果覆盖已被并发转换的状态。',
    '未完成列表扫描使用 `(created_at, id)` 游标分页，避免行在中途收敛出过滤条件导致 offset 分页漏扫。',
  ],
  codeExcerpts: [
    {
      title: '恢复循环按行隔离存储异常',
      lang: 'python',
      code: `for record in fetch_unfinished_by_keyset(cursor):
    try:
        recover_one(record)
    except Exception as exc:
        # 写库/网络异常不代表底层产物失败：不写 FAILED，保留原状态待下轮重扫
        logger.warning("Failed to recover %s: %s", record.id, exc)`,
      caption: '本站伪代码，展示 `recover_unfinished_snapshots()` 保留中间态可重试性的核心边界。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: '10daf76',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/10daf76c68c7655af08bbac5f97d3817604a364d',
      change: '在快照恢复循环中按行隔离存储/恢复异常，避免把元数据库写锁错误误判为快照失败或阻断同批恢复。',
    },
  ],
  engineeringChecklist: [
    '给异步任务或沙箱资源写恢复巡检时，把“元数据库写入失败”和“底层资源真失败”分开处理，不要在 catch 块里直接把记录标成 FAILED。',
    '对会在扫描中途移出查询条件的状态表，用 `(created_at, id)` 等稳定游标替代 `OFFSET` 分页，防止漏扫。',
    '采用“先删远端产物、再删本地元数据”顺序时，确保远端删除接口对“资源已不存在”保持幂等，避免下轮重扫卡死。',
  ],
  relatedLessonIds: ['background-tasks', 'memory-and-long-running'],
  relatedArticleIds: ['anthropic-long-running-harnesses', 'anthropic-managed-workflow-runs'],
};

export default teardown;
