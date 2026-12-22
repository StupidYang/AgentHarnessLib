import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-anthropic-schema-stream-terminal',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '61301999c1ce47e8bf47592a09ad333bfe4f0a86',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenCode：流返回 schema_enforcement_failed，还能当成功回合继续吗？',
  subtitle: '拆解 `anthropic-messages.ts` 与 `anthropic-messages.test.ts`（6130199）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '流返回 schema_enforcement_failed，还能当成功回合继续吗？ 本轮复核默认分支改动。建议验收：对照正常结束与 schema 失败终止事件，核服务层错误分类而非继续提交部分内容。',
  keyFindings: [
    '核心实现位于 `packages/ai/src/protocols/anthropic-messages.ts`（`6130199` L1009-1036，符号 `reason`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `packages/ai/test/provider/anthropic-messages.test.ts`（`6130199` L2031-2058，符号 `effect`），覆盖最小验收条件与关键反例。',
    '适用边界：仅测对应协议适配。',
  ],
  sourceFiles: [
    {
      id: 't-272-ev-1',
      path: 'packages/ai/src/protocols/anthropic-messages.ts',
      symbol: 'reason',
      lines: [1009, 1036],
      role: '实现 6130199（`6130199`）：围绕 `reason` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-272-ev-2',
      path: 'packages/ai/test/provider/anthropic-messages.test.ts',
      symbol: 'effect',
      lines: [2031, 2058],
      role: '测试 6130199（`6130199`）：围绕 `effect` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '流返回 schema_enforcement_failed，还能当成功回合继续吗？',
      body: [
        '本轮复核默认分支改动。建议验收：对照正常结束与 schema 失败终止事件，核服务层错误分类而非继续提交部分内容。',
        '从固定提交（`6130199`）源码可以看到，实现侧在 `packages/ai/src/protocols/anthropic-messages.ts`（`reason`）明确收口了这一边界，并由 `packages/ai/test/provider/anthropic-messages.test.ts` 中的 `effect` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅测对应协议适配。',
      ],
      evidence: ['t-272-ev-1', 't-272-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `6130199` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅测对应协议适配。',
      },
    },
  ],
  verification: {
    input: '固定提交 `6130199` 的 `anthropic-messages.ts` 与 `anthropic-messages.test.ts`：本轮复核默认分支改动。建议验收：对照正常结束与 schema 失败终止事件，核服务层错误分类而非继续提交部分内容。',
    assertion: '实现路径（`reason`）与对照用例（`effect`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `6130199` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅测对应协议适配。',
  },
  invariants: [
    '围绕 `reason` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅测对应协议适配。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-272 (6130199)',
      url: 'https://github.com/anomalyco/opencode/commit/61301999c1ce47e8bf47592a09ad333bfe4f0a86',
      change: '【T-272 首次建立】拆解 OpenCode「流返回 schema_enforcement_failed，还能当成功回合继续吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
