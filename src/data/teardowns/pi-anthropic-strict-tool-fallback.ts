import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pi-anthropic-strict-tool-fallback',
  repo: 'earendil-works/pi',
  repoUrl: 'https://github.com/earendil-works/pi',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '0f4cef67ba340911232e75aa98f378e8e7238126',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'pi：提供方拒绝严格工具定义，究竟何时适合按非严格方式再试？',
  subtitle: '拆解 `strict-tool-rejections.ts` 与 `anthropic-strict-tool-fallback.test.ts`（0f4cef6）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '提供方拒绝严格工具定义，究竟何时适合按非严格方式再试？ 本轮复核默认分支改动。建议验收：模拟严格工具被拒绝、普通流失败和已开始产生输出的情况，逐步确认是否进入降级。',
  keyFindings: [
    '核心实现位于 `packages/ai/src/api/strict-tool-rejections.ts`（`0f4cef6` L1-29，符号 `StrictToolRejectionReason`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `packages/ai/test/anthropic-strict-tool-fallback.test.ts`（`0f4cef6` L346-379，符号 `fails retryably and sends the session`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证任何提供方都可重试。',
  ],
  sourceFiles: [
    {
      id: 't-271-ev-1',
      path: 'packages/ai/src/api/strict-tool-rejections.ts',
      symbol: 'StrictToolRejectionReason',
      lines: [1, 29],
      role: '实现 0f4cef6（`0f4cef6`）：围绕 `StrictToolRejectionReason` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-271-ev-2',
      path: 'packages/ai/test/anthropic-strict-tool-fallback.test.ts',
      symbol: 'fails retryably and sends the session',
      lines: [346, 379],
      role: '测试 0f4cef6（`0f4cef6`）：围绕 `fails retryably and sends the session` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '提供方拒绝严格工具定义，究竟何时适合按非严格方式再试？',
      body: [
        '本轮复核默认分支改动。建议验收：模拟严格工具被拒绝、普通流失败和已开始产生输出的情况，逐步确认是否进入降级。',
        '从固定提交（`0f4cef6`）源码可以看到，实现侧在 `packages/ai/src/api/strict-tool-rejections.ts`（`StrictToolRejectionReason`）明确收口了这一边界，并由 `packages/ai/test/anthropic-strict-tool-fallback.test.ts` 中的 `fails retryably and sends the session` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证任何提供方都可重试。',
      ],
      evidence: ['t-271-ev-1', 't-271-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `0f4cef6` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证任何提供方都可重试。',
      },
    },
  ],
  verification: {
    input: '固定提交 `0f4cef6` 的 `strict-tool-rejections.ts` 与 `anthropic-strict-tool-fallback.test.ts`：本轮复核默认分支改动。建议验收：模拟严格工具被拒绝、普通流失败和已开始产生输出的情况，逐步确认是否进入降级。',
    assertion: '实现路径（`StrictToolRejectionReason`）与对照用例（`fails retryably and sends the session`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `0f4cef6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证任何提供方都可重试。',
  },
  invariants: [
    '围绕 `StrictToolRejectionReason` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证任何提供方都可重试。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-271 (0f4cef6)',
      url: 'https://github.com/earendil-works/pi/commit/0f4cef67ba340911232e75aa98f378e8e7238126',
      change: '【T-271 首次建立】拆解 pi「提供方拒绝严格工具定义，究竟何时适合按非严格方式再试？」的固定提交实现与对照测试边界（静态核验）。',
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
