import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-runtime-caller-identity',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '09964b920025dc6e7bf905bf986ef21e512d5fef',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '同一个 Agent graph 执行两次，工具该凭谁的身份读写？',
  subtitle: '区分运行调用者、存储桶和后端支持的隔离范围',
  domain: '权限与审批',
  mechanisms: ['身份绑定', '数据隔离', '版本校验'],
  scenarios: ['限制操作权限', '记忆过期或串用'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '一次本地匿名运行和一次名为 default 的已认证运行都可能落到 default 存储桶。DeerFlow 另外记录当前调用者的身份与匿名性，避免把两者在任务查询、取消和记忆管理中合为一个主体。',
  keyFindings: [
    "SDK 嵌套执行可携带存储 owner，但 host 用户对象和认证证明只有与该 owner 一致时才保留。",
    "MCP 任务在 `limit` 之前按匿名性过滤，查询详情和取消受同样的范围约束。",
    "具名 Agent 的记忆写入需要后端明示支持该范围，通用存储桶可用也不授权本次降级写入。"
  ],
  sourceFiles: [
    {
      id: 'sdk-entry',
      path: 'backend/packages/harness/deerflow/client.py',
      symbol: 'bind_embedded_user',
      lines: [1001, 1017],
      role: '每次推进 SDK 流时恢复最初捕获的调用者',
    },
    {
      id: 'bind',
      path: 'backend/packages/harness/deerflow/runtime/user_context.py',
      symbol: 'bind_embedded_user',
      lines: [
        77,
        116
      ],
      role: '绑定 owner 与认证证明并复原请求变量'
    },
    {
      id: 'owner',
      path: 'backend/packages/harness/deerflow/runtime/user_context.py',
      symbol: 'resolve_runtime_owner',
      lines: [
        209,
        268
      ],
      role: '计算调用者与存储回退的实际边界'
    },
    {
      id: 'query',
      path: 'backend/tests/test_background_task_status_filter.py',
      symbol: 'test_task_caller_filters_before_limit_and_cancel',
      lines: [
        74,
        99
      ],
      role: '比较匿名和认证共桶时的列举、详情、取消'
    },
    {
      id: 'scope',
      path: 'backend/packages/harness/deerflow/agents/memory/tools.py',
      symbol: '_agent_scope_error',
      lines: [
        31,
        53
      ],
      role: '解析并要求后端明示 Agent 级能力',
      commitSha: '8bbf3584063eb49928a38cf46690c7509328ddff'
    },
    {
      id: 'add',
      path: 'backend/packages/harness/deerflow/agents/memory/tools.py',
      symbol: 'memory_add_tool',
      lines: [
        127,
        199
      ],
      role: '能力检查早于去重读与 create_fact',
      commitSha: '8bbf3584063eb49928a38cf46690c7509328ddff'
    },
    {
      id: 'mock',
      path: 'backend/tests/test_memory_tools.py',
      symbol: 'test_rejects_unsupported_agent_scope_before_touching_backend',
      lines: [
        318,
        365
      ],
      role: 'HTTP 零请求和预查降级的回归断言',
      commitSha: '8bbf3584063eb49928a38cf46690c7509328ddff'
    },
    {
      id: "destination-id",
      path: "backend/packages/harness/deerflow/mcp/task_tool_caller.py",
      symbol: "deployment_destination_digest",
      lines: [
        100,
        115
      ],
      role: "运行凭据前固定实际连接目标",
      commitSha: "e4141cfab8969e857875701746d2d299775a2e44"
    },
    {
      id: "task-submit",
      path: "backend/packages/harness/deerflow/mcp/tasks/ordinary.py",
      symbol: "destination_digest",
      lines: [
        226,
        265
      ],
      role: "提交时持久化普通部署任务的目标",
      commitSha: "e4141cfab8969e857875701746d2d299775a2e44"
    },
    {
      id: "task-control",
      path: "backend/packages/harness/deerflow/mcp/tasks/ordinary.py",
      symbol: "_call_control_tool",
      lines: [
        267,
        304
      ],
      role: "状态和取消前检查既有目的地",
      commitSha: "e4141cfab8969e857875701746d2d299775a2e44"
    },
    {
      id: "task-restart",
      path: "backend/tests/test_mcp_task_tool_wrapping.py",
      symbol: "test_recovered_tasks_only_control_the_original_destination",
      lines: [
        236,
        320
      ],
      role: "重启、连接变化及授权轮换",
      commitSha: "e4141cfab8969e857875701746d2d299775a2e44"
    }
  ],
  sections: [
    {
      heading: '先确定调用者，再确定文件路径',
      body: [
        "在 09964b92 中，宿主可能把一次 SDK 流暂停在两次迭代之间，换了当前用户才继续。SDK 在首次推进前捕获调用者和认证证明，每次迭代暂时恢复它们，交还控制时退出绑定。工具优先解析服务端身份，再检查运行上下文和作用域中的用户。显式给出空 `user_id` 时，会跳过对作用域用户的回退，存储仍可使用 `default`，授权 owner 保留为空。",
        "嵌入执行的绑定器只在 host 用户匹配 owner 时保留该对象，独立检查认证证明。退出作用域后按 token 复原先前变量。仓库测试故意把匿名与认证 default 任务放入同一 thread 和存储桶，`limit=1` 仍先找到本方最新一条，另一方的任务详情和取消请求都不可见。"
      ],
      evidence: [
        "sdk-entry",
        "bind",
        "owner",
        "query"
      ]
    },
    {
      heading: '后端也得认识当前 Agent 的写入范围',
      body: [
        "在 8bbf3584 的记忆工具里，research Agent 触发写记忆时，范围由运行时的 `agent_name` 与存储用户组成。后端如果没有明确声明 `supports_agent_scoped_management is True`，该调用先报不支持，连预查旧条目的请求也不发。整数 1 同样不满足条件。",
        "通过范围检查后，去重预查遇到 `NotImplementedError` 可以交给后端写入实现处理。读失败如果是普通异常，工具返回错误并停止写入。测试用假的 Honcho HTTP transport 确认没有请求发出，并用 mock 对照不支持读取与读取抛错两种结果。"
      ],
      evidence: [
        "scope",
        "add",
        "mock"
      ]
    },
    {
      heading: "恢复已提交的 MCP 任务时校验目的地",
      body: [
        "重启后 `tickets` 可以仍叫 `tickets`，但名字相同不能证明 task ID 属于新配置下的服务。`e4141cfa` 的普通部署调用在提交时由 driver 从当前启用的连接构造目的地摘要，并写入 `driver_data`。HTTP/SSE 与 stdio 各按自己的连接表示；凭据或每次调用 header 在目的地判断之后补入。恢复 poll/cancel 之前先比较已存和当前的目的地，旧任务没有足够绑定时也不从今天的名字推测。个人连接和 agent grant 有自己的授权核对路径。",
        "集成夹具用实际 SQLite 保存 task，关掉旧连接池并换配置。URL、transport、stdio 参数变更或目标不可验证时，不对替换端点发 poll/cancel。仅轮换同目的地的授权 header 时允许恢复，测试捕获两种控制调用的真实新 header。"
      ],
      evidence: [
        "destination-id",
        "task-submit",
        "task-control",
        "task-restart"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12.31",
      ref: "e4141cfa",
      url: "https://github.com/bytedance/deer-flow/commit/e4141cfab8969e857875701746d2d299775a2e44",
      change: "普通部署任务持久保存提交目的地，重启后先核对目标再 poll 或 cancel。"
    }
  ],
  verification: {
    input: "让一组匿名任务和一组认证任务共享 default 存储范围，再让具名 Agent 请求通过不支持该范围的后端写记忆。 此次还核对 SQLite 恢复既有 MCP task，分别变化 URL、transport、stdio 命令或仅轮换当前目标的凭据。",
    assertion: "列表限额与详情、取消都遵守 caller 范围；后端未声明范围时零读写，只有未实现预查可以继续。 此次还核对替换目的地零控制调用；同目标的 poll 与 cancel 使用新凭据。",
    result: "静态核对固定版本的实现和回归断言，未运行上游测试。",
    limit: "只涉及公开测试的假 MCP 连接和模拟凭据。普通部署与个人、agent grant 分别有边界。",
  },
  invariants: [
    "文件或记忆路径允许默认用户，面向权限的 owner 仍可为空。",
    "具名 Agent 范围的记忆写入能力判定发生在向后端发请求之前。"
  ],
  engineeringChecklist: [
    "构造认证 default 和匿名 default 的同线程数据，再查 limit=1 和异方取消。",
    "用 FakeTransport 记录作用域不支持时是否仍有请求。",
    "分别让预查询抛 NotImplementedError 和普通异常，检查写入计数。",
    "同名部署重启时分别改目标和旋转凭据，检查持久 task 的实际控制调用。"
  ]
} satisfies SourceTeardown;
