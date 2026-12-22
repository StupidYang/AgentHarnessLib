import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'dictator-backend-change-replay-fence',
  repo: 'TelegramMessenger/Dictator',
  repoUrl: 'https://github.com/TelegramMessenger/Dictator',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '926ce7df112c6ee5bf55e5b89fa8ffee479003c1',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Dictator：重投中切后端，剩余消息还该继续投吗？',
  subtitle: '拆解 `PendingRequests.swift` 与 `PendingRequestsTests.swift`（926ce7d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '重投中切后端，剩余消息还该继续投吗？ 本轮复核默认分支改动。建议验收：回放中切换后端，看旧队列停止而不是往新后端投；不换后端作正控。',
  keyFindings: [
    '核心实现位于 `Sources/HarnessCore/PendingRequests.swift`（`926ce7d` L32-97，符号 `add`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `Tests/HarnessCoreTests/PendingRequestsTests.swift`（`926ce7d` L99-127，符号 `testReplayStopsWhenTheBackendChangesDuringDelivery`），覆盖最小验收条件与关键反例。',
    '适用边界：不推断外部后端幂等。',
  ],
  sourceFiles: [
    {
      id: 't-182-ev-1',
      path: 'Sources/HarnessCore/PendingRequests.swift',
      symbol: 'add',
      lines: [32, 97],
      role: '实现 926ce7d（`926ce7d`）：围绕 `add` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-182-ev-2',
      path: 'Tests/HarnessCoreTests/PendingRequestsTests.swift',
      symbol: 'testReplayStopsWhenTheBackendChangesDuringDelivery',
      lines: [99, 127],
      role: '测试 926ce7d（`926ce7d`）：围绕 `testReplayStopsWhenTheBackendChangesDuringDelivery` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '重投中切后端，剩余消息还该继续投吗？',
      body: [
        '本轮复核默认分支改动。建议验收：回放中切换后端，看旧队列停止而不是往新后端投；不换后端作正控。',
        '从固定提交（`926ce7d`）源码可以看到，实现侧在 `Sources/HarnessCore/PendingRequests.swift`（`add`）明确收口了这一边界，并由 `Tests/HarnessCoreTests/PendingRequestsTests.swift` 中的 `testReplayStopsWhenTheBackendChangesDuringDelivery` 提供确定性对照测试。在工程落地时务必注意其适用范围：不推断外部后端幂等。',
      ],
      evidence: ['t-182-ev-1', 't-182-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `926ce7d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不推断外部后端幂等。',
      },
    },
  ],
  verification: {
    input: '固定提交 `926ce7d` 的 `PendingRequests.swift` 与 `PendingRequestsTests.swift`：本轮复核默认分支改动。建议验收：回放中切换后端，看旧队列停止而不是往新后端投；不换后端作正控。',
    assertion: '实现路径（`add`）与对照用例（`testReplayStopsWhenTheBackendChangesDuringDelivery`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `926ce7d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不推断外部后端幂等。',
  },
  invariants: [
    '围绕 `add` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不推断外部后端幂等。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-182 (926ce7d)',
      url: 'https://github.com/TelegramMessenger/Dictator/commit/926ce7df112c6ee5bf55e5b89fa8ffee479003c1',
      change: '【T-182 首次建立】拆解 Dictator「重投中切后端，剩余消息还该继续投吗？」的固定提交实现与对照测试边界（静态核验）。',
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
