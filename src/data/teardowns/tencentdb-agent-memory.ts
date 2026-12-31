import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'tencentdb-agent-memory',
  repo: 'TencentCloud/TencentDB-Agent-Memory',
  repoUrl: 'https://github.com/TencentCloud/TencentDB-Agent-Memory',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: 'b388ad7da4080b0edf1ea26276b0b3727b0ead49',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'TencentDB Agent Memory 切换部署模式后，数据究竟写到哪里？',
  subtitle: '分别解析数据库、个人资料和其他文件的存储位置',
  domain: '会话与持久化',
  mechanisms: ['参数校验'],
  scenarios: ['环境启动或退出', '历史重复或丢失'],
  difficulty: '入门',
  readMinutes: 2,
  oneLiner: '同一份应用配置在开发机上正常运行，迁移到服务环境后却找不到原来写下的文件。排查时需要把数据库和文件位置分开检查。',
  keyFindings: ['数据库和文件存储分别选型，指定 COS 但缺失连接时会报错。', '个人资料放在行存储时，其余文件仍可使用不同的后端。'],
  sourceFiles: [
    {
      path: 'MemoryCore/src/core/backend-selection/local-resolver.ts',
      symbol: 'resolveDb',
      role: '按显式配置或部署默认值分别解析数据库和文件存储',
      id: 'ref-1',
      lines: [54, 86],
    },
    {
      path: 'MemoryCore/src/core/backend-selection/local-resolver.ts',
      symbol: 'resolveCosOthers',
      role: '行存储模式下其余文件的位置以及缺失配置的错误',
      id: 'ref-2',
      lines: [87, 110],
    },
  ],
  sections: [
    {
      heading: '只设置数据库，文件也会跟着变吗？',
      body: [
        '解析器先取数据库，再取文件存储，最后校验组合。未显式指定时，独立部署默认 SQLite 与本地文件，服务模式默认 tcvdb 与 COS。',
        '`storeMode` 和 `fileStore` 是两处独立配置，改变数据库选项不会自动改动文件位置。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '个人资料存进数据库后，其他附件放哪里？',
      body: [
        '在 rowfs 模式下，profile 使用行存储，其余文件继续由 `fileStoreOthers` 或部署默认值选择位置。因此不能只看 profile 已写入，就推断所有附件也在同一个库里。',
        '需要 COS 而配置源没有返回连接时，解析器抛出错误。启动失败可以暴露配置缺口，避免不同实例悄悄写入各自的本地盘。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['文件位置与数据库连接是两个独立配置项。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'b388ad7',
      url: 'https://github.com/TencentCloud/TencentDB-Agent-Memory/commit/b388ad7da4080b0edf1ea26276b0b3727b0ead49',
      change: '首次建立腾讯云 TencentDB-Agent-Memory 源码拆解：覆盖宿主机无关 TdaiCore、双轴存储 Fail-Fast 解析与 9 锚点预热注入管线。',
    },
    {
      date: '2026.12.24',
      ref: '审校 b388ad7d',
      url: 'https://github.com/TencentCloud/TencentDB-Agent-Memory/commit/b388ad7da4080b0edf1ea26276b0b3727b0ead49',
      change: '数据库和文件存储分别选型，指定 COS 但缺失连接时会报错。',
    },
  ],
  engineeringChecklist: ['分别打印解析后的数据库种类、profile 位置和其他文件后端，避免输出凭据。', '缺少 COS 配置时检查明确错误，并对照显式指定本地存储的结果。'],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
  verification: {
    input: '不指定数据库和文件后端，分别按独立部署与服务部署解析；再去掉 COS 配置。',
    assertion: '默认组合分别为 SQLite 与本地文件、tcvdb 与 COS。需要 COS 而连接为空时抛错。',
    result: '已在固定版本 b388ad7d 核对 resolveDb、resolveCosOthers。',
    limit: '本次未运行上游测试。只检查配置解析，未连接云端数据库或对象存储。',
  },
};

export default teardown;
