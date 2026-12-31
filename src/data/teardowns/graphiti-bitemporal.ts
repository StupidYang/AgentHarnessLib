import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'graphiti-bitemporal',
  repo: 'getzep/graphiti',
  repoUrl: 'https://github.com/getzep/graphiti',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '736cc2a1bf96a375242c94d2642b5ecb1b1fe1e2',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Graphiti 收到一封迟到的邮件，历史应该改在哪一天？',
  subtitle: '同一事实，按业务发生时间和系统获知时间分别追溯',
  domain: '记忆系统',
  mechanisms: ['记忆更新'],
  scenarios: ['记忆过期或串用'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '周五收到一封周三的邮件，邮件说调岗从周二开始。问“周四在哪个部门”和“周四系统知道什么”会得到不同答案。',
  keyFindings: ['事实何时不再成立与系统何时撤销记录是两个时间。', '记录一项未来承诺时，参考时刻可能早于承诺里的交付日期。'],
  sourceFiles: [
    {
      path: 'graphiti_core/edges.py',
      symbol: 'invalid_at',
      role: '事实起止与记录失效时间的字段定义',
      id: 'ref-1',
      lines: [266, 283],
    },
    {
      path: 'graphiti_core/utils/maintenance/temporal_edge_utils.py',
      symbol: 'normalize_future_temporal_bounds',
      role: '未来计划和截止日期的归一条件',
      id: 'ref-2',
      lines: [39, 71],
    },
  ],
  diagramTitle: '同一件事，两个时间问题',
  diagramCaption: '假设系统直到周五才收到邮件。业务回溯可以追到周二，而周四的系统记录还没有这份证据。',
  diagramSvg: `<svg viewBox="0 0 820 226" width="820" height="226" role="img" aria-label="同一件事，两个时间问题">
  <rect x="1" y="1" width="818" height="224" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
  <path d="M240 53L240 197" stroke="var(--border-strong)" stroke-width="2" fill="none" />
  <text x="240" y="35" fill="var(--text-secondary)" font-size="15" text-anchor="middle" font-weight="600">周二</text>
  <path d="M465 53L465 197" stroke="var(--border-strong)" stroke-width="2" fill="none" />
  <text x="465" y="35" fill="var(--text-secondary)" font-size="15" text-anchor="middle" font-weight="600">周四</text>
  <path d="M690 53L690 197" stroke="var(--border-strong)" stroke-width="2" fill="none" />
  <text x="690" y="35" fill="var(--text-secondary)" font-size="15" text-anchor="middle" font-weight="600">周五</text>
  <text x="100" y="96" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">业务生效</text>
  <text x="100" y="166" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">系统获知</text>
  <path d="M240 90L782 90" stroke="var(--accent)" stroke-width="2" fill="none" />
  <path d="M690 160L782 160" stroke="var(--accent)" stroke-width="2" fill="none" />
  <rect x="175" y="71" width="130" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2" /><text x="240" y="96" fill="var(--accent)" font-size="15" text-anchor="middle" font-weight="600">调岗生效</text>
  <rect x="626" y="141" width="128" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2" /><text x="690" y="166" fill="var(--accent)" font-size="15" text-anchor="middle" font-weight="600">收到邮件</text>
  <rect x="395" y="141" width="140" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="465" y="166" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">尚未收到</text>
</svg>`,
  sections: [
    {
      heading: '把业务时间和记录时间分开',
      body: [
        '假设根据邮件补录调岗。周二可以是新事实的 `valid_at`，周五才是系统记录这次变化的时点。旧事实的 `invalid_at` 表示它何时不再成立，`expired_at` 表示系统何时将旧记录标为失效。',
        '只保留一个更新时间，就无法区分迟到的证据和刚发生的变化。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '承诺下月交付，今天能记录什么？',
      body: [
        '对符合未来计划表达的文本，归一函数在起点缺失或晚于参考时刻时，使用陈述时刻。今天成立的是承诺，不能由此推断交付已经发生。',
        '若未来日期仅为截止期，且没有命中持续状态结束的表达，代码还会清除未来的失效时间。',
      ],
      evidence: ['ref-2'],
    },
  ],
  invariants: ['不能把业务终止时间和记录被撤销的时间混为一谈。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '736cc2a',
      url: 'https://github.com/getzep/graphiti/commit/736cc2a1bf96a375242c94d2642b5ecb1b1fe1e2',
      change: '首次建立 Graphiti 双时间轴知识图谱源码拆解：覆盖双向乱序失效、将来时/截止日期正则归一化与四作用域混合检索。',
    },
    {
      date: '2026.12.09',
      ref: '1.0.0rc1 (#2305)',
      url: 'https://github.com/getzep/graphiti/pull/2305',
      change: '【T-12-E1 演进】Graphiti 1.0 RC 取消默认空组，强制写入/按 UUID 读写传合法 `group_id`、列表与搜索传非空 `group_ids`（非法/跨组抛 `GroupIdValidationError`）；CRUD 从模型类迁移到 `graphiti.nodes.*` / `graphiti.edges.*` 命名空间，过滤条件按图库下推（FalkorDB 多组经 `handle_multiple_group_ids` 按图并发合并）。注：此为合入 `main` 的 RC 版本，非 1.0 GA。',
    },
    {
      date: '2026.12.24',
      ref: '审校 736cc2a1',
      url: 'https://github.com/getzep/graphiti/commit/736cc2a1bf96a375242c94d2642b5ecb1b1fe1e2',
      change: '事实何时不再成立与系统何时撤销记录是两个时间。',
    },
  ],
  engineeringChecklist: ['分别用生效日和入库日重建两次历史查询。', '把软截止期换成明确的状态结束日期，对比 invalid_at。'],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
  verification: {
    input: '周二调岗，周五才录入；再对照一条计划下月交付的承诺。',
    assertion: '前者的生效和录入日期不同。命中未来计划规则时，承诺的成立时间可取陈述时刻。',
    result: '已在固定版本 736cc2a1 核对 invalid_at、normalize_future_temporal_bounds。',
    limit: '本次未运行上游测试。例子用于理解字段，不能证明任意语言的时间表达都能被正确识别。',
  },
};

export default teardown;
