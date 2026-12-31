import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-shared-mcp-last-user-close',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "c7f72a7601ef0c4e8be8dc3efd4f2ff7b02c3f4d",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 怎样让最后一个调用者关闭共享 MCP 连接",
  subtitle: "让持有任务进入和退出 FastMCP 客户端",
  domain: 'MCP与外部协议',
  mechanisms: ['资源回收', '并发控制', '身份绑定'],
  scenarios: ['环境启动或退出', '工具不可用'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "两个长寿命任务共用会话。先进入的一方结束后，另一个运行还需连接。",
  keyFindings: [
    "FastMCP 4.1.4 起按任务记客户端进入。",
    "回归让两个持续 worker 轮换开启工具集。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "pydantic_ai_slim/pydantic_ai/mcp.py",
      symbol: "_hold_client",
      lines: [
        2186,
        2240
      ],
      role: "专用任务持有客户端直到最后的退出回调发释放信号"
    },
    {
      id: "e-2-1",
      path: "tests/test_mcp.py",
      symbol: "test_session_closes_after_overlapping_runs_of_long_lived_tasks",
      lines: [
        913,
        935
      ],
      role: "两个长寿命任务轮换开启会话，最后退出才看到连接关闭"
    },
    {
      id: "e-2-2",
      path: "tests/test_mcp.py",
      symbol: "test_session_leaves_a_client_open_for_its_other_users",
      lines: [
        937,
        955
      ],
      role: "工具集退出后验证外部持有该客户端的调用者仍可查询工具"
    }
  ],
  sections: [
    {
      heading: "专门任务持有 `async with`",
      body: [
        "两个并发工具调用借用同一个客户端。第一个调用者先返回时，第二个仍可能在请求工具列表。FastMCP 4.1.4 按任务记录谁进入过客户端，若直接由最后离开的调用任务退出，SDK 可能找不到相应的进入记录。`_hold_client` 单独创建一个长期任务，由它完成同一对 `async with`。最后一位借用者通过退出栈发出释放信号，等待持有任务正常退出，并读取关闭结果。事件循环变化时另走直接退出分支，以免永远等已停的循环。"
      ],
      evidence: [
        "e-1-1"
      ]
    },
    {
      heading: "开启者每轮先关闭",
      body: [
        "测试让两个持久在线的任务交替担任先开启者，每轮控制其先离开。在该任务退出后连接仍在，另一任务退出后才观察到关闭，连续三轮得到同样结果。额外测试在外层先手动进入客户端。工具集都离开后，外层仍能 `list_tools()`，直到外层自己离开才出现断开，说明工具集的最后一次释放只结算自己借用的那一层。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    }
  ],
  verification: {
    input: "两个复用任务交错进出，外加外部持有者。",
    assertion: "首个退出仍相连，最后一个退后释放该份持有。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "进程内连接状态，未测跨循环回退。"
  },
  invariants: [
    "FastMCP 4.1.4 起按任务记客户端进入。",
    "回归让两个持续 worker 轮换开启工具集。"
  ],
  engineeringChecklist: [
    "让启动客户端的 worker 率先退出，另一个仍能调用协议。",
    "轮换启动任务重复重叠，关闭最后一个持有者后检查连接状态及遗留任务。"
  ]
};

export default article;
