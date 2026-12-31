import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-mcp-network-session-liveness',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "3507c80d4158f6bccab3db740eb330ed0e2fb3c8",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "一个 MCP 工具 POST 断了，其他调用能继续吗？",
  subtitle: "MCP v2 按请求失败、共享连接存续与隔离重试预算",
  domain: 'MCP与外部协议',
  mechanisms: ['并发控制', '重试与退避', '敏感信息处理'],
  scenarios: ['工具不可用', '工具回执丢失'],
  difficulty: "进阶",
  readMinutes: 7,
  oneLiner: "共享 MCP 客户端上同时运行两个工具，先挂住第一个 POST，再让第二个读失败。Agents SDK 的测试要求第二个调用报错，第一个仍可继续收到自己的内容。",
  keyFindings: [
    "共享 session 失效与 MCP v2 单请求失败需要分开观测。",
    "允许重试的一般工具可能换隔离 session 发一次，恢复后的新调用仍沿原共享 session。",
    "已经审批的工具不自动走隔离重试，连接错误可能隐藏凭据相关的底层异常引用。"
  ],
  sourceFiles: [
    {
      id: "v2-shared-send",
      path: "src/agents/mcp/server.py",
      symbol: "_redact_mcp_network_error",
      lines: [
        1134,
        1162
      ],
      role: "MCP v2 共享请求与关闭错误的公开边界"
    },
    {
      id: "safe-error",
      path: "src/agents/mcp/server.py",
      symbol: "_redact_mcp_network_error",
      lines: [
        223,
        262
      ],
      role: "识别和删去会携带 HTTP 请求对象的异常引用"
    },
    {
      id: "parallel-test",
      path: "tests/mcp/test_mcp_v2_http.py",
      symbol: "test_v2_overlapping_tool_call_survives_sibling_failure",
      lines: [
        391,
        439
      ],
      role: "失败的 sibling 与仍能返回的 survivor"
    },
    {
      id: "isolation-class",
      path: "src/agents/mcp/server.py",
      symbol: "_should_retry_in_isolated_session",
      lines: [
        584,
        599
      ],
      role: "网络与协议错误的隔离重试判定"
    },
    {
      id: "isolation-run",
      path: "src/agents/mcp/server.py",
      symbol: "_call_tool_with_shared_session",
      lines: [
        3013,
        3078
      ],
      role: "保活当前请求、选择隔离连接的条件"
    },
    {
      id: "approval-no-replay",
      path: "src/agents/mcp/server.py",
      symbol: "allow_isolated_retry",
      lines: [
        3230,
        3265
      ],
      role: "批准状态和次数限制门控"
    },
    {
      id: "request-count",
      path: "tests/mcp/test_mcp_v2_http.py",
      symbol: "test_v2_network_failure_preserves_shared_session",
      lines: [
        442,
        501
      ],
      role: "记录共享连接复用、隔离尝试和异常脱敏"
    }
  ],
  sections: [
    {
      heading: "先让同连接上的 sibling 独立失败",
      body: [
        "MCP v2 的请求经过共享 session 检查后可各自等待；处理被识别的连接关闭错误时，清理底层 HTTP cause、context 和对应 traceback 的引用，保留 MCP 层类别以支持上层分类。重放优先检查原状态是否已过期或 session 是否已更换。",
        "测试让一个工具 POST 暂停，另一个分别遇到读失败、HTTP 503 或取消。另一个失败返回时 survivor 尚未完成；释放闸门才看到 survivor 正常返回 ok。随后独立用例先给共享 session 的 call 注入 ConnectError，再让 list 收到 ReadError。恢复 transport 后，两个操作都能继续使用原 session。"
      ],
      evidence: [
        "v2-shared-send",
        "safe-error",
        "parallel-test"
      ]
    },
    {
      heading: "新调用回到原共享 session，失败调用可能已在隔离连接试过",
      body: [
        "重试路径只在当前 session 仍可用并且错误类型允许时，引出隔离路径；允许预算为零时直接报告失败。已审批调用的失败会写交付未明告警且将错误带回，避免把超时解释成未执行。普通调用即便满足条件，也要区分临时隔离客户端与共享客户端。",
        "测试以 `(客户端编号, 请求标签)` 记录实际尝试。预算为零只见 `(0, first)`，预算为一会再见 `(1, first)`；恢复网络后两组都有 `(0, next)`，后续 list 仍返回 test。测试的错误链和 traceback 局部值也不保留假 HTTP 请求对象。"
      ],
      evidence: [
        "isolation-class",
        "isolation-run",
        "approval-no-replay",
        "request-count"
      ]
    }
  ],
  verification: {
    input: "MockTransport 对两个并发调用分别挂住与失败；另以重试次数 0/1 模拟 list/read 失败和 call/connect 失败。",
    assertion: "独立调用能完成；请求计数和客户端编号准确；重试后的新调用仍使用共享编号，异常链不带 HTTP 请求。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "未运行上游测试。恢复用例以具有网络恢复支持的 MCP v2 为前提，未测真实远端副作用或网络表现。"
  },
  invariants: [
    "单请求异常不自动决定共享 session 是否关闭。",
    "隔离重试发出额外请求，已经审批的调用走交付未明的单独分支。"
  ],
  engineeringChecklist: [
    "监控分别记录失败请求标签、共享连接编号和隔离连接编号，避免把成功的 next 当作 first 的确认。",
    "停住 survivor 并让 sibling 失败，对照取消、HTTP 503 和网络异常。"
  ]
};

export default article;
