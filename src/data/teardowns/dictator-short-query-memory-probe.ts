import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-short-query-memory-probe',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '24fed8d6663ec528b53d775fe5b21e11a6501847',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：短查询为什么不该消耗下一次记忆恢复机会？',
  subtitle: '拆解 `DeepMemory.swift` 与 `DeepMemoryTests.swift`（24fed8d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '短查询为什么不该消耗下一次记忆恢复机会？ 本轮复核默认分支改动。建议验收：先走短查询，再提交符合检索条件的查询，检查第二次仍可触发探测。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/DeepMemory.swift`（`24fed8d` L633-660，符号 `contextLines`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/DeepMemoryTests.swift`（`24fed8d` L265-293，符号 `testShortRecallQueriesLeaveTheRecoveryProbeAvailable`），覆盖最小验收条件与关键反例。',
    '适用边界：未验证真实向量召回。',
  ],
  sourceFiles: [
    {
      id: 't-185-ev-1',
      path: 'Sources/HarnessCore/DeepMemory.swift',
      symbol: 'contextLines',
      lines: [633, 660],
      role: '实现 24fed8d（`24fed8d`）：围绕 `contextLines` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-185-ev-2',
      path: 'Tests/HarnessCoreTests/DeepMemoryTests.swift',
      symbol: 'testShortRecallQueriesLeaveTheRecoveryProbeAvailable',
      lines: [265, 293],
      role: '测试 24fed8d（`24fed8d`）：围绕 `testShortRecallQueriesLeaveTheRecoveryProbeAvailable` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '短查询为什么不该消耗下一次记忆恢复机会？',
      body: [
        '本轮复核默认分支改动。建议验收：先走短查询，再提交符合检索条件的查询，检查第二次仍可触发探测。',
        '从固定提交（`24fed8d`）源码可以看到，实现侧在 `Sources/HarnessCore/DeepMemory.swift`（`contextLines`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/DeepMemoryTests.swift` 中的 `testShortRecallQueriesLeaveTheRecoveryProbeAvailable` 提供确定性对照测试。在工程落地时务必注意其适用范围：未验证真实向量召回。',
      ],
      evidence: ['t-185-ev-1', 't-185-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `24fed8d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；未验证真实向量召回。',
      },
    },
  ],
  verification: {
    input: '固定提交 `24fed8d` 的 `DeepMemory.swift` 与 `DeepMemoryTests.swift`：本轮复核默认分支改动。建议验收：先走短查询，再提交符合检索条件的查询，检查第二次仍可触发探测。',
    assertion: '实现路径（`contextLines`）与对照用例（`testShortRecallQueriesLeaveTheRecoveryProbeAvailable`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `24fed8d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；未验证真实向量召回。',
  },
  invariants: [
    '围绕 `contextLines` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：未验证真实向量召回。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-185 (24fed8d)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/24fed8d6663ec528b53d775fe5b21e11a6501847',
      change: '【T-185 首次建立】拆解 Dictator「短查询为什么不该消耗下一次记忆恢复机会？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
