import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-handoff-retry-identity',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'subagent',
  commitSha: '8921960aac470bbcbb42938c7acd6514347e324e',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'AgentTeams 失败派单重试，怎样保证仍针对原任务？',
  subtitle: '用 403、409 和 202 分辨权限、身份冲突与成功受理',
  domain: '多智能体协作',
  mechanisms: ['任务交接', '身份绑定', '重试与退避'],
  scenarios: ['子任务协作异常', '消息投递失败'],
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '同一任务可能派发多次。重试需要对上原尝试标识，还要检查任务此刻是否仍然允许重新派发。',
  keyFindings: [
    '`cmd/agt/task_retry_handoff_cmd.go`（`8921960a` L13-35）强制要求合法的 `<main-task-id>` 与以 `matrix:$` 开头的 `--attempt`（来自 `task.notifications.handoff.retryNativeId`），请求固定指向 `/api/v1/tasks/<taskId>/retry-handoff`，在入口层就阻止无身份盲目重试。',
    '`internal/server/task_handoff_retry_test.go`（`TestFailedHandoffCanRetryOnlyTheSameUnplannedTask`）对照了同一未计划任务与任务已规划后的重试：只有针对同一未计划任务的精确失败尝试才允许放行，任务一旦进入已规划态即拒绝重试。',
    '该机制关注 CLI 到控制面服务端的任务身份与状态检查，不把下游网关或模型路由层的问题一并归因于此。',
  ],
  sourceFiles: [
    {
      id: 'agentteams-retry-handoff-cli',
      path: 'agentteams-controller/cmd/agt/task_retry_handoff_cmd.go',
      symbol: 'taskRetryHandoffCmd',
      lines: [13, 35],
      role: 'CLI 重试命令：校验 `taskIdentifier` 与 `matrix:$` 前缀的 `--attempt`，向 `/api/v1/tasks/<id>/retry-handoff` 发起定向重试。',
    },
    {
      id: 'test-agentteams-retry-handoff',
      path: 'agentteams-controller/internal/server/task_handoff_retry_test.go',
      symbol: 'TestFailedHandoffCanRetryOnlyTheSameUnplannedTask',
      lines: [15, 115],
      role: '服务端对照测试：验证仅同一未计划任务的精确失败派单可重试，任务已规划后拒绝重试。',
    },
  ],
  sections: [
    {
      heading: '重试要认准哪几个身份？',
      body: [
        '派单失败后先保存服务端返回的 `retryNativeId`。上游示例是 `matrix:$first`。单独保存标题或任务号，无法说明希望重试的是哪一次。',
        '测试让 TeamLeader 持正确 ID 请求，得到 403。换管理员但提交 `matrix:$wrong`，得到 409。允许重试时，管理员使用原 ID 得到 202，记录里的事件和任务保持不变，重放计数变成 1。',
        '若任务已进入规划阶段，即使管理员持有原 ID，也会遇到冲突。202 只能说明请求已受理。',
      ],
      evidence: ['agentteams-retry-handoff-cli', 'test-agentteams-retry-handoff'],
    },
  ],
  verification: {
    input: '固定提交 `8921960a` 的 `task_retry_handoff_cmd.go` 与 `task_handoff_retry_test.go`：对照同一未计划任务与任务已规划后的重试请求。',
    assertion: '仅携带合法 task ID 与精确 `matrix:$` 尝试 ID 且任务尚未规划时放行重试；任务已规划后拒绝。',
    result: '本机未安装 Go 工具链，未执行 `go test`；结论基于固定提交 `8921960a` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 `go test`，未涉及网关模型路由或真实 Matrix 服务器投递。',
    command: '在 AgentTeams/agentteams-controller 目录安装 Go 后运行：go test ./internal/server -run TestFailedHandoffCanRetryOnlyTheSameUnplannedTask',
  },
  invariants: [
    '失败派单重试必须绑定精确 `<main-task-id>` 与 `retryNativeId`（`matrix:$`），禁止无身份重发。',
    '服务端仅对仍处于未计划状态的同一任务放行派单重试，已规划任务必须拒绝。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '8921960',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/8921960aac470bbcbb42938c7acd6514347e324e',
      change: '【T-109 首次建立】拆解 AgentTeams 失败派单重试的 CLI 参数与服务端未计划任务身份校验（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 8921960a',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/8921960aac470bbcbb42938c7acd6514347e324e',
      change: '补入同一任务下错误尝试 ID、错误角色与成功受理的对照。',
    },
  ],
  engineeringChecklist: [
    '为人工/CLI 重试入口强制绑定业务对象 ID 与具体失败尝试 ID，拒绝只传“重试上一条”。',
    '服务端在执行重试前检查前置状态（如未规划），对已推进到后续阶段的对象返回明确拒绝。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
