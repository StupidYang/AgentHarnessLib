import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-memory-learning-pause',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'c117d67c285b419518c23efaf60d9410fb712c5c',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：关闭学习后，已准备好的记忆批次还会发出吗？',
  subtitle: '拆解 `DeepMemory.swift` 与 `DeepMemoryTests.swift`（c117d67）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '关闭学习后，已准备好的记忆批次还会发出吗？ 本轮复核默认分支改动。建议验收：在批间及重试前暂停，确认不再发送；恢复后待批仍可继续。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/DeepMemory.swift`（`c117d67` L902-928，符号 `retryCrashedRetains`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/DeepMemoryTests.swift`（`c117d67` L105-133，符号 `testPauseAndResumeAcrossDeepMemoryBatches`），覆盖最小验收条件与关键反例。',
    '适用边界：不等于删除已保存事实。',
  ],
  sourceFiles: [
    {
      id: 't-184-ev-1',
      path: 'Sources/HarnessCore/DeepMemory.swift',
      symbol: 'retryCrashedRetains',
      lines: [902, 928],
      role: '实现 c117d67（`c117d67`）：围绕 `retryCrashedRetains` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-184-ev-2',
      path: 'Tests/HarnessCoreTests/DeepMemoryTests.swift',
      symbol: 'testPauseAndResumeAcrossDeepMemoryBatches',
      lines: [105, 133],
      role: '测试 c117d67（`c117d67`）：围绕 `testPauseAndResumeAcrossDeepMemoryBatches` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '关闭学习后，已准备好的记忆批次还会发出吗？',
      body: [
        '本轮复核默认分支改动。建议验收：在批间及重试前暂停，确认不再发送；恢复后待批仍可继续。',
        '从固定提交（`c117d67`）源码可以看到，实现侧在 `Sources/HarnessCore/DeepMemory.swift`（`retryCrashedRetains`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/DeepMemoryTests.swift` 中的 `testPauseAndResumeAcrossDeepMemoryBatches` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等于删除已保存事实。',
      ],
      evidence: ['t-184-ev-1', 't-184-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c117d67` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于删除已保存事实。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c117d67` 的 `DeepMemory.swift` 与 `DeepMemoryTests.swift`：本轮复核默认分支改动。建议验收：在批间及重试前暂停，确认不再发送；恢复后待批仍可继续。',
    assertion: '实现路径（`retryCrashedRetains`）与对照用例（`testPauseAndResumeAcrossDeepMemoryBatches`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c117d67` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于删除已保存事实。',
  },
  invariants: [
    '围绕 `retryCrashedRetains` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于删除已保存事实。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-184 (c117d67)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/c117d67c285b419518c23efaf60d9410fb712c5c',
      change: '【T-184 首次建立】拆解 Dictator「关闭学习后，已准备好的记忆批次还会发出吗？」的固定提交实现与对照测试边界（静态核验）。',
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
