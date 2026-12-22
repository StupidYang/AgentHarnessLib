import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-reset-pending-group-notes',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '161c4429607400bc7c9ae9ddcf14ef858b2f2704',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：重置前缓存的组备注，迟到失败会不会把它带回来？',
  subtitle: '拆解 `AgentLink.swift` 与 `AgentGroupsReviewTests.swift`（161c442）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '重置前缓存的组备注，迟到失败会不会把它带回来？ 本轮复核默认分支改动。建议验收：重置旧备注后发新请求，再补旧请求失败；只保留重置后的备注。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/AgentLink.swift`（`161c442` L203-249，符号 `track`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/AgentGroupsReviewTests.swift`（`161c442` L126-154，符号 `testResetDropsOnlyTheOldNotesFromTheNextRequest`），覆盖最小验收条件与关键反例。',
    '适用边界：本地队列，不测 Telegram 服务端。',
  ],
  sourceFiles: [
    {
      id: 't-180-ev-1',
      path: 'Sources/HarnessCore/AgentLink.swift',
      symbol: 'track',
      lines: [203, 249],
      role: '实现 161c442（`161c442`）：围绕 `track` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-180-ev-2',
      path: 'Tests/HarnessCoreTests/AgentGroupsReviewTests.swift',
      symbol: 'testResetDropsOnlyTheOldNotesFromTheNextRequest',
      lines: [126, 154],
      role: '测试 161c442（`161c442`）：围绕 `testResetDropsOnlyTheOldNotesFromTheNextRequest` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '重置前缓存的组备注，迟到失败会不会把它带回来？',
      body: [
        '本轮复核默认分支改动。建议验收：重置旧备注后发新请求，再补旧请求失败；只保留重置后的备注。',
        '从固定提交（`161c442`）源码可以看到，实现侧在 `Sources/HarnessCore/AgentLink.swift`（`track`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/AgentGroupsReviewTests.swift` 中的 `testResetDropsOnlyTheOldNotesFromTheNextRequest` 提供确定性对照测试。在工程落地时务必注意其适用范围：本地队列，不测 Telegram 服务端。',
      ],
      evidence: ['t-180-ev-1', 't-180-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `161c442` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；本地队列，不测 Telegram 服务端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `161c442` 的 `AgentLink.swift` 与 `AgentGroupsReviewTests.swift`：本轮复核默认分支改动。建议验收：重置旧备注后发新请求，再补旧请求失败；只保留重置后的备注。',
    assertion: '实现路径（`track`）与对照用例（`testResetDropsOnlyTheOldNotesFromTheNextRequest`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `161c442` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；本地队列，不测 Telegram 服务端。',
  },
  invariants: [
    '围绕 `track` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：本地队列，不测 Telegram 服务端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-180 (161c442)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/161c4429607400bc7c9ae9ddcf14ef858b2f2704',
      change: '【T-180 首次建立】拆解 Dictator「重置前缓存的组备注，迟到失败会不会把它带回来？」的固定提交实现与对照测试边界（静态核验）。',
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
