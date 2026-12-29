import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-mcp-selective-retry',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '40c0d6a471a050cd57e3a0d0324bec997fdb33e9',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: 'MCP 有一台服务恢复很慢，健康工具如何继续可用？',
  subtitle: '局部目录发现保持健康目录，连接创建被关闭时履行等待协议',
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '共享 MCP 工具 A 可以调用，选中的 B 第一次发现失败。后续调用只重试 B，同期只用 A 的 Agent 继续使用原会话。若连接池自身被重置，等待同一条新连接的调用者也需要收到明确结果。',
  keyFindings: [
    "工具目录发布可以保留健康兄弟服务，装配有独立的完整度标志。",
    "选择重试仅针对仍匹配的既有失败标记，普通读者可以直接拿已发布目录。",
    "会话 owner 尚未启动就被取消时，注册在 task 上的完成回调负责结束共享 Future。"
  ],
  sourceFiles: [
    {
      id: 'catalog',
      path: 'backend/packages/harness/deerflow/mcp/cache.py',
      symbol: 'get_deployment_catalog',
      lines: [
        1378,
        1416
      ],
      role: '按既有失败 token 和选中范围准备重试，单独计算完整度'
    },
    {
      id: 'reader',
      path: 'backend/packages/harness/deerflow/mcp/cache.py',
      symbol: '_get_cached_mcp_tools',
      lines: [
        1289,
        1322
      ],
      role: '共享已有发布目录以及冷启动等待条件'
    },
    {
      id: 'flow',
      path: 'backend/packages/harness/deerflow/tools/tools.py',
      symbol: 'retry_selection',
      lines: [
        318,
        346
      ],
      role: '装配实际传递选中部署集合'
    },
    {
      id: 'stdio',
      path: 'backend/tests/test_mcp_cache_discovery.py',
      symbol: 'test_selected_stdio_recovery_preserves_shared_session',
      lines: [
        488,
        508
      ],
      role: '固定多服务、失败数和回归场景'
    },
    {
      id: 'parallel',
      path: 'backend/tests/test_mcp_cache_discovery.py',
      symbol: 'discoveries',
      lines: [
        609,
        675
      ],
      role: '健康服务并发可调用、失败重试及绑定变化'
    },
    {
      id: 'owner',
      path: 'backend/packages/harness/deerflow/mcp/session_pool.py',
      symbol: 'owner_done',
      lines: [
        609,
        669
      ],
      role: '登记、共享等待与尚未启动时的完成回调',
      commitSha: '6cb5cc0e4dca3e617241b9a06462371dc859284e'
    },
    {
      id: 'reset',
      path: 'backend/tests/test_mcp_session_pool.py',
      symbol: 'test_same_loop_close_before_owner_starts_wakes_both_callers',
      lines: [
        3051,
        3095
      ],
      role: '对照正常关闭、缓存 reset 与调用方同时取消',
      commitSha: '6cb5cc0e4dca3e617241b9a06462371dc859284e'
    }
  ],
  sections: [
    {
      heading: '重试 B 时保留 A 的已发布目录',
      body: [
        "共享目录第一次读 A、B 时，B 失败而 A 可用。之后装配把需要的 deployment 名称与旧失败 token 取交集，再检查当前发布里仍是同一 token 才发起重试。初始化前就取错误快照，避免一次冷失败在同一次调用中被重新发起。普通读者有发布版本就直接返回，它只选 A 时目录是完整的。",
        "另一个调用同时选择 A 和 B 时，B 若仍失败，只得 A 且 `complete=false`；B 后续成功才变为 true。用假 stdio 验证，在 B 恢复阻塞期间，同期装配拿到 A 并用原连接调用，未选中的服务保持首次发现次数。若恢复期间 A 的绑定变更，旧快照可能失效，不能继续承诺已有工具可用。"
      ],
      evidence: [
        "catalog",
        "reader",
        "flow",
        "stdio",
        "parallel"
      ]
    },
    {
      heading: '连接的创建协程连第一行都没跑',
      body: [
        "在独立提交 6cb5cc0e 中，新建 stdio session 的首次请求登记 owner task 和 ready Future。后来的同键调用用 shield 等待同一 Future，单个等待者退出时不会顺手取消它。若 reset 在 owner 第一次获得调度前取消它，协程内部的 finally 没有机会执行。任务完成回调检查取消并结束 ready：绑定仍有效时通知取消，绑定已失效时抛 `StaleMCPBindingError`。",
        "测试在两个获取连接的调用后插入 reset 或 close，让二者早于 owner 执行。实际创建连接计数为零，两者在五秒上限内都收到相符异常。如果所有调用方也各自取消，回调主动取走 Future 异常，避免事件循环随后报无人读取的错误。"
      ],
      evidence: [
        "owner",
        "reset"
      ]
    }
  ],
  verification: {
    input: '用假 stdio 让 A 正常、B 发现失败且其重试可阻塞；另安排两个 get_session 进入后在 owner 首次执行前关闭。',
    assertion: '只用 A 的并发装配返回完整且可调用；A+B 保留部分目录直至 B 恢复。关闭和重置分别唤醒两个连接等待者并返回对应异常。',
    result: '静态核对固定提交的实现与测试断言，未运行上游测试。',
    limit: '目录发现与 session 所有权取自各自固定提交。只核对假连接与调度，未验证真实 MCP 服务或用户认证刷新。'
  },
  invariants: [
    "目录部分成功可发布，完整度仍按请求集合计算。",
    "共享连接创建信号必须在 owner 尚未启动就结束时也进入完成态。"
  ],
  engineeringChecklist: [
    "用可控的假 stdio 阻塞 B 的重试，同时验证对 A 的工具调用次数。",
    "把 close 安排在两个 get_session 之后、owner 第一次调度前，查连接创建次数和异常。",
    "让所有外层等待者也取消，并确认事件循环没有未消费异常。"
  ]
} satisfies SourceTeardown;
