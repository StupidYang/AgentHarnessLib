import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-terminal-replay-buffer-wrap',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: '82d1a962d2ebbd95141a9a047fc394bdb6546bf4',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenSandbox：终端重连的输出环，如何延迟分配又不改回放位置？',
  subtitle: '拆解 `replay_buffer.go` 与 `replay_buffer_test.go`（82d1a96）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '终端重连的输出环，如何延迟分配又不改回放位置？ 本轮复核默认分支改动。建议验收：先写短输出再写超容量块，比较绕回以前的按需增长和绕回后的偏移及可见后缀。',
  keyFindings: [
    '核心实现位于 `components/execd/pkg/runtime/replay_buffer.go`（`82d1a96` L18-59，符号 `newReplayBuffer`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `components/execd/pkg/runtime/replay_buffer_test.go`（`82d1a96` L34-62，符号 `requireReplayBytes`），覆盖最小验收条件与关键反例。',
    '适用边界：仅测试缓冲区，不证明远程 PTY 重连端到端。',
  ],
  sourceFiles: [
    {
      id: 't-204-ev-1',
      path: 'components/execd/pkg/runtime/replay_buffer.go',
      symbol: 'newReplayBuffer',
      lines: [18, 59],
      role: '实现 82d1a96（`82d1a96`）：围绕 `newReplayBuffer` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-204-ev-2',
      path: 'components/execd/pkg/runtime/replay_buffer_test.go',
      symbol: 'requireReplayBytes',
      lines: [34, 62],
      role: '测试 82d1a96（`82d1a96`）：围绕 `requireReplayBytes` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '终端重连的输出环，如何延迟分配又不改回放位置？',
      body: [
        '本轮复核默认分支改动。建议验收：先写短输出再写超容量块，比较绕回以前的按需增长和绕回后的偏移及可见后缀。',
        '从固定提交（`82d1a96`）源码可以看到，实现侧在 `components/execd/pkg/runtime/replay_buffer.go`（`newReplayBuffer`）明确收口了这一边界，并由 `components/execd/pkg/runtime/replay_buffer_test.go` 中的 `requireReplayBytes` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅测试缓冲区，不证明远程 PTY 重连端到端。',
      ],
      evidence: ['t-204-ev-1', 't-204-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `82d1a96` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅测试缓冲区，不证明远程 PTY 重连端到端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `82d1a96` 的 `replay_buffer.go` 与 `replay_buffer_test.go`：本轮复核默认分支改动。建议验收：先写短输出再写超容量块，比较绕回以前的按需增长和绕回后的偏移及可见后缀。',
    assertion: '实现路径（`newReplayBuffer`）与对照用例（`requireReplayBytes`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `82d1a96` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅测试缓冲区，不证明远程 PTY 重连端到端。',
  },
  invariants: [
    '围绕 `newReplayBuffer` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅测试缓冲区，不证明远程 PTY 重连端到端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-204 (82d1a96)',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/82d1a962d2ebbd95141a9a047fc394bdb6546bf4',
      change: '【T-204 首次建立】拆解 OpenSandbox「终端重连的输出环，如何延迟分配又不改回放位置？」的固定提交实现与对照测试边界（静态核验）。',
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
