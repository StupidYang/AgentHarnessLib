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
    }
  ],
  verification: {
    input: '让一组匿名任务和一组认证任务共享 default 存储范围，再让具名 Agent 请求通过不支持该范围的后端写记忆。',
    assertion: '列表限额与详情、取消都遵守 caller 范围；后端未声明范围时零读写，只有未实现预查可以继续。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '两组来源属于不同固定版本。静态测试覆盖 repository 与假 HTTP，本稿未验证部署认证注入和真实记忆服务。'
  },
  invariants: [
    "文件或记忆路径允许默认用户，面向权限的 owner 仍可为空。",
    "具名 Agent 范围的记忆写入能力判定发生在向后端发请求之前。"
  ],
  engineeringChecklist: [
    "构造认证 default 和匿名 default 的同线程数据，再查 limit=1 和异方取消。",
    "用 FakeTransport 记录作用域不支持时是否仍有请求。",
    "分别让预查询抛 NotImplementedError 和普通异常，检查写入计数。"
  ]
} satisfies SourceTeardown;
