import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-memory-capacity-ack',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '48575f70125e1393c49bbdad7319124ff6369d60',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：记忆装满时，为什么不能对被立即丢弃的事实回复已记住？',
  subtitle: '拆解 `UserMemory.swift` 与 `UserMemoryTests.swift`（48575f7）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '记忆装满时，为什么不能对被立即丢弃的事实回复已记住？ 本轮复核默认分支改动。建议验收：填满后保存额外事实，对照有可替换旧条目和受保护条目，核对回复与存储实际一致。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/UserMemory.swift`（`48575f7` L318-357，符号 `saveItemLocked`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/UserMemoryTests.swift`（`48575f7` L311-336，符号 `ghi`），覆盖最小验收条件与关键反例。',
    '适用边界：只测容量与保存回执。',
  ],
  sourceFiles: [
    {
      id: 't-186-ev-1',
      path: 'Sources/HarnessCore/UserMemory.swift',
      symbol: 'saveItemLocked',
      lines: [318, 357],
      role: '实现 48575f7（`48575f7`）：围绕 `saveItemLocked` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-186-ev-2',
      path: 'Tests/HarnessCoreTests/UserMemoryTests.swift',
      symbol: 'ghi',
      lines: [311, 336],
      role: '测试 48575f7（`48575f7`）：围绕 `ghi` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '记忆装满时，为什么不能对被立即丢弃的事实回复已记住？',
      body: [
        '本轮复核默认分支改动。建议验收：填满后保存额外事实，对照有可替换旧条目和受保护条目，核对回复与存储实际一致。',
        '从固定提交（`48575f7`）源码可以看到，实现侧在 `Sources/HarnessCore/UserMemory.swift`（`saveItemLocked`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/UserMemoryTests.swift` 中的 `ghi` 提供确定性对照测试。在工程落地时务必注意其适用范围：只测容量与保存回执。',
      ],
      evidence: ['t-186-ev-1', 't-186-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `48575f7` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只测容量与保存回执。',
      },
    },
  ],
  verification: {
    input: '固定提交 `48575f7` 的 `UserMemory.swift` 与 `UserMemoryTests.swift`：本轮复核默认分支改动。建议验收：填满后保存额外事实，对照有可替换旧条目和受保护条目，核对回复与存储实际一致。',
    assertion: '实现路径（`saveItemLocked`）与对照用例（`ghi`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `48575f7` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只测容量与保存回执。',
  },
  invariants: [
    '围绕 `saveItemLocked` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只测容量与保存回执。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-186 (48575f7)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/48575f70125e1393c49bbdad7319124ff6369d60',
      change: '【T-186 首次建立】拆解 Dictator「记忆装满时，为什么不能对被立即丢弃的事实回复已记住？」的固定提交实现与对照测试边界（静态核验）。',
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
