import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-background-restart-command-owner',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '7d31fb193b9b918968674497aa57a6567b429aac',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：运行器重启，为什么不能把聊天命令也当后台任务重放？',
  subtitle: '拆解 `BackgroundTasks.swift` 与 `PendingRequestsTests.swift`（7d31fb1）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '运行器重启，为什么不能把聊天命令也当后台任务重放？ 本轮复核默认分支改动。建议验收：把跟踪命令与可恢复后台任务同置；重启后前者仍在原运行器、后者按恢复路径处理。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/BackgroundTasks.swift`（`7d31fb1` L1500-1526，符号 `prepareForRestart`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/PendingRequestsTests.swift`（`7d31fb1` L566-594，符号 `testRestartLeavesTrackedCommandsWithTheirOriginalRunner`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证跨进程投递。',
  ],
  sourceFiles: [
    {
      id: 't-181-ev-1',
      path: 'Sources/HarnessCore/BackgroundTasks.swift',
      symbol: 'prepareForRestart',
      lines: [1500, 1526],
      role: '实现 7d31fb1（`7d31fb1`）：围绕 `prepareForRestart` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-181-ev-2',
      path: 'Tests/HarnessCoreTests/PendingRequestsTests.swift',
      symbol: 'testRestartLeavesTrackedCommandsWithTheirOriginalRunner',
      lines: [566, 594],
      role: '测试 7d31fb1（`7d31fb1`）：围绕 `testRestartLeavesTrackedCommandsWithTheirOriginalRunner` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '运行器重启，为什么不能把聊天命令也当后台任务重放？',
      body: [
        '本轮复核默认分支改动。建议验收：把跟踪命令与可恢复后台任务同置；重启后前者仍在原运行器、后者按恢复路径处理。',
        '从固定提交（`7d31fb1`）源码可以看到，实现侧在 `Sources/HarnessCore/BackgroundTasks.swift`（`prepareForRestart`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/PendingRequestsTests.swift` 中的 `testRestartLeavesTrackedCommandsWithTheirOriginalRunner` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证跨进程投递。',
      ],
      evidence: ['t-181-ev-1', 't-181-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `7d31fb1` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证跨进程投递。',
      },
    },
  ],
  verification: {
    input: '固定提交 `7d31fb1` 的 `BackgroundTasks.swift` 与 `PendingRequestsTests.swift`：本轮复核默认分支改动。建议验收：把跟踪命令与可恢复后台任务同置；重启后前者仍在原运行器、后者按恢复路径处理。',
    assertion: '实现路径（`prepareForRestart`）与对照用例（`testRestartLeavesTrackedCommandsWithTheirOriginalRunner`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `7d31fb1` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证跨进程投递。',
  },
  invariants: [
    '围绕 `prepareForRestart` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证跨进程投递。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-181 (7d31fb1)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/7d31fb193b9b918968674497aa57a6567b429aac',
      change: '【T-181 首次建立】拆解 Dictator「运行器重启，为什么不能把聊天命令也当后台任务重放？」的固定提交实现与对照测试边界（静态核验）。',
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
