import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-tool-handoff-queue-origin',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: 'eec1aacb0552a144f6d1c8788827d2c7413e1a14',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenClaw：任务因为工具交接暂停，恢复时还用原队列吗？',
  subtitle: '拆解 `session-tool-handoff.ts` 与 `plugins-reload-handoff.route.test.ts`（eec1aac）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '任务因为工具交接暂停，恢复时还用原队列吗？ 本轮复核默认分支改动。建议验收：用 Cron 嵌套队列触发交接，对照默认队列，检查恢复车道继承而非重猜。',
  keyFindings: [
    '核心实现位于 `src/agents/tools/session-tool-handoff.ts`（`eec1aac` L13-76，符号 `hasPendingSessionToolHandoff`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `src/agents/tools/plugins-reload-handoff.route.test.ts`（`eec1aac` L223-243，符号 `expect`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推多 Gateway 公平性。',
  ],
  sourceFiles: [
    {
      id: 't-167-ev-1',
      path: 'src/agents/tools/session-tool-handoff.ts',
      symbol: 'hasPendingSessionToolHandoff',
      lines: [13, 76],
      role: '实现 eec1aac（`eec1aac`）：围绕 `hasPendingSessionToolHandoff` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-167-ev-2',
      path: 'src/agents/tools/plugins-reload-handoff.route.test.ts',
      symbol: 'expect',
      lines: [223, 243],
      role: '测试 eec1aac（`eec1aac`）：围绕 `expect` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '任务因为工具交接暂停，恢复时还用原队列吗？',
      body: [
        '本轮复核默认分支改动。建议验收：用 Cron 嵌套队列触发交接，对照默认队列，检查恢复车道继承而非重猜。',
        '从固定提交（`eec1aac`）源码可以看到，实现侧在 `src/agents/tools/session-tool-handoff.ts`（`hasPendingSessionToolHandoff`）明确收口了这一边界，并由 `src/agents/tools/plugins-reload-handoff.route.test.ts` 中的 `expect` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推多 Gateway 公平性。',
      ],
      evidence: ['t-167-ev-1', 't-167-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `eec1aac` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推多 Gateway 公平性。',
      },
    },
  ],
  verification: {
    input: '固定提交 `eec1aac` 的 `session-tool-handoff.ts` 与 `plugins-reload-handoff.route.test.ts`：本轮复核默认分支改动。建议验收：用 Cron 嵌套队列触发交接，对照默认队列，检查恢复车道继承而非重猜。',
    assertion: '实现路径（`hasPendingSessionToolHandoff`）与对照用例（`expect`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `eec1aac` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推多 Gateway 公平性。',
  },
  invariants: [
    '围绕 `hasPendingSessionToolHandoff` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推多 Gateway 公平性。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-167 (eec1aac)',
      url: 'https://github.com/openclaw/openclaw/commit/eec1aacb0552a144f6d1c8788827d2c7413e1a14',
      change: '【T-167 首次建立】拆解 OpenClaw「任务因为工具交接暂停，恢复时还用原队列吗？」的固定提交实现与对照测试边界（静态核验）。',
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
