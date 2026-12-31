import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ultracontext-versioning',
  repo: 'ultracontext/ultracontext',
  repoUrl: 'https://github.com/ultracontext/ultracontext',
  language: 'TypeScript',
  subsystem: 'memory',
  commitSha: 'fb93eb8d966f0b4119698b37ea524ff9144c4caf',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'UltraContext 改一条消息，为什么要复制整条对话链？',
  subtitle: '追踪新版本的消息来源、排列顺序与失败补偿',
  domain: '会话与持久化',
  mechanisms: ['版本校验', '补偿清理'],
  scenarios: ['历史重复或丢失', '排查运行异常'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '原对话是 A、B、C，用户只把 B 改成 B′。要让旧版仍能回放，新版又能继续追加，存储需要表达顺序和版本来源两种关系。',
  keyFindings: ['修改会复制整条消息链，清理失败的新版本头只是尽力补偿。', '新节点的两个指针分别描述旧版本来源和新版本中的相邻关系。'],
  sourceFiles: [
    {
      path: 'packages/core/src/context-chain.ts',
      symbol: 'orderNodes',
      role: '按前驱重建顺序，数量不符时回退到创建时间',
      id: 'ref-1',
      lines: [24, 46],
    },
    {
      path: 'packages/core/src/ops/update-messages.ts',
      symbol: 'rollbackHead',
      role: '新建版本头、复制消息、重连顺序与失败清理',
      id: 'ref-2',
      lines: [94, 142],
    },
    {
      path: 'packages/core/src/ops/update-messages.ts',
      symbol: 'rollbackHead',
      role: '清理子节点和版本头的异常处理',
      id: 'ref-3',
      lines: [13, 31],
    },
  ],
  diagramTitle: '只修改 B，三个节点都获得新标识',
  diagramCaption: '横向箭头沿 prev_id 指向前一条消息，纵向箭头沿 parent_id 指向旧版来源。',
  diagramSvg: `<svg viewBox="0 0 820 226" width="820" height="226" role="img" aria-label="只修改 B，三个节点都获得新标识">
  <rect x="1" y="1" width="818" height="224" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
  <text x="90" y="60" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">旧版本</text>
  <text x="90" y="182" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">新版本</text>
  <rect x="179" y="35" width="132" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="245" y="60" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">A</text>
  <rect x="179" y="157" width="132" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="245" y="182" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">A′</text>
  <text x="245" y="127" fill="var(--accent)" font-size="31" text-anchor="middle" font-weight="600">↑</text>
  <rect x="399" y="35" width="132" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="465" y="60" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">B</text>
  <rect x="399" y="157" width="132" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2" /><text x="465" y="182" fill="var(--accent)" font-size="15" text-anchor="middle" font-weight="600">B′  已修改</text>
  <text x="465" y="127" fill="var(--accent)" font-size="31" text-anchor="middle" font-weight="600">↑</text>
  <text x="355" y="60" fill="var(--text-secondary)" font-size="25" text-anchor="middle" font-weight="600">←</text>
  <text x="355" y="182" fill="var(--text-secondary)" font-size="25" text-anchor="middle" font-weight="600">←</text>
  <rect x="619" y="35" width="132" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="685" y="60" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">C</text>
  <rect x="619" y="157" width="132" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="2" /><text x="685" y="182" fill="var(--text)" font-size="15" text-anchor="middle" font-weight="600">C′</text>
  <text x="685" y="127" fill="var(--accent)" font-size="31" text-anchor="middle" font-weight="600">↑</text>
  <text x="575" y="60" fill="var(--text-secondary)" font-size="25" text-anchor="middle" font-weight="600">←</text>
  <text x="575" y="182" fill="var(--text-secondary)" font-size="25" text-anchor="middle" font-weight="600">←</text>
</svg>`,
  sections: [
    {
      heading: '为什么需要两种指针？',
      body: [
        '读取先通过 `prev_id` 从头排列消息。写入时先建版本头，再为每条旧消息生成新 ID。`parent_id` 指回旧版对应消息，`prev_id` 重新连到新版前一条。',
        '因此 A 和 C 即使内容没有变化，也会得到新节点。代价是一次局部修改仍要为整条历史生成副本。',
      ],
      evidence: ['ref-1', 'ref-2'],
    },
    {
      heading: '版本头已写入，消息副本写失败会怎样？',
      body: [
        '批量插入失败后，更新函数调用 `rollbackHead`，尝试清理子记录和头记录，随后向调用者返回内部错误。清理函数会记录清理错误，并不能保证所有残留都已删除。',
        '验证时应在头写入成功后注入失败，额外核对孤立头与子节点，不能只断言接口返回失败。',
      ],
      evidence: ['ref-2', 'ref-3'],
    },
  ],
  invariants: ['版本来源指针指向旧节点，顺序指针指向同一新版本的前一个节点。'],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'fb93eb8',
      url: 'https://github.com/ultracontext/ultracontext/commit/fb93eb8d966f0b4119698b37ea524ff9144c4caf',
      change: '首次建立 UltraContext 上下文版本化源码拆解：覆盖双层 `prev_id` 链表、写时复制更新、三维度 Fork 与补偿回滚机制。',
    },
    {
      date: '2026.12.24',
      ref: '审校 fb93eb8d',
      url: 'https://github.com/ultracontext/ultracontext/commit/fb93eb8d966f0b4119698b37ea524ff9144c4caf',
      change: '修改会复制整条消息链，清理失败的新版本头只是尽力补偿。',
    },
  ],
  engineeringChecklist: ['只改中间一条消息，比较新旧 ID、parent_id 与 prev_id。', '分别阻断副本插入和后续清理，检查旧版本及孤立记录。'],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['deepseek-harness-compaction', 'google-adk-context-architecture'],
  verification: {
    input: '三条消息只修改中间一条，在插入副本阶段注入错误。',
    assertion: '新版三条消息都生成新标识。若副本插入失败，代码尝试清理并返回错误。',
    result: '已在固定版本 fb93eb8d 核对 orderNodes、rollbackHead、rollbackHead。',
    limit: '本次未运行上游测试。未对真实存储执行故障注入，不把补偿逻辑当作数据库事务。',
  },
};

export default teardown;
