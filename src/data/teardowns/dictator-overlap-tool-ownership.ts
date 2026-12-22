import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-overlap-tool-ownership',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '5bea6e534ccdb0ab0ff1c4afb18f3571e5981a4e',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：两个请求重叠，工具调用与快捷动作怎么归属？',
  subtitle: '拆解 `ToolLearning.swift` 与 `ToolLearningTests.swift`（5bea6e5）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '两个请求重叠，工具调用与快捷动作怎么归属？ 本轮复核默认分支改动。建议验收：并发两个有不同动作的请求，分别断言工具回执没有串到另一请求。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/ToolLearning.swift`（`5bea6e5` L241-297，符号 `reset`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/ToolLearningTests.swift`（`5bea6e5` L134-162，符号 `testOverlappingRequestsKeepTheirOwnCalls`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推其他会话类别。',
  ],
  sourceFiles: [
    {
      id: 't-183-ev-1',
      path: 'Sources/HarnessCore/ToolLearning.swift',
      symbol: 'reset',
      lines: [241, 297],
      role: '实现 5bea6e5（`5bea6e5`）：围绕 `reset` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-183-ev-2',
      path: 'Tests/HarnessCoreTests/ToolLearningTests.swift',
      symbol: 'testOverlappingRequestsKeepTheirOwnCalls',
      lines: [134, 162],
      role: '测试 5bea6e5（`5bea6e5`）：围绕 `testOverlappingRequestsKeepTheirOwnCalls` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '两个请求重叠，工具调用与快捷动作怎么归属？',
      body: [
        '本轮复核默认分支改动。建议验收：并发两个有不同动作的请求，分别断言工具回执没有串到另一请求。',
        '从固定提交（`5bea6e5`）源码可以看到，实现侧在 `Sources/HarnessCore/ToolLearning.swift`（`reset`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/ToolLearningTests.swift` 中的 `testOverlappingRequestsKeepTheirOwnCalls` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推其他会话类别。',
      ],
      evidence: ['t-183-ev-1', 't-183-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `5bea6e5` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推其他会话类别。',
      },
    },
  ],
  verification: {
    input: '固定提交 `5bea6e5` 的 `ToolLearning.swift` 与 `ToolLearningTests.swift`：本轮复核默认分支改动。建议验收：并发两个有不同动作的请求，分别断言工具回执没有串到另一请求。',
    assertion: '实现路径（`reset`）与对照用例（`testOverlappingRequestsKeepTheirOwnCalls`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `5bea6e5` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推其他会话类别。',
  },
  invariants: [
    '围绕 `reset` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推其他会话类别。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-183 (5bea6e5)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/5bea6e534ccdb0ab0ff1c4afb18f3571e5981a4e',
      change: '【T-183 首次建立】拆解 Dictator「两个请求重叠，工具调用与快捷动作怎么归属？」的固定提交实现与对照测试边界（静态核验）。',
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
