import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'restate-harness-completed-step-replay',
  repo: 'restatedev/harness',
  repoUrl: 'https://github.com/restatedev/harness',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '08706de553d4f84131df4d8d1559de739aa6e592',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'harness：有了持久 journal，崩溃恢复时哪些模型和工具调用能真正不重做？',
  subtitle: '拆解 `model.ts` 与 `replay.test.ts`（08706de）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '有了持久 journal，崩溃恢复时哪些模型和工具调用能真正不重做？ 清单外首次读固定版本，并非本轮发布。建议验收：用完整 journal 和停在已完成工具后的前缀做对照，核两次模型和一次工具的计数；区分 journal 命中与副作用已发生但尚未落账。',
  keyFindings: [
    '核心实现位于 `packages/core/src/model.ts`（`08706de` L5-17，符号 `journaledModel`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `packages/tests/src/replay.test.ts`（`08706de` L16-91，符号 `model and tool effects are reused on journal replay`），覆盖最小验收条件与关键反例。',
    '适用边界：清单外首查而非本轮新发版；不承诺任意外部写入恰好一次。',
  ],
  sourceFiles: [
    {
      id: 't-203-ev-1',
      path: 'packages/core/src/model.ts',
      symbol: 'journaledModel',
      lines: [5, 17],
      role: '实现 08706de（`08706de`）：围绕 `journaledModel` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-203-ev-2',
      path: 'packages/tests/src/replay.test.ts',
      symbol: 'model and tool effects are reused on journal replay',
      lines: [16, 91],
      role: '测试 08706de（`08706de`）：围绕 `model and tool effects are reused on journal replay` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '有了持久 journal，崩溃恢复时哪些模型和工具调用能真正不重做？',
      body: [
        '清单外首次读固定版本，并非本轮发布。建议验收：用完整 journal 和停在已完成工具后的前缀做对照，核两次模型和一次工具的计数；区分 journal 命中与副作用已发生但尚未落账。',
        '从固定提交（`08706de`）源码可以看到，实现侧在 `packages/core/src/model.ts`（`journaledModel`）明确收口了这一边界，并由 `packages/tests/src/replay.test.ts` 中的 `model and tool effects are reused on journal replay` 提供确定性对照测试。在工程落地时务必注意其适用范围：清单外首查而非本轮新发版；不承诺任意外部写入恰好一次。',
      ],
      evidence: ['t-203-ev-1', 't-203-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `08706de` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；清单外首查而非本轮新发版；不承诺任意外部写入恰好一次。',
      },
    },
  ],
  verification: {
    input: '固定提交 `08706de` 的 `model.ts` 与 `replay.test.ts`：清单外首次读固定版本，并非本轮发布。建议验收：用完整 journal 和停在已完成工具后的前缀做对照，核两次模型和一次工具的计数；区分 journal 命中与副作用已发生但尚未落账。',
    assertion: '实现路径（`journaledModel`）与对照用例（`model and tool effects are reused on journal replay`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `08706de` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；清单外首查而非本轮新发版；不承诺任意外部写入恰好一次。',
  },
  invariants: [
    '围绕 `journaledModel` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：清单外首查而非本轮新发版；不承诺任意外部写入恰好一次。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-203 (08706de)',
      url: 'https://github.com/restatedev/harness/commit/08706de553d4f84131df4d8d1559de739aa6e592',
      change: '【T-203 首次建立】拆解 harness「有了持久 journal，崩溃恢复时哪些模型和工具调用能真正不重做？」的固定提交实现与对照测试边界（静态核验）。',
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
