import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-unpublished-assignment-resume',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'subagent',
  commitSha: '9a4fbd9df7a92a043ba75175d785c34e64981f14',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'AgentTeams：派单记录存在但没发布，恢复时怎样只补没完成的一段？',
  subtitle: '拆解 `task_native_operation.go` 与 `task_native_operation_test.go`（9a4fbd9）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '派单记录存在但没发布，恢复时怎样只补没完成的一段？ 本轮复核默认分支改动。建议验收：对照未发布、曾发布和附件提前超限，核恢复结果以及不重复发布。',
  keyFindings: [
    '核心实现位于 `agentteams-controller/internal/server/task_native_operation.go`（`9a4fbd9` L440-467，符号 `authoritativeTask`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `agentteams-controller/internal/server/task_native_operation_test.go`（`9a4fbd9` L604-633，符号 `TestResumeAfterUnpublishedTaskProbe`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实 Matrix 送达。',
  ],
  sourceFiles: [
    {
      id: 't-232-ev-1',
      path: 'agentteams-controller/internal/server/task_native_operation.go',
      symbol: 'authoritativeTask',
      lines: [440, 467],
      role: '实现 9a4fbd9（`9a4fbd9`）：围绕 `authoritativeTask` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-232-ev-2',
      path: 'agentteams-controller/internal/server/task_native_operation_test.go',
      symbol: 'TestResumeAfterUnpublishedTaskProbe',
      lines: [604, 633],
      role: '测试 9a4fbd9（`9a4fbd9`）：围绕 `TestResumeAfterUnpublishedTaskProbe` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '派单记录存在但没发布，恢复时怎样只补没完成的一段？',
      body: [
        '本轮复核默认分支改动。建议验收：对照未发布、曾发布和附件提前超限，核恢复结果以及不重复发布。',
        '从固定提交（`9a4fbd9`）源码可以看到，实现侧在 `agentteams-controller/internal/server/task_native_operation.go`（`authoritativeTask`）明确收口了这一边界，并由 `agentteams-controller/internal/server/task_native_operation_test.go` 中的 `TestResumeAfterUnpublishedTaskProbe` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实 Matrix 送达。',
      ],
      evidence: ['t-232-ev-1', 't-232-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `9a4fbd9` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实 Matrix 送达。',
      },
    },
  ],
  verification: {
    input: '固定提交 `9a4fbd9` 的 `task_native_operation.go` 与 `task_native_operation_test.go`：本轮复核默认分支改动。建议验收：对照未发布、曾发布和附件提前超限，核恢复结果以及不重复发布。',
    assertion: '实现路径（`authoritativeTask`）与对照用例（`TestResumeAfterUnpublishedTaskProbe`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `9a4fbd9` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实 Matrix 送达。',
  },
  invariants: [
    '围绕 `authoritativeTask` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实 Matrix 送达。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-232 (9a4fbd9)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/9a4fbd9df7a92a043ba75175d785c34e64981f14',
      change: '【T-232 首次建立】拆解 AgentTeams「派单记录存在但没发布，恢复时怎样只补没完成的一段？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
