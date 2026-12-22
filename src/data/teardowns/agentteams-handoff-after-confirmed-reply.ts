import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-handoff-after-confirmed-reply',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'subagent',
  commitSha: '17f9571c6cbb13e562a0a73059b49ba63bf207d9',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'AgentTeams：作者回复尚未确认送达，恢复后该不该先发下一棒？',
  subtitle: '拆解 `task_handoff.go` 与 `task_handoff_test.go`（17f9571）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '作者回复尚未确认送达，恢复后该不该先发下一棒？ 本轮复核默认分支改动。建议验收：让回复持久化和发布确认分开到达，恢复前后核等待边界，确认后才派发。',
  keyFindings: [
    '核心实现位于 `agentteams-controller/internal/server/task_handoff.go`（`17f9571` L13-48，符号 `taskHandoffOf`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `agentteams-controller/internal/server/task_handoff_test.go`（`17f9571` L363-392，符号 `TestTaskHandoffWaitsForPublishedReplyAcrossRecovery`），覆盖最小验收条件与关键反例。',
    '适用边界：只测固定服务路径。',
  ],
  sourceFiles: [
    {
      id: 't-264-ev-1',
      path: 'agentteams-controller/internal/server/task_handoff.go',
      symbol: 'taskHandoffOf',
      lines: [13, 48],
      role: '实现 17f9571（`17f9571`）：围绕 `taskHandoffOf` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-264-ev-2',
      path: 'agentteams-controller/internal/server/task_handoff_test.go',
      symbol: 'TestTaskHandoffWaitsForPublishedReplyAcrossRecovery',
      lines: [363, 392],
      role: '测试 17f9571（`17f9571`）：围绕 `TestTaskHandoffWaitsForPublishedReplyAcrossRecovery` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '作者回复尚未确认送达，恢复后该不该先发下一棒？',
      body: [
        '本轮复核默认分支改动。建议验收：让回复持久化和发布确认分开到达，恢复前后核等待边界，确认后才派发。',
        '从固定提交（`17f9571`）源码可以看到，实现侧在 `agentteams-controller/internal/server/task_handoff.go`（`taskHandoffOf`）明确收口了这一边界，并由 `agentteams-controller/internal/server/task_handoff_test.go` 中的 `TestTaskHandoffWaitsForPublishedReplyAcrossRecovery` 提供确定性对照测试。在工程落地时务必注意其适用范围：只测固定服务路径。',
      ],
      evidence: ['t-264-ev-1', 't-264-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `17f9571` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只测固定服务路径。',
      },
    },
  ],
  verification: {
    input: '固定提交 `17f9571` 的 `task_handoff.go` 与 `task_handoff_test.go`：本轮复核默认分支改动。建议验收：让回复持久化和发布确认分开到达，恢复前后核等待边界，确认后才派发。',
    assertion: '实现路径（`taskHandoffOf`）与对照用例（`TestTaskHandoffWaitsForPublishedReplyAcrossRecovery`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `17f9571` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只测固定服务路径。',
  },
  invariants: [
    '围绕 `taskHandoffOf` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只测固定服务路径。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-264 (17f9571)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/17f9571c6cbb13e562a0a73059b49ba63bf207d9',
      change: '【T-264 首次建立】拆解 AgentTeams「作者回复尚未确认送达，恢复后该不该先发下一棒？」的固定提交实现与对照测试边界（静态核验）。',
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
