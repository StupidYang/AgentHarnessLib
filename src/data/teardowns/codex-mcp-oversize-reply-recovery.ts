import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-mcp-oversize-reply-recovery',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Rust",
  subsystem: "runtime-protocol",
  commitSha: "e5704dc1557174665ce8721e68004e06707ae34c",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "MCP 回来一张超大的图，Codex 为什么还能接收下一条回复？",
  subtitle: "沿换行边界丢弃正文，用原 ID 归还调用错误",
  domain: 'MCP与外部协议',
  mechanisms: ['协议适配', '调用配对', '结果校验'],
  scenarios: ['工具参数或结果异常', '工具回执丢失'],
  difficulty: "进阶",
  readMinutes: 7,
  oneLiner: "执行器上的 MCP 工具吐出超过 8 MiB 的 JSON-RPC 响应。Codex 有条件地排到该行末尾，把响应替换为携带原请求 ID 的错误，再接收其后的 echo。调用方获知结果无法交付，工具动作是否已经完成仍需另行确认。",
  keyFindings: [
    "仍可辨认的超限回复只使对应请求失败。",
    "可恢复正文长度、保留头部大小和嵌套深度各有独立限制。",
    "回归同时检查 echo 内容和子进程启动记录，排除靠重启掩盖连接中断。"
  ],
  sourceFiles: [
    {
      id: "drain",
      path: "codex-rs/rmcp-client/src/executor_process_transport/oversized_reply.rs",
      symbol: "MAX_RECOVERABLE_BYTES",
      lines: [
        17,
        97
      ],
      role: "截断嵌套内容并约束扫描预算"
    },
    {
      id: "reply-id",
      path: "codex-rs/rmcp-client/src/executor_process_transport/oversized_reply.rs",
      symbol: "into_error_line",
      lines: [
        99,
        135
      ],
      role: "识别外层响应并为原 ID 构造错误"
    },
    {
      id: "frame",
      path: "codex-rs/rmcp-client/src/executor_process_transport.rs",
      symbol: "push_stdout",
      lines: [
        427,
        476
      ],
      role: "按换行排空并处理本 chunk 的后续回复"
    },
    {
      id: "e2e-fixture",
      path: "codex-rs/core/tests/suite/rmcp_client.rs",
      symbol: "oversized_executor_reply_fails_only_that_call",
      lines: [
        3445,
        3522
      ],
      role: "模拟大图、后续 echo 及进程计数断言"
    }
  ],
  sections: [
    {
      heading: "结果在前、请求 ID 在后",
      body: [
        "JSON-RPC 允许结果对象排在 `id` 前。达到普通行限额时，流处理器拿到已有前缀和后续字节，切到逐块排空状态。扫描器追踪字符串、转义和配对括号，压掉嵌套容器内部内容，只保留足够解码外层对象的字节。128 MiB 排空预算包含已缓冲的前缀，保留的信封至多 8192 字节，容器嵌套上限为 128。",
        "换行到来时，处理器把合成的 JSON-RPC 错误排回原行位置，继续处理同一 chunk 的下一行。只有能解出版本、请求 ID 和结果或错误对象的外层才可恢复；出现 `method` 字段也会被拒绝，避免服务端反向请求被错误对应到客户端待决调用。排空或解码失败走关闭分支。"
      ],
      evidence: [
        "drain",
        "reply-id",
        "frame"
      ]
    },
    {
      heading: "检查进程启动次数",
      body: [
        "固定回归在远端执行器 stdio 路径顺序发 image 调用和 echo 调用。假模型收三次请求，第一条结果包含 8 MiB 超限以及动作可能已完成的提示，第二条工具结果仍是原 echo 文本。回归前后过程启动文件相同，证明该样例没有通过启动第二个 MCP 进程获得 echo。",
        "重做会修改状态的工具时，保留请求 ID 与业务操作 ID，并先用只读查询核实外部效果。请求更小的输出可降低交付失败风险，但不会改变第一次动作的执行结果。"
      ],
      evidence: [
        "e2e-fixture"
      ]
    }
  ],
  verification: {
    input: "假模型先调用返回超限图片的 executor stdio 工具，再发 echo。",
    assertion: "首个结果回到原工具调用且提示可能已执行；echo 返回预期文本；启动记录不增。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "不覆盖所有畸形 JSON、存活超时、其他 MCP 传输或工具的业务副作用。"
  },
  invariants: [
    "响应正文超限不单独决定共享连接状态。",
    "缺少可信外层响应边界时，错误到达 transport 关闭分支。"
  ],
  engineeringChecklist: [
    "超限测试同时观察 RPC ID、下一条 echo 和子进程启动次数。",
    "让无害样例记录独立操作回执，对照协议结果无法交付时的业务记录。"
  ]
};

export default article;
