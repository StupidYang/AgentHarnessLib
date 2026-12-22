import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-matrix-history-pagination',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'retrieval',
  commitSha: 'aafe973acbde8a8dbcaaae14359a367d93f5f9d2',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenClaw：给了下一页令牌，为什么不能再取第一页？',
  subtitle: '拆解 `tool-actions.ts` 与 `tool-actions.test.ts`（aafe973）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '给了下一页令牌，为什么不能再取第一页？ 本轮复核默认分支改动。建议验收：先取一页再用返回令牌请求下一页，检查 Matrix 调用参数与返回游标。',
  keyFindings: [
    '核心实现位于 `extensions/matrix/src/tool-actions.ts`（`aafe973` L257-284，符号 `limit`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `extensions/matrix/src/tool-actions.test.ts`（`aafe973` L253-281，符号 `rejects pageToken on history reads and accepts the same cursor as before`），覆盖最小验收条件与关键反例。',
    '适用边界：不代表远端排序或一致性。',
  ],
  sourceFiles: [
    {
      id: 't-165-ev-1',
      path: 'extensions/matrix/src/tool-actions.ts',
      symbol: 'limit',
      lines: [257, 284],
      role: '实现 aafe973（`aafe973`）：围绕 `limit` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-165-ev-2',
      path: 'extensions/matrix/src/tool-actions.test.ts',
      symbol: 'rejects pageToken on history reads and accepts the same cursor as before',
      lines: [253, 281],
      role: '测试 aafe973（`aafe973`）：围绕 `rejects pageToken on history reads and accepts the same cursor as before` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '给了下一页令牌，为什么不能再取第一页？',
      body: [
        '本轮复核默认分支改动。建议验收：先取一页再用返回令牌请求下一页，检查 Matrix 调用参数与返回游标。',
        '从固定提交（`aafe973`）源码可以看到，实现侧在 `extensions/matrix/src/tool-actions.ts`（`limit`）明确收口了这一边界，并由 `extensions/matrix/src/tool-actions.test.ts` 中的 `rejects pageToken on history reads and accepts the same cursor as before` 提供确定性对照测试。在工程落地时务必注意其适用范围：不代表远端排序或一致性。',
      ],
      evidence: ['t-165-ev-1', 't-165-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `aafe973` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不代表远端排序或一致性。',
      },
    },
  ],
  verification: {
    input: '固定提交 `aafe973` 的 `tool-actions.ts` 与 `tool-actions.test.ts`：本轮复核默认分支改动。建议验收：先取一页再用返回令牌请求下一页，检查 Matrix 调用参数与返回游标。',
    assertion: '实现路径（`limit`）与对照用例（`rejects pageToken on history reads and accepts the same cursor as before`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `aafe973` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不代表远端排序或一致性。',
  },
  invariants: [
    '围绕 `limit` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不代表远端排序或一致性。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-165 (aafe973)',
      url: 'https://github.com/openclaw/openclaw/commit/aafe973acbde8a8dbcaaae14359a367d93f5f9d2',
      change: '【T-165 首次建立】拆解 OpenClaw「给了下一页令牌，为什么不能再取第一页？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
