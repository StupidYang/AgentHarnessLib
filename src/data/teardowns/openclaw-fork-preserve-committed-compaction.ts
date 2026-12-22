import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-fork-preserve-committed-compaction',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'compaction',
  commitSha: 'b3ede22595c136fdc34f06e94a4f862c944112e0',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenClaw：从上次完成处 fork，已经提交的压缩视图会不会被漏掉？',
  subtitle: '拆解 `session-accessor.sqlite-parent-fork.ts` 与 `session-accessor.sqlite-parent-fork.test.ts`（b3ede22）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '从上次完成处 fork，已经提交的压缩视图会不会被漏掉？ 本轮复核默认分支改动。建议验收：先提交压缩再续一轮未完成，从完成锚点分叉，核摘要与边界一致。',
  keyFindings: [
    '核心实现位于 `src/config/sessions/session-accessor.sqlite-parent-fork.ts`（`b3ede22` L329-356，符号 `findLastCompletedForkIndex`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/config/sessions/session-accessor.sqlite-parent-fork.test.ts`（`b3ede22` L186-253，符号 `does not count retained unanswered input against an empty fork`），覆盖最小验收条件与关键反例。',
    '适用边界：不验证其他存储。',
  ],
  sourceFiles: [
    {
      id: 't-250-ev-1',
      path: 'src/config/sessions/session-accessor.sqlite-parent-fork.ts',
      symbol: 'findLastCompletedForkIndex',
      lines: [329, 356],
      role: '实现 b3ede22（`b3ede22`）：围绕 `findLastCompletedForkIndex` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-250-ev-2',
      path: 'src/config/sessions/session-accessor.sqlite-parent-fork.test.ts',
      symbol: 'does not count retained unanswered input against an empty fork',
      lines: [186, 253],
      role: '测试 b3ede22（`b3ede22`）：围绕 `does not count retained unanswered input against an empty fork` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '从上次完成处 fork，已经提交的压缩视图会不会被漏掉？',
      body: [
        '本轮复核默认分支改动。建议验收：先提交压缩再续一轮未完成，从完成锚点分叉，核摘要与边界一致。',
        '从固定提交（`b3ede22`）源码可以看到，实现侧在 `src/config/sessions/session-accessor.sqlite-parent-fork.ts`（`findLastCompletedForkIndex`）明确收口了这一边界，并由 `src/config/sessions/session-accessor.sqlite-parent-fork.test.ts` 中的 `does not count retained unanswered input against an empty fork` 提供确定性对照测试。在工程落地时务必注意其适用范围：不验证其他存储。',
      ],
      evidence: ['t-250-ev-1', 't-250-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b3ede22` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不验证其他存储。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b3ede22` 的 `session-accessor.sqlite-parent-fork.ts` 与 `session-accessor.sqlite-parent-fork.test.ts`：本轮复核默认分支改动。建议验收：先提交压缩再续一轮未完成，从完成锚点分叉，核摘要与边界一致。',
    assertion: '实现路径（`findLastCompletedForkIndex`）与对照用例（`does not count retained unanswered input against an empty fork`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b3ede22` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不验证其他存储。',
  },
  invariants: [
    '围绕 `findLastCompletedForkIndex` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不验证其他存储。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-250 (b3ede22)',
      url: 'https://github.com/openclaw/openclaw/commit/b3ede22595c136fdc34f06e94a4f862c944112e0',
      change: '【T-250 首次建立】拆解 OpenClaw「从上次完成处 fork，已经提交的压缩视图会不会被漏掉？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
