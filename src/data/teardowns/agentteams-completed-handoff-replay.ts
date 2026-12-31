import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-completed-handoff-replay',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Go',
  subsystem: 'runtime-protocol',
  commitSha: 'a776bf2268997135d6f2d27bc9af7f3af9550c92',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '切换 Worker 运行时时，完成回执什么时候还能重用',
  subtitle: '查看当前注册运行时，再决定重放旧操作还是带条件发起切换',
  domain: '多智能体协作',
  mechanisms: ['任务交接', '版本校验', '幂等与去重'],
  scenarios: ['子任务协作异常', '运行中断后继续'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: 'AgentTeams CLI 把旧 handoff、实际运行时和目标失败状态合在一次判断里，避免重放已完成的任务来假装发生了新的切换。',
  keyFindings: [
    '隐式重试完成操作时，比对当前注册 Harness 与记录目标的运行时。',
    '同一 Harness 重启后的新实例仍可复用旧回执，换了 Harness 则创建新请求。',
    '申请新请求与是否继承原生模型选择分开判定。',
  ],
  sourceFiles: [
    {
      id: 'earlier',
      path: 'agentteams-controller/cmd/agt/worker_runtime.go',
      commitSha: 'a7bba48f6dad10f7de8d35a805f24ff0c00d7d94',
      symbol: 'TargetFailure',
      lines: [28, 71],
      role: '早期版本按目标和失败状态选请求 ID',
    },
    {
      id: 'condition',
      path: 'agentteams-controller/cmd/agt/worker_runtime_test.go',
      commitSha: 'a7bba48f6dad10f7de8d35a805f24ff0c00d7d94',
      symbol: 'TestWorkerRuntimeHandoffUsesControllerConditionAndStableRequest',
      lines: [13, 96],
      role: '验证 ETag 条件和失败时采用新 ID',
    },
    {
      id: 'identity',
      path: 'agentteams-controller/cmd/agt/worker_runtime.go',
      symbol: 'ActiveStart',
      lines: [41, 90],
      role: '当前注册运行时参与隐式重试',
    },
    {
      id: 'stale-test',
      path: 'agentteams-controller/cmd/agt/worker_runtime_test.go',
      symbol: 'TestSwitchRuntimeCompletedHandoff',
      lines: [98, 145],
      role: '过期记录、同 Harness 重启和显式重放',
    },
    {
      id: 'choice-test',
      path: 'agentteams-controller/cmd/agt/worker_runtime_test.go',
      symbol: 'TestSwitchRuntimePreservesSelectionOnRetry',
      lines: [148, 183],
      role: '验证失败后分别选请求 ID 与模型参数',
    },
  ],
  sections: [
    {
      heading: '当前是 Qwen，旧回执却写着 Codex 已完成',
      body: [
        '早期实现先 GET Worker，再根据同一目标、失败状态和显式 ID 选择请求。若已看到目标失败且用户没指定 ID，就生成新 ID，让 Controller 重新检查。提交携带当前 ETag 的 `If-Match`；无 ETag 时发 `If-None-Match: *`。这个版本会把仍匹配目标的完成记录视作可重用。',
      ],
      evidence: ['earlier', 'condition'],
    },
    {
      heading: '回执有效与模型选项继承分别判定',
      body: [
        '后续实现只有当已注册运行时与记录的目标运行时一致时，才为隐式切换复用完成回执。同一 Codex 进程重启后实例 ID 可以改变；当前若已运行 Qwen，默认发全新的请求且不继承旧 Codex 的模型和 effort。用户显式指定匹配的旧 ID 时仍按对应操作重放。',
        '失败后尝试原目标又是另一种情况。默认新请求 ID，同时沿用旧操作的原生模型选择。测试把失败目标、显式重放及无关 ID 分开断言，能区分重新执行与读取旧结果。',
      ],
      evidence: ['identity', 'stale-test', 'choice-test'],
    },
  ],
  verification: {
    input: '使用两版 HTTP 夹具构造当前与旧目标运行时不同、同一 Harness 实例换代及目标失败。',
    assertion: '检查 POST 的 ETag 条件、request ID、nativeModel 和 nativeEffort。',
    result: '已静态核对版本实现与 HTTP 断言。',
    limit: '未运行 Go 测试，未部署 Controller 或实际切换 Worker。',
  },
  invariants: [
    '比较当前已注册 Harness 的运行时类型，而非要求实例 ID 不变。',
    '目标版本条件、操作身份和执行参数分别在发起端确定。',
  ],
  engineeringChecklist: [
    '用旧完成回执保留、但 Worker 已切换到其他 Harness 的状态回归。',
    '分别断言隐式失败重试与显式读取旧回执的请求体。',
  ],
};

export default teardown;
