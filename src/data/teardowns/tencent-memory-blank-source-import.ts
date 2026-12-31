import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'tencent-memory-blank-source-import',
  repo: 'TencentCloud/TencentDB-Agent-Memory',
  repoUrl: 'https://github.com/TencentCloud/TencentDB-Agent-Memory',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: '0854b0694f43bbcfc20496f7730b50a9f42c702a',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '同一批 Wiki 刷新中，一页变空会覆盖旧正文吗？',
  subtitle: '按页确认抓取结果，再统计真正写入的文档',
  domain: '记忆系统',
  mechanisms: ['参数校验', '结果校验'],
  scenarios: ['记忆过期或串用', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '把昨天有正文的 A、今天抓取失败的 B、刚发布的 C 放进一次刷新。一条 HTTP 200 回执，可以同时包含两种失败和一次实际写入。',
  keyFindings: ['空白正文先进入失败列表，不进 raw 文件写入批次。', '批量抓取抛错才退化成逐页抓取，异常与空正文分别按外部 ID 记账。'],
  sourceFiles: [
    {
      id: 'process',
      path: 'MemoryKnowledge/src/wiki-source/import-runner.ts',
      symbol: 'runImport',
      lines: [106, 166],
      role: '读取来源、准备按外部 ID 复用的历史文件名',
    },
    {
      id: 'batch',
      path: 'MemoryKnowledge/src/wiki-source/import-runner.ts',
      symbol: 'rawWriteMany',
      lines: [169, 244],
      role: '按批抓取、丢弃空正文并累计实际写入',
    },
    {
      id: 'fallback',
      path: 'MemoryKnowledge/src/wiki-source/import-runner.ts',
      symbol: 'fetchOneByOne',
      lines: [247, 263],
      role: '逐页捕获异常并继续下一页',
    },
    {
      id: 'partial',
      path: 'MemoryKnowledge/src/wiki-source/import-blank.test.ts',
      symbol: 'rejects empty and whitespace-only Markdown',
      lines: [67, 104],
      role: 'HTTP、业务结果和逐页文件内容的断言',
    },
    {
      id: 'regression',
      path: 'MemoryKnowledge/src/wiki-source/import-blank.test.ts',
      symbol: 'preserves a previously imported file',
      lines: [106, 129],
      role: '降级抓取与两轮刷新旧文盲点对照',
    },
  ],
  sections: [
    {
      heading: '一份回执里可以同时有成功和失败',
      body: [
        '批量抓取抛错时，本轮先留一条降级 warning，再按外部 ID 逐个抓。B 抛异常只追加 `{id, error}`，随后照常读取 C。A 即使抓取成功，只要 `markdown.trim()` 为空，就追加 `empty markdown` 并跳过。C 的原始 Markdown 送给写入器，`imported` 累加写入器返回数组的长度。这一轮预期 `imported=1`，`failed` 有两项。',
        '上游分开的测试覆盖 HTTP 200、业务码 0、空字符串与全空白被拒、非空正文保留首尾空白，以及批量异常的 warning 和逐页错误。把三者合成一轮是读者可复现的对照。',
      ],
      evidence: ['batch', 'fallback', 'partial'],
    },
    {
      heading: '第二次同步的空正文没有写入资格',
      body: [
        '第一次导入 A 时，有映射能力的存储以外部 ID 记录文件名。第二次 A 只返回空白，过滤发生在复用旧文件名之前，旧路径不会出现在待写文件里。回归用例先保存 `# Previous content`，第二轮回执报空，读取旧文件仍得到这段正文。',
        '这留下可读的上一版，也留下了一次刷新失败。调用者若只看文件存在，就会把昨日版本误当成今日成功。同样，批量接口正常返回短数组时没有进入逐页降级，缺页需要另一种完整性检查。',
      ],
      evidence: ['process', 'batch', 'regression'],
    },
  ],
  verification: {
    input: '已有 A 的正文；模拟批量抛错后 A 返回空白、B 抛错、C 返回非空 Markdown。',
    assertion: '本轮写入数 1，含空正文与抓取错误两项，A 原文仍在，C 新增，B 无新文件。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。测试使用内存 SQLite、临时目录和假 provider，分别断言逐页结果以及两轮后的原文。',
    limit: '现有用例分别覆盖这些分支，未运行组合输入。真实供应商、后台索引及正常返回短数组的行为也不在核验范围内。',
  },
  invariants: ['空白检查在写入路径和文件名更新之前。', '逐页抓取异常会记账并继续，批量接口必须抛错才触发此降级。'],
  engineeringChecklist: [
    '先保存 A，再把远端 A 改成只有不换行空格与换行，比较两轮的 `failed`、文件清单和旧正文。',
    '把 B 改成抓取异常、保留 C 成功，分别检查 HTTP、`imported` 和落盘文件。',
  ],
};

export default teardown;
