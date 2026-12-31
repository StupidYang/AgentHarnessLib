import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-shared-mcp-refresh-cancellation',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'd6ca62b70695162439704a87f40e581da43cab0f',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '一轮 MCP 工具被取消，正在轮换的共享凭据怎样落库？',
  subtitle: '把本轮工具的取消与已经发出的 OAuth 刷新分离',
  domain: 'MCP与外部协议',
  mechanisms: ['锁与租约', '取消传播', '版本校验'],
  scenarios: ['用户中途打断', '工具不可用'],
  difficulty: '专家',
  readMinutes: 4,
  oneLiner: '副本 A 刷新凭据时，服务刚消费旧凭据，用户正好取消工具调用。若 A 立即退出，副本 B 仍可能读到旧值。DeerFlow 等换取、保存和续租收尾后才重新抛出取消。',
  keyFindings: [
    "同进程多个等待者共享完成 Future，取消单个 waiter 不取消其他人的刷新信号。",
    "刷新结果的写回在同一个共享租约和版本条件下完成；瞬时失败可在原租约重试保存。",
    "若仍漏写，当前 manager 暂存所轮换的信息，只在存储版本匹配时补写；存续进程仍是恢复条件。"
  ],
  sourceFiles: [
    {
      id: 'wait',
      path: 'backend/packages/harness/deerflow/mcp/oauth.py',
      symbol: 'get_authorization_header',
      lines: [
        165,
        202
      ],
      role: '进程内共享 completion 的取消边界'
    },
    {
      id: 'claim',
      path: 'backend/packages/harness/deerflow/mcp/oauth.py',
      symbol: '_refresh_shared',
      lines: [
        216,
        273
      ],
      role: '跨副本版本检查、租约和排干边界'
    },
    {
      id: 'rotate-test',
      path: 'backend/tests/test_mcp_oauth_token_store.py',
      symbol: 'test_cancelled_tool_call_preserves_the_shared_rotation',
      lines: [
        308,
        350
      ],
      role: '模拟轮换期间取消后跨副本延续'
    },
    {
      id: 'save',
      path: 'backend/packages/harness/deerflow/mcp/oauth.py',
      symbol: '_refresh_claimed',
      lines: [
        275,
        325
      ],
      role: '写回、原租约重试与进程内待补写'
    },
    {
      id: 'recover',
      path: 'backend/packages/harness/deerflow/mcp/oauth.py',
      symbol: '_retry_unsaved_rotation',
      lines: [
        327,
        372
      ],
      role: '按版本和节流重试待保存状态'
    },
    {
      id: 'discovery',
      path: 'backend/tests/test_mcp_oauth_token_store.py',
      symbol: 'test_cancelled_discovery_retries_a_missed_write_before_manager_replacement',
      lines: [
        353,
        390
      ],
      role: '发现取消时换 manager 前同租约写回'
    }
  ],
  sections: [
    {
      heading: '先区分等待者与已经取得刷新租约的执行者',
      body: [
        "同进程只让一个调用负责刷新，其他调用围绕共享 Future 等待。等待者取消可以退出，Future 通过 shield 仍由负责人推进。跨进程先查存储，已有副本持有可用 access token 时直接复用；只有拿到带版本条件的租约才启动换取。",
        "刷新请求和写回由 `await_drained` 包住。租约保活运行到这段工作退出，结束后等待保活自身收尾。测试让假的 token endpoint 先接受 refresh-0，再取消工具任务，工具 handler 保持零调用，而另一个副本后续使用共享存储中的 refresh-1。"
      ],
      evidence: [
        "wait",
        "claim",
        "rotate-test"
      ]
    },
    {
      heading: '只重试写回，避免再次消费旧凭据',
      body: [
        "若 `store.save` 遇到暂时不可用，管理器用原租约再写一次，工具请求仍被取消。第二次也失败时释放租约并在同一 manager 保存新 token 与原版本，这能让后续查询在冷却间隔后补写。共享行版本如果已经被副本推进，就舍弃本地待补写。",
        "测试故意让两次写回都失败，先断言共享行缺少刷新凭据，再由同一 manager 的后续查询补写。行版本变为 1，租约被清除。随后让新的副本刷新，假服务记录 refresh-0、refresh-1。工具发现使用的 manager 可能被丢弃，另一个夹具只让首次保存失败，验证第二次保存复用了同一租约。"
      ],
      evidence: [
        "save",
        "recover",
        "discovery"
      ]
    }
  ],
  verification: {
    input: '仅使用合成 endpoint 和 SQLite，服务消费 refresh-0 后取消调用。分别让写回成功、失败一次或失败两次。',
    assertion: '工具不执行；能保存的路径清空租约。两次失败后同一 manager 后续补写，另一副本之后以 refresh-1 刷新，不再传 refresh-0。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '进程内暂存不能跨突然退出，未验证真实授权商重试合约、真实凭据或网络延迟。',
    command: 'uv run pytest tests/test_mcp_oauth_token_store.py -k \'cancelled_tool_call or cancelled_discovery\''
  },
  invariants: [
    "负责人的请求结束必须覆盖共享刷新租约和写回。",
    "重试持久化不重跑 OAuth 换取请求。"
  ],
  engineeringChecklist: [
    "假 endpoint 记录收到的 refresh token 序列，并在服务端轮换后设置取消点。",
    "让存储失败两次，先检查调用结束后的共享行，再验证同 manager 能补写、异副本能续链。"
  ]
} satisfies SourceTeardown;
