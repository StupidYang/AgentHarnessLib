import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'opensandbox-snapshot-source-retry',
  repo: 'opensandbox-group/OpenSandbox',
  repoUrl: 'https://github.com/opensandbox-group/OpenSandbox',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: 'b88865b67d863b152f57178f58843b7acf1adf1c',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenSandbox：暂时取不到快照源，下一次 reconciliation 怎么处理？',
  subtitle: '拆解 `sandboxsnapshot_lifecycle.go` 与 `sandboxsnapshot_controller_test.go`（b88865b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '暂时取不到快照源，下一次 reconciliation 怎么处理？ 本轮复核默认分支改动。建议验收：源一时不可用后恢复，核不是立即永久失败，永久或超预算作对照。',
  keyFindings: [
    '核心实现位于 `kubernetes/internal/controller/sandboxsnapshot_lifecycle.go`（`b88865b` L69-173，符号 `handleCommitting`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `kubernetes/internal/controller/sandboxsnapshot_controller_test.go`（`b88865b` L40-75，符号 `newTestSnapshotReconciler`），覆盖最小验收条件与关键反例。',
    '适用边界：不测实际集群。',
  ],
  sourceFiles: [
    {
      id: 't-256-ev-1',
      path: 'kubernetes/internal/controller/sandboxsnapshot_lifecycle.go',
      symbol: 'handleCommitting',
      lines: [69, 173],
      role: '实现 b88865b（`b88865b`）：围绕 `handleCommitting` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-256-ev-2',
      path: 'kubernetes/internal/controller/sandboxsnapshot_controller_test.go',
      symbol: 'newTestSnapshotReconciler',
      lines: [40, 75],
      role: '测试 b88865b（`b88865b`）：围绕 `newTestSnapshotReconciler` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '暂时取不到快照源，下一次 reconciliation 怎么处理？',
      body: [
        '本轮复核默认分支改动。建议验收：源一时不可用后恢复，核不是立即永久失败，永久或超预算作对照。',
        '从固定提交（`b88865b`）源码可以看到，实现侧在 `kubernetes/internal/controller/sandboxsnapshot_lifecycle.go`（`handleCommitting`）明确收口了这一边界，并由 `kubernetes/internal/controller/sandboxsnapshot_controller_test.go` 中的 `newTestSnapshotReconciler` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测实际集群。',
      ],
      evidence: ['t-256-ev-1', 't-256-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b88865b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测实际集群。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b88865b` 的 `sandboxsnapshot_lifecycle.go` 与 `sandboxsnapshot_controller_test.go`：本轮复核默认分支改动。建议验收：源一时不可用后恢复，核不是立即永久失败，永久或超预算作对照。',
    assertion: '实现路径（`handleCommitting`）与对照用例（`newTestSnapshotReconciler`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b88865b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测实际集群。',
  },
  invariants: [
    '围绕 `handleCommitting` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测实际集群。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-256 (b88865b)',
      url: 'https://github.com/opensandbox-group/OpenSandbox/commit/b88865b67d863b152f57178f58843b7acf1adf1c',
      change: '【T-256 首次建立】拆解 OpenSandbox「暂时取不到快照源，下一次 reconciliation 怎么处理？」的固定提交实现与对照测试边界（静态核验）。',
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
