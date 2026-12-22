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
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    'Manager 在 Matrix 私聊回合中途被中断并重新打开时，持久化的恢复引用（`start_direct` / `pending_direct`）不会因进程重启而丢失；只有收到明确的停止信号，或落盘了同房间认证的终态完成回执（`finish_direct`），才会清掉该引用。需严格区分本地持久化回执与“Matrix 已送达或用户已读”。',
  keyFindings: [
    '`shared/lib/agentteams_receipts.py` 中的 `Receipts` 将直连回合的启动（`start_direct`）、待恢复查询（`pending_direct`）与结束清理（`finish_direct`）持久化在本地 SQLite 回执库中，并在每次事务后关闭连接，避免重开丢状态。',
    '单测 `test_manager_interruption_survives_reopen_until_final_or_explicit_stop` 对照了三条路径：中断后重开（恢复引用仍在）、明确停止（清除引用）、同房间认证终态完成（清除引用），跨房间或未认证事件不能提前清掉待恢复引用。',
    '队列占位与正文声明都不是已读证据（`test_queue_and_body_claims_are_not_read_evidence`），本地回执表只证明本地控制面已记录状态，不等同于远端投递成功或用户已读。',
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
  ],
  verification: {
    input: '固定提交 `c10b7422` 的 `agentteams_receipts.py` 与 `test_harness_session_receipts.py`：对照中断重开、明确停止、同房间认证终态完成三条路径。',
    assertion: '中断重开后 `pending_direct` 保留恢复引用；仅明确停止或同房间认证终态回执才清除引用，队列占位与正文自称不作为已读证据。',
    result: '本轮未在本地安装 AgentTeams 测试环境运行 pytest；结论基于固定提交 `c10b7422` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不覆盖真实 Matrix 服务器投递或客户端已读回执。',
    command: '在 AgentTeams 仓库根目录安装依赖后运行：pytest -q tests/test_harness_session_receipts.py',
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
  ],
  engineeringChecklist: [
    '把“本地控制面已记录终态”和“远端消息渠道已送达/用户已读”拆成两张状态表，禁止互相替代。',
    '对中断重开、显式停止、跨房间伪造终态三条路径分别写回归测试，验证恢复引用的清除条件。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
