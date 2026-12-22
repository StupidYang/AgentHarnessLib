import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-codex-tool-transcript-nesting',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '7056c8570837199f97363717afb9179f794b1282',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'OpenClaw：一条脚本运行里调用的工具怎样在时间线找到父级？',
  subtitle: '拆解 `event-projector-tool-transcript.ts` 与 `event-projector.code-mode.test.ts`（7056c85）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '一条脚本运行里调用的工具怎样在时间线找到父级？ 本轮默认分支改动。建议验收：用 exec、yield、wait 和交错子工具输入对账，显示投影关联父标识且不喂回模型；不等于重新执行或授予权限。',
  keyFindings: [
    '核心实现位于 `extensions/codex/src/app-server/event-projector-tool-transcript.ts`（`7056c85` L14-104，符号 `toolApprovalReviewOutcome`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `extensions/codex/src/app-server/event-projector.code-mode.test.ts`（`7056c85` L6-40，符号 `execOutput`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-154-ev-1',
      path: 'extensions/codex/src/app-server/event-projector-tool-transcript.ts',
      symbol: 'toolApprovalReviewOutcome',
      lines: [14, 104],
      role: '实现（`7056c85`）：围绕 `toolApprovalReviewOutcome` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-154-ev-2',
      path: 'extensions/codex/src/app-server/event-projector.code-mode.test.ts',
      symbol: 'execOutput',
      lines: [6, 40],
      role: '测试（`7056c85`）：围绕 `execOutput` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '一条脚本运行里调用的工具怎样在时间线找到父级？',
      body: [
        '本轮默认分支改动。建议验收：用 exec、yield、wait 和交错子工具输入对账，显示投影关联父标识且不喂回模型；不等于重新执行或授予权限。',
        '从固定提交（`7056c85`）源码可以看到，实现侧在 `extensions/codex/src/app-server/event-projector-tool-transcript.ts`（`toolApprovalReviewOutcome`）明确收口了这一边界，并由 `extensions/codex/src/app-server/event-projector.code-mode.test.ts` 中的 `execOutput` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-154-ev-1', 't-154-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `7056c85` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `7056c85` 的 `event-projector-tool-transcript.ts` 与 `event-projector.code-mode.test.ts`：本轮默认分支改动。建议验收：用 exec、yield、wait 和交错子工具输入对账，显示投影关联父标识且不喂回模型；不等于重新执行或授予权限。',
    assertion: '实现路径（`toolApprovalReviewOutcome`）与对照用例（`execOutput`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `7056c85` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `toolApprovalReviewOutcome` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-154 (7056c85)',
      url: 'https://github.com/openclaw/openclaw/commit/7056c8570837199f97363717afb9179f794b1282',
      change: '【T-154 首次建立】拆解 OpenClaw「一条脚本运行里调用的工具怎样在时间线找到父级？」的固定提交实现与对照测试边界（静态核验）。',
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
