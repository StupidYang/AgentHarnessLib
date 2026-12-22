import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-stream-draft-observer-notes',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'evals-observability',
  commitSha: '9542d5114d545fac2aad4f9a223b7194e3761d45',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenClaw：观察记录为什么不能拿流式草稿冒充最终回复？',
  subtitle: '拆解 `session-activity-notes.ts` 与 `session-activity-notes.test.ts`（9542d51）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '观察记录为什么不能拿流式草稿冒充最终回复？ 本轮复核默认分支改动。建议验收：同一运行送草稿与最终安全落盘的答复，检查观察摘要只取确认文本。',
  keyFindings: [
    '核心实现位于 `src/agents/session-activity-notes.ts`（`9542d51` L180-220，符号 `noteSessionActivityEvent`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/agents/session-activity-notes.test.ts`（`9542d51` L70-95，符号 `retains the streamed answer when the run has no terminal snapshot`），覆盖最小验收条件与关键反例。',
    '适用边界：不代表所有草稿不落其他日志。',
  ],
  sourceFiles: [
    {
      id: 't-253-ev-1',
      path: 'src/agents/session-activity-notes.ts',
      symbol: 'noteSessionActivityEvent',
      lines: [180, 220],
      role: '实现 9542d51（`9542d51`）：围绕 `noteSessionActivityEvent` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-253-ev-2',
      path: 'src/agents/session-activity-notes.test.ts',
      symbol: 'retains the streamed answer when the run has no terminal snapshot',
      lines: [70, 95],
      role: '测试 9542d51（`9542d51`）：围绕 `retains the streamed answer when the run has no terminal snapshot` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '观察记录为什么不能拿流式草稿冒充最终回复？',
      body: [
        '本轮复核默认分支改动。建议验收：同一运行送草稿与最终安全落盘的答复，检查观察摘要只取确认文本。',
        '从固定提交（`9542d51`）源码可以看到，实现侧在 `src/agents/session-activity-notes.ts`（`noteSessionActivityEvent`）明确收口了这一边界，并由 `src/agents/session-activity-notes.test.ts` 中的 `retains the streamed answer when the run has no terminal snapshot` 提供确定性对照测试。在工程落地时务必注意其适用范围：不代表所有草稿不落其他日志。',
      ],
      evidence: ['t-253-ev-1', 't-253-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `9542d51` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不代表所有草稿不落其他日志。',
      },
    },
  ],
  verification: {
    input: '固定提交 `9542d51` 的 `session-activity-notes.ts` 与 `session-activity-notes.test.ts`：本轮复核默认分支改动。建议验收：同一运行送草稿与最终安全落盘的答复，检查观察摘要只取确认文本。',
    assertion: '实现路径（`noteSessionActivityEvent`）与对照用例（`retains the streamed answer when the run has no terminal snapshot`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `9542d51` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不代表所有草稿不落其他日志。',
  },
  invariants: [
    '围绕 `noteSessionActivityEvent` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不代表所有草稿不落其他日志。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-253 (9542d51)',
      url: 'https://github.com/openclaw/openclaw/commit/9542d5114d545fac2aad4f9a223b7194e3761d45',
      change: '【T-253 首次建立】拆解 OpenClaw「观察记录为什么不能拿流式草稿冒充最终回复？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
