import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opencode-acp-quota-error-projection',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'a5dcc7b5833e1b101b9feb296a88d328b181c226',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenCode：IDE 为什么不该把额度用尽显示成内部故障？',
  subtitle: '拆解 `error.ts` 与 `prompt.test.ts`（a5dcc7b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'IDE 为什么不该把额度用尽显示成内部故障？ 本轮复核默认分支改动。建议验收：分别注入执行级与步骤级额度失败，检查专用码、状态和可选重试时间，普通错误作对照。',
  keyFindings: [
    '核心实现位于 `packages/cli/src/acp/error.ts`（`a5dcc7b` L118-144，符号 `fromUnknown`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `packages/cli/test/acp/prompt.test.ts`（`a5dcc7b` L427-454，符号 `test`），覆盖最小验收条件与关键反例。',
    '适用边界：只核线协议，不推导账户额度。',
  ],
  sourceFiles: [
    {
      id: 't-207-ev-1',
      path: 'packages/cli/src/acp/error.ts',
      symbol: 'fromUnknown',
      lines: [118, 144],
      role: '实现 a5dcc7b（`a5dcc7b`）：围绕 `fromUnknown` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-207-ev-2',
      path: 'packages/cli/test/acp/prompt.test.ts',
      symbol: 'test',
      lines: [427, 454],
      role: '测试 a5dcc7b（`a5dcc7b`）：围绕 `test` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'IDE 为什么不该把额度用尽显示成内部故障？',
      body: [
        '本轮复核默认分支改动。建议验收：分别注入执行级与步骤级额度失败，检查专用码、状态和可选重试时间，普通错误作对照。',
        '从固定提交（`a5dcc7b`）源码可以看到，实现侧在 `packages/cli/src/acp/error.ts`（`fromUnknown`）明确收口了这一边界，并由 `packages/cli/test/acp/prompt.test.ts` 中的 `test` 提供确定性对照测试。在工程落地时务必注意其适用范围：只核线协议，不推导账户额度。',
      ],
      evidence: ['t-207-ev-1', 't-207-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a5dcc7b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只核线协议，不推导账户额度。',
      },
    },
  ],
  verification: {
    input: '固定提交 `a5dcc7b` 的 `error.ts` 与 `prompt.test.ts`：本轮复核默认分支改动。建议验收：分别注入执行级与步骤级额度失败，检查专用码、状态和可选重试时间，普通错误作对照。',
    assertion: '实现路径（`fromUnknown`）与对照用例（`test`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a5dcc7b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只核线协议，不推导账户额度。',
  },
  invariants: [
    '围绕 `fromUnknown` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只核线协议，不推导账户额度。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-207 (a5dcc7b)',
      url: 'https://github.com/anomalyco/opencode/commit/a5dcc7b5833e1b101b9feb296a88d328b181c226',
      change: '【T-207 首次建立】拆解 OpenCode「IDE 为什么不该把额度用尽显示成内部故障？」的固定提交实现与对照测试边界（静态核验）。',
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
