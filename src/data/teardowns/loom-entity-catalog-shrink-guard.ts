import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-entity-catalog-shrink-guard',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '4632b849678c71c21f2fcbb3950b8637038d69e6',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '知识源少了一批记录，Loom 何时才能退休旧数据？',
  subtitle: '目录缩减需要确认，源工作者还要把显式退休做完',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '某次扫描里西区从两台机器变为零台，东区只少一台。另一种同步里工作者直接报告某页已经消失。两种消息都会影响状态，但各有提交条件。',
  keyFindings: ['目录按分区对比已接受的数量基线，异常缩减不会阻止其他分区应用。', '显式退休遇到不可读保留策略时，游标不能越过无法结算的文档。'],
  sourceFiles: [
    {
      id: 'count',
      path: 'server/knowledge/domain/entity_catalog.py',
      symbol: 'guard',
      lines: [536, 576],
      role: '评估各分区的基线和待确认计数',
    },
    {
      id: 'preview',
      path: 'server/knowledge/domain/entity_catalog.py',
      symbol: 'confirm_plan',
      lines: [704, 733],
      role: '把预览绑定到实际计数和分区',
    },
    {
      id: 'apply',
      path: 'server/knowledge/app/entity_catalog.py',
      symbol: 'apply_run',
      lines: [101, 153],
      role: '锁内判断，写被接受的分区，再更新目录状态',
    },
    {
      id: 'catalog-regression',
      path: 'tests/integration/test_entity_catalog_guard.py',
      symbol: 'test_a_partition_that_lost_its_rows_is_held_until_an_admin_confirms_it',
      lines: [112, 216],
      role: '东西分区、只预览、确认后的下一轮，以及历史可见性',
    },
    {
      id: 'commit',
      path: 'server/knowledge/app/source_worker_turns.py',
      symbol: '_retire_observed',
      lines: [1478, 1523],
      role: '在提交 checkpoint 前结算据称已消失的对象',
      commitSha: '01b516fd5e9fb5de0f5f999dcfab10cfb6b4fa7d',
    },
    {
      id: 'retire',
      path: 'server/knowledge/app/source_worker_turns.py',
      symbol: '_retire_uris',
      lines: [2002, 2042],
      role: '检查当前 turn 和保留边界，未结算则抛错',
      commitSha: '01b516fd5e9fb5de0f5f999dcfab10cfb6b4fa7d',
    },
    {
      id: 'holds',
      path: 'server/knowledge/app/source_retirements.py',
      symbol: 'retire_listed',
      lines: [870, 950],
      role: '区分明确保留并延期与读不到保留结果',
      commitSha: '01b516fd5e9fb5de0f5f999dcfab10cfb6b4fa7d',
    },
    {
      id: 'commit-regression',
      path: 'tests/unit/test_source_worker_ops.py',
      symbol: 'test_a_reported_retirement_the_holds_keep_back_refuses_the_commit',
      lines: [2813, 2871],
      role: '固定 before 游标，复跑退休并观察延期和游标推进',
      commitSha: '01b516fd5e9fb5de0f5f999dcfab10cfb6b4fa7d',
    },
    {
      id: 'peer',
      path: 'tests/unit/test_claim_qualify_turn.py',
      symbol: 'test_a_probe_the_holds_keep_back_stays_named_and_skips_only_its_source',
      lines: [513, 564],
      role: '探针清理受阻不拖住健康来源',
      commitSha: '01b516fd5e9fb5de0f5f999dcfab10cfb6b4fa7d',
    },
  ],
  sections: [
    {
      heading: '同一张快照，先按分区判断能否应用',
      body: [
        '一次完整快照合并本轮与上次出现过的分区名，没出现的分区按 0 计。保有比例达到阈值或尚无基线时接收，比例过低时保留原分区数据，只存提议计数。夹具里东区从 2 到 1，照常退休一个实体。西区从 2 到 0，两条旧记录仍 `live`，目录状态记录一个待确认分区。',
        '管理员预览能看到旧值 2、提议 0 和预计退休 2，读预览不会写入确认。提交预览摘要后确认和刷新请求被记录，下一次目录运行才把旧实体标为退休。历史窗内仍可描述和解析该实体。若启用相近计数的多轮自动确认，也可以由多次一致的快照触发接受。',
      ],
      evidence: ['count', 'preview', 'apply', 'catalog-regression'],
    },
    {
      heading: '游标跨过显式删除前，先处理具体副本',
      body: [
        '独立的源 worker 协议中，工作者在第二次提交报告 page-1 和 page-2 消失，并试图把 checkpoint 由 `before` 移到 `after`。提交实际执行退休。如果保护列表读不到，或者在读取之后出现一个新 hold 导致删除失败，直接拒绝 `HOLDS_UNREADABLE`，checkpoint 和 turn 序号停在旧值。这一轮没有可供后台接手的显式退休队列项。',
        '这个失败分支适用于明确报告消失的副本。另有枚举列表的缺失阈值，超限时只暂缓按缺失推断的 absent 项，仍可处理明确报告的其他项。',
        '重新提交时能读取 page-1 的 hold，系统给它记录延期，page-2 正常退休，checkpoint 才写成 `after`。明确延期的副本有将来撤销 hold 后的处理入口；同一回归检查既有延期不会重复记。代码分支允许先前已处理的退休动作存续，不能把 checkpoint 原地理解成所有副作用一起回滚。',
      ],
      evidence: ['commit', 'retire', 'holds', 'commit-regression'],
    },
    {
      heading: '只暂停有待办的来源',
      body: [
        '探针清理用另一个夹具验证源级调度。受 hold 查询影响的探针仍留下可清理记录，自动领取跳过该来源，`guide` 仍可领取；专门领取受阻来源会得到 `blocked/holds_unreadable`。保留查询恢复后再清探针并重新领取。',
      ],
      evidence: ['peer'],
    },
  ],
  verification: {
    input: '实体快照分别让西区从 2 变 0、东区从 2 变 1；source worker 模拟既有 checkpoint、保留规则不可读、后来可读并明确延期。',
    assertion: '目录仅保留异常分区旧记录；worker 旧游标只在不可结算时保留，可读 hold 产生延期并允许推进。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。分别核对目录集成夹具、源工作者的提交和探针跳过断言。',
    limit: '两个入口各自验证。未运行真实源、法定保留服务、图数据和多个来源并行。',
  },
  invariants: ['目录 guard 只授权被接受的分区更新。', '显式退休未结算时不写新游标，可确认的延期属于结算结果。'],
  engineeringChecklist: [
    '在同一快照中制造正常缩减和清空分区，分别核对 live、held、retired 及确认前后的时间点。',
    '对同一个 checkpoint，先模拟保留查询失败，再返回明确 hold，观察失败码、删除批次和延期记录。',
  ],
};

export default teardown;
