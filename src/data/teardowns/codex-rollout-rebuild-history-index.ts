import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-rollout-rebuild-history-index',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'd2b390ba4339b795dcab74b423f43af15281cdb9',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Codex 会话历史索引坏了，能不能仅从保存的 rollout 恢复？',
  subtitle: '比较完整性检查失败与数据库暂时被占用',
  domain: '会话与持久化',
  mechanisms: ['索引构建', '结果校验', '并发控制'],
  scenarios: ['历史重复或丢失', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '历史列表打不开时，先判断损坏的是索引还是原始记录。备份重建有明确适用范围，锁冲突需要另外处理。',
  keyFindings: [
    '`codex-rs/state/src/sqlite.rs`（`d2b390ba` L145-185）为历史状态库配置 `RecoveryMode::BackupAndRebuild`，并在打开和迁移阶段执行完整性检查与按数据库策略恢复或报错。',
    '`codex-rs/state/src/sqlite/validation_tests.rs`（L48-255）通过 `runtime_opens_recover_or_report_corruption_by_database_policy` 与 `quick_check_failure_is_recovered_before_runtime_init_returns` 对照有效索引与坏索引：在运行时初始化返回前即完成坏索引的备份与重建，并发重复打开连接池共享恢复结果。',
    '边界明确：索引重建依赖磁盘上仍然完好的 rollout 记录，不声称可以修复已被截断或破坏的原始 rollout 日志本身。',
  ],
  sourceFiles: [
    {
      id: 'codex-sqlite-rebuild-policy',
      path: 'codex-rs/state/src/sqlite.rs',
      symbol: 'BackupAndRebuild',
      lines: [145, 185],
      role: '配置 SQLite 状态库的 `RecoveryMode::BackupAndRebuild` 策略与迁移入口，在检测到损坏时备份坏索引并重建。',
    },
    {
      id: 'test-codex-sqlite-validation',
      path: 'codex-rs/state/src/sqlite/validation_tests.rs',
      symbol: 'quick_check_failure_is_recovered_before_runtime_init_returns',
      lines: [48, 250],
      role: '对照按策略恢复/报告损坏、`quick_check` 失败在初始化返回前完成恢复，以及并发打开连接池共享恢复尝试。',
    },
    {
      id: 'locked',
      path: 'codex-rs/state/src/sqlite/validation_tests.rs',
      symbol: 'locked_database_does_not_count_as_corruption',
      lines: [549, 582],
      role: '数据库占用与实际损坏的区别',
    },
  ],
  sections: [
    {
      heading: '看到 SQLite 打开失败，先判断它是哪一种库',
      body: [
        '假设会话列表打不开，但保存的 rollout 文件还在。`BackupAndRebuild` 是为可以重建的数据库指定的恢复策略。若把同样的处理套给唯一保存业务事实的数据库，得到一份空的新库也无法还原原始记录。',
        '测试故意制造完整性检查失败，并在初始化返回后检查备份数量和数据库状态。关键在于这时就要能观察到恢复结果，不能等下一次查询碰巧修好。',
        '可以再加一个对照，暂时让另一个连接持有数据库锁。无法立即取得锁并不代表内容损坏。把锁等待错误也归为损坏，正常并发就可能触发多余备份。',
      ],
      evidence: ['codex-sqlite-rebuild-policy', 'test-codex-sqlite-validation', 'locked'],
    },
  ],
  verification: {
    input: '固定提交 `d2b390ba` 的 `codex-rs/state/src/sqlite.rs` 与 `validation_tests.rs`：有效 rollout 配坏 SQLite 索引，并以有效索引为正控对照。',
    assertion: '`quick_check` 失败在运行时初始化返回前按 `BackupAndRebuild` 完成备份重建；有效索引不受影响；并发打开共享恢复状态。',
    result: '本机未安装 Rust 工具链，未执行 `cargo test`；结论基于固定提交 `d2b390ba` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 `cargo test`，且不声称能修复已损坏的原始 rollout 日志。',
    command: '在 codex/codex-rs 目录安装 Rust 工具链后运行：cargo test -p codex-state validation_tests',
  },
  invariants: [
    '可重建 SQLite 索引在 `quick_check` 失败时必须先备份坏文件再重建，且在初始化返回前完成。',
    '索引重建仅依赖完好的原始 rollout 日志，不等同于线程状态恢复，也不修复损坏的原始日志。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'd2b390b',
      url: 'https://github.com/openai/codex/commit/d2b390ba4339b795dcab74b423f43af15281cdb9',
      change: '【T-223 首次建立】拆解 Codex SQLite 会话历史索引 `BackupAndRebuild` 自愈与原始日志边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 d2b390ba',
      url: 'https://github.com/openai/codex/commit/d2b390ba4339b795dcab74b423f43af15281cdb9',
      change: '将历史索引的恢复策略与普通锁冲突分开，提供反向检查。',
    },
  ],
  engineeringChecklist: [
    '明确区分“原始事实日志（Source of Truth）”和“可重建派生索引（SQLite）”，只对后者启用 `BackupAndRebuild`。',
    '在连接池并发打开时去重恢复任务，防止多个初始化线程同时重建把索引写乱。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'full-nano-codex'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
