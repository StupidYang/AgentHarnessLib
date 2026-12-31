import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-manager-recovery-references',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c10b742244d55a87145e6eb8ef13dbc62fe309fc',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'AgentTeams Manager 私聊中断后，恢复引用什么时候才清掉？',
  subtitle: '拆解 `agentteams_receipts.py`：为什么中断重开必须保住持久化恢复引用，直到明确停止或同房间认证终态回执落地才清除。',
  domain: '会话与持久化',
  mechanisms: ['检查点', '断点恢复', '身份绑定'],
  scenarios: ['运行中断后继续', '消息投递失败'],
  difficulty: '专家',
  readMinutes: 6,
  oneLiner:
    'Manager 在 Matrix 私聊回合中途被中断并重新打开时，持久化的恢复引用（`start_direct` / `pending_direct`）不会因进程重启而丢失；只有收到明确的停止信号，或落盘了同房间认证的终态完成回执（`finish_direct`），才会清掉该引用。需严格区分本地持久化回执与“Matrix 已送达或用户已读”。',
  keyFindings: [
    '`shared/lib/agentteams_receipts.py` 中的 `Receipts` 将直连回合的启动（`start_direct`）、待恢复查询（`pending_direct`）与结束清理（`finish_direct`）持久化在本地 SQLite 回执库中，并在每次事务后关闭连接，避免重开丢状态。',
    '单测 `test_manager_interruption_survives_reopen_until_final_or_explicit_stop` 对照了三条路径：中断后重开（恢复引用仍在）、明确停止（清除引用）、同房间认证终态完成（清除引用），跨房间或未认证事件不能提前清掉待恢复引用。',
    '队列占位与正文声明都不是已读证据（`test_queue_and_body_claims_are_not_read_evidence`），本地回执表只证明本地控制面已记录状态，不等同于远端投递成功或用户已读。',
    '确认结果可以先暂存，但仍需有权结算的环节关闭当前操作栅栏。',
    '旧操作长期未确认后，恢复入口可以允许独立工作，同时拒绝按同一实参重做旧动作。',
  ],
  sourceFiles: [
    {
      id: 'agentteams-receipts-direct',
      path: 'shared/lib/agentteams_receipts.py',
      symbol: 'start_direct',
      lines: [47, 82],
      role: '持久化 Manager 私聊回合的启动（`start_direct`）、待恢复引用查询（`pending_direct`）与终态清除（`finish_direct`）。',
    },
    {
      id: 'test-agentteams-receipts-direct',
      path: 'tests/test_harness_session_receipts.py',
      symbol: 'test_manager_interruption_survives_reopen_until_final_or_explicit_stop',
      lines: [31, 104],
      role: '对照中断后重开、明确停止、同房间认证终态完成三条路径，验证恢复引用的保留与清除时机。',
    },
    {
      id: 'agentteams-checkpoint-unreadable',
      commitSha: 'a8761957a0928618c5dc414beb64b8c298d070bc',
      path: 'shared/lib/task_recovery.py',
      symbol: 'RecoveryUnavailable',
      lines: [88, 115],
      role: '演进（T-114-E1）：恢复检查点写入收到空或不可解析响应时抛出 `RecoveryUnavailable` 并要求先只读确认当前 Task 状态，禁止盲目重做可能已成功的写操作。',
    },
    {
      id: 'test-agentteams-checkpoint-unreadable',
      commitSha: 'a8761957a0928618c5dc414beb64b8c298d070bc',
      path: 'tests/test_task_recovery.py',
      symbol: 'test_metadata_retry_preserves_execution_fences_and_is_bounded',
      lines: [386, 468],
      role: '对照结构化冲突重试与执行栅栏保留、旧容器/已取消任务拒写，以及回复上传先于检查点与事务复用。',
    },
    {
      id: 'staged-tool-return',
      path: 'shared/lib/task_recovery.py',
      commitSha: '81b31e0b4672e6f9950ac7ba71fd5e1ef09f57db',
      symbol: 'stage_tools',
      lines: [233, 258],
      role: '保存返回证据与 checkpoint 结算的边界',
    },
    {
      id: 'staged-tool-test',
      path: 'tests/test_task_operation.py',
      commitSha: '81b31e0b4672e6f9950ac7ba71fd5e1ef09f57db',
      symbol: 'test_staged_confirmed_return_alone_does_not_admit_and_claim_settles_it_once',
      lines: [95, 118],
      role: '领回任务时集中结算已有证据',
    },
    {
      id: 'interrupted-operation',
      path: 'shared/lib/task_recovery.py',
      commitSha: '89d01b83df50fee09a8e9956ded2ef306e250458',
      symbol: 'resume_interrupted',
      lines: [138, 190],
      role: '认领时判断暂存返回、不确定执行和剩余核验预算',
    },
    {
      id: 'repeat-filter',
      path: 'shared/lib/task_recovery.py',
      commitSha: '89d01b83df50fee09a8e9956ded2ef306e250458',
      symbol: 'interrupted_operation',
      lines: [263, 291],
      role: '按既有工具与实参限制重做',
    },
    {
      id: 'unknown-operation',
      path: 'shared/lib/task_operation.py',
      commitSha: '89d01b83df50fee09a8e9956ded2ef306e250458',
      symbol: 'admitted_calls',
      lines: [39, 78],
      role: '不确定旧操作仍需相匹配的已放行清单',
    },
    {
      id: 'interrupted-test',
      path: 'tests/test_task_operation.py',
      commitSha: '89d01b83df50fee09a8e9956ded2ef306e250458',
      symbol: 'test_resume_independent_work_keeps_uncertainty_and_prevents_repeat',
      lines: [120, 175],
      role: '独立行动、同动作被拒、只读和混合批次对照',
    },
  ],
  sections: [
    {
      heading: '中断后重开、明确停止与最终完成的三条路径',
      body: [
        '在多 Agent 协作控制面里，Manager 正在处理一条私聊请求时如果进程崩溃或连接中断，重新拉起后必须知道“刚才做到哪条事件了”。`Receipts.start_direct(agent, room, event, sender)` 把待处理私聊引用持久化到 SQLite；即便重启后重新打开回执库，`pending_direct(agent)` 仍能读出这条未结清的恢复引用。',
        '只有两条路径会清掉该引用：一是收到显式停止指令，二是写下同房间认证的终态完成回执（`finish_direct`）。如果只是消息入了队列、或者正文里自称“已完成”，控制面绝不把它当成终态或用户已读证据（见 `test_manager_completion_requires_a_same_room_authenticated_terminal_receipt` 与 `test_queue_and_body_claims_are_not_read_evidence`）。',
      ],
      evidence: ['agentteams-receipts-direct', 'test-agentteams-receipts-direct'],
      callout: {
        type: 'warning',
        title: '边界说明',
        content:
          '本地持久化回执只代表本机控制面完成状态登记，不构成 Matrix 服务器已投递或终端用户已读的证明。',
      },
    },
    {
      heading: '恢复检查点的写入没有返回可核实的结果',
      body: [
        '写恢复检查点时最危险的故障不是明确返回 4xx/5xx，而是“服务端可能已经提交成功，但响应在传输中变成空包或不可解析文本”。提交 `a8761957` 在 `shared/lib/task_recovery.py`（L88-115）中明确区分了不确定写结果：一旦检查点响应不可读或连接断开，直接抛出 `RecoveryUnavailable` 并提示调用方先只读查询当前 Task 状态，而不是把写请求原地重发一遍。',
        '上游单测 `tests/test_task_recovery.py`（L386-468）进一步验证了有界结构化冲突重试、执行栅栏防旧容器写入、取消/改派任务拒写，以及仅在只读确认已存在或可复用原事务时避免重复写；边界在于并非所有外部后端都提供可只读确认的状态接口。',
      ],
      evidence: ['agentteams-checkpoint-unreadable', 'test-agentteams-checkpoint-unreadable'],
    },
    {
      heading: '返回已落盘，正式回执还没写',
      body: [
        '工具已经确认返回时可以先暂存可核对的结果与产物。仅查到暂存结果时，任务仍处于 `needs_verification`，正常继续执行会被拦下。新执行者认领后，用当前操作、已放行调用和结果字节核验，再把回执写入 checkpoint、重新变为 active。测试断言只有 begin 与 verified 两次写入，工具体没有再次被调用。',
      ],
      evidence: ['staged-tool-return', 'staged-tool-test'],
    },
    {
      heading: '当旧动作确实无法确认时继续独立行动',
      body: [
        '后一个版本允许耗尽特定核验路径的任务携带 `interrupted_operation` 继续工作。一个旧动作换新 tool call ID 后用同一工具和实参重发，仍会被拒。改为独立的 inspect 操作则可放行。认领还分别检查迟到的已确认返回，以及只有只读调用的未知批次；夹具里的混合批次与缺证场景继续留在核验状态。',
      ],
      evidence: ['interrupted-operation', 'repeat-filter', 'unknown-operation', 'interrupted-test'],
    },
  ],
  verification: {
    input: "基准对照中断重开、明确停止和同房间认证终态。续版以响应未确认、结果已暂存、认领核验和被中断批次分别驱动追加回执。",
    assertion: "基准中断重开保留 pending_direct 引用，明确停止或同房间认证回执才清除。暂存维持 needs_verification，认领核验后才变 active，工具体不重跑；同动作换 call ID 仍拦截，独立 inspect 可以放行。",
    result: "基准 c10b7422 已静态核对，原引用曾通过 npm run check:sources；续版静态核对持久状态和工具放行回归。",
    limit: "未运行 pytest，也未接入真实 Matrix 或对象存储。仿真迟到回包不能证明外部副作用已经发生。",
    command: "# c10b7422 · 在上游仓库根目录运行\npytest -q tests/test_harness_session_receipts.py",
  },
  invariants: [
    'Manager 私聊中断后重开必须保留 `pending_direct` 恢复引用，直到显式停止或同房间认证终态回执落盘才清除。',
    '本地 SQLite 回执登记不等同于 Matrix 远端投递成功或用户已读。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'c10b742',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/c10b742244d55a87145e6eb8ef13dbc62fe309fc',
      change: '【T-114 首次建立】拆解 Manager 私聊中断后的持久化恢复引用生命周期与同房间终态清除边界（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: 'a876195',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/a8761957a0928618c5dc414beb64b8c298d070bc',
      change: '【T-114-E1 演进】`shared/lib/task_recovery.py` 在恢复检查点响应不可读时抛出 `RecoveryUnavailable` 要求先只读确认当前 Task，避免盲目重做可能已提交的写操作（静态核验）。',
    },
    {
      date: '2026.12.31',
      ref: '81b31e0b',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/81b31e0b4672e6f9950ac7ba71fd5e1ef09f57db',
      change: '补充工具结果先落盘后结算的接手路径。',
    },
    {
      date: '2026.12.31',
      ref: '89d01b83',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/89d01b83df50fee09a8e9956ded2ef306e250458',
      change: '补充耗尽确认路径后保留中断证据、继续独立工作与拒绝重复执行。',
    },
  ],
  engineeringChecklist: [
    '把“本地控制面已记录终态”和“远端消息渠道已送达/用户已读”拆成两张状态表，禁止互相替代。',
    '对中断重开、显式停止、跨房间伪造终态三条路径分别写回归测试，验证恢复引用的清除条件。',
    '让工具结果落盘但回执写失败，核对接手时不用重跑工具。',
    '将同实参换调用 ID 与换成独立检查动作放在同一个恢复用例里。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
