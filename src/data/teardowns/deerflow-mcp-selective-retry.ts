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
  domain: 'MCP与外部协议',
  mechanisms: ['重试与退避', '并发控制', '资源回收'],
  scenarios: ['工具不可用', '环境启动或退出'],
  difficulty: '专家',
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
    },
    {
      id: "active-owner",
      path: "backend/packages/harness/deerflow/mcp/session_pool.py",
      symbol: "_shutdown_entry",
      lines: [
        855,
        924
      ],
      role: "跨循环关闭和等待",
      commitSha: "6cb5cc0e4dca3e617241b9a06462371dc859284e"
    },
    {
      id: "bounded-close",
      path: "backend/tests/test_mcp_session_pool.py",
      symbol: "test_disconnect_cleanup_timeout_preserves_owner_tracking",
      lines: [
        3233,
        3308
      ],
      role: "限时和真正退出分别验证",
      commitSha: "6cb5cc0e4dca3e617241b9a06462371dc859284e"
    },
    {
      id: "old-pool",
      path: "backend/packages/harness/deerflow/mcp/session_pool.py",
      symbol: "_detached_teardown_reapers",
      lines: [
        795,
        865
      ],
      role: "旧 pool 退出后的 owner 和 reaper",
      commitSha: "9d31e4b91130cb4f1ed49a73718cf335859f401b"
    },
    {
      id: "pool-test",
      path: "backend/tests/test_mcp_session_pool.py",
      symbol: "test_reset_mcp_tools_cache_retains_detached_owner_teardown_after_pool_retired",
      lines: [
        3890,
        3927
      ],
      role: "reset 和回收的实际断言",
      commitSha: "9d31e4b91130cb4f1ed49a73718cf335859f401b"
    },
    {
      id: 'same-loop-close',
      path: 'backend/tests/test_mcp_session_pool.py',
      symbol: 'test_close_all_sync_same_loop_tracks_detached_owner_teardown',
      lines: [3698, 3722],
      role: '同循环同步关闭先返回并保住清理任务',
      commitSha: '9d31e4b91130cb4f1ed49a73718cf335859f401b',
    },
    {
      id: 'cancel-once',
      path: 'backend/tests/test_mcp_session_pool.py',
      symbol: 'test_close_all_sync_foreign_loop_presignals_without_double_cancelling_inflight',
      lines: [3801, 3886],
      role: '跨循环预发取消后，等待阶段不重复取消',
      commitSha: '9d31e4b91130cb4f1ed49a73718cf335859f401b',
    },
    {
      id: 'foreign-loop-timeout',
      path: 'backend/tests/test_mcp_session_pool.py',
      symbol: 'test_close_all_sync_cross_loop_timeout_tracks_detached_owner_teardown',
      lines: [3757, 3798],
      role: '跨线程等待超时后的连接、reaper 和晚完成断言',
      commitSha: '9d31e4b91130cb4f1ed49a73718cf335859f401b',
    },
    {
      id: "db-release",
      path: "backend/packages/harness/deerflow/subagents/checkpoints.py",
      symbol: "_stop",
      lines: [
        83,
        108
      ],
      role: "收齐子执行再关闭 saver",
      commitSha: "f0d5cee18c3e98c08f0149c48cddcdc8c1996c81"
    },
    {
      id: "db-registry",
      path: "backend/packages/harness/deerflow/subagents/checkpoints.py",
      symbol: "runtime.closing",
      lines: [
        130,
        167
      ],
      role: "异常也撤登记",
      commitSha: "f0d5cee18c3e98c08f0149c48cddcdc8c1996c81"
    },
    {
      id: 'db-dead-loop',
      path: 'backend/tests/test_subagent_checkpoint_persistence.py',
      symbol: 'test_owner_loop_stop_releases_registry_entry',
      lines: [843, 896],
      role: '已停循环的失败、撤登记、保留栅栏与实际收尾对照',
      commitSha: 'f0d5cee18c3e98c08f0149c48cddcdc8c1996c81',
    },
    {
      id: "db-test",
      path: "backend/tests/test_subagent_checkpoint_persistence.py",
      symbol: "test_loop_shutdown_closes_peer_on_owner_loop",
      lines: [
        703,
        713
      ],
      role: "正常关闭的固定回归",
      commitSha: "f0d5cee18c3e98c08f0149c48cddcdc8c1996c81"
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
    },
    {
      heading: "活跃 owner 的关闭可能晚于调用方返回",
      body: [
        "在 `6cb5cc0e`，关闭方先向全部被移除的连接所有者发信号，再路由到各自事件循环收尾。先等断线清理的夹具结束，再检查阻塞的 `__aexit__`，才能确认登记的是具体连接的 reaper。否则仅判断后台任务集合非空，等待器自己的清理任务也会让断言通过。",
        "`9d31e4b9` 区分同步关闭的两个调用位置。在 owner 自己的运行循环里，必须先返回让循环继续执行，等待同步完成会阻塞 `__aexit__`。从另一线程调用时可以限时等。对尚在初始化的 owner，先发送取消，后面等待退出时沿用这次取消。测试要求 `cancel_count == 1` 且退出清理完成。关闭超时后，旧连接从缓存与在途表消失，所属循环仍有唯一 reaper，连接本身尚未退出。reset 后旧 pool 不再由默认缓存引用，进程级登记继续持有 owner 和 reaper。放行 `__aexit__` 以后才检查连接实际关闭、登记清空和旧 pool 可回收。"
      ],
      evidence: [
        "active-owner",
        "bounded-close",
        "old-pool",
        "pool-test",
        "foreign-loop-timeout",
        "same-loop-close",
        "cancel-once"
      ]
    },
    {
      heading: "子任务检查点单独处理关闭登记",
      body: [
        "`f0d5cee1` 对照另一处组件。子任务的文件 SQLite saver 在正常关闭时先标 `closing`，等子执行清理，再关闭 saver。若该事件循环先停止，退出上下文会抛异常。测试确认 `closed` 仍为 false、`closing` 为 true、新派发无法再捕获旧 runtime。最后由测试重新驱动 owner 的循环才实际关闭连接。"
      ],
      evidence: [
        "db-release",
        "db-registry",
        "db-test",
        "db-dead-loop"
      ]
    }
  ],
  evolutionLog: [
    {
      date: "2026.12.31",
      ref: "6cb5cc0e",
      url: "https://github.com/bytedance/deer-flow/commit/6cb5cc0e4dca3e617241b9a06462371dc859284e",
      change: "断线清理限时返回时保留 owner 任务。"
    },
    {
      date: "2026.12.31",
      ref: "9d31e4b9",
      url: "https://github.com/bytedance/deer-flow/commit/9d31e4b91130cb4f1ed49a73718cf335859f401b",
      change: "旧 pool 被替换后仍需持有且最终回收 reaper。"
    },
    {
      date: "2026.12.31",
      ref: "f0d5cee1",
      url: "https://github.com/bytedance/deer-flow/commit/f0d5cee18c3e98c08f0149c48cddcdc8c1996c81",
      change: "子检查点的注册清除和 owner teardown 分别验收。"
    }
  ],
  verification: {
    input: "用假 stdio 让 A 可用、B 发现失败且重试阻塞。等两个连接调用进入后分别测试 owner 首次调度前被取消、开始运行后退出被阻塞。另从 owner 自己的循环和另一线程调用同步关闭，并对照子任务检查点所属循环的正常和提前关闭。",
    assertion: "只用 A 的并发装配返回完整且可调用；A+B 保留部分目录直至 B 恢复。关闭和重置分别唤醒两个连接等待者并返回对应异常。 此次还核对同循环关闭先返回、跨循环超时仍保留退出任务、在途初始化只取消一次，放行后实际关闭；检查点 saver 的正常关闭在所属事件循环完成，循环提前停止时恢复入口先撤登记。",
    result: "静态核对固定版本源码和测试断言，未运行上游测试。",
    limit: "MCP 与子任务 saver 是两处组件，分别按各自版本读证据。",
  },
  invariants: [
    "目录部分成功可发布，完整度仍按请求集合计算。",
    "共享连接创建信号必须在 owner 尚未启动就结束时也进入完成态。"
  ],
  engineeringChecklist: [
    "用可控的假 stdio 阻塞 B 的重试，同时验证对 A 的工具调用次数。",
    "把 close 安排在两个 get_session 之后、owner 第一次调度前，查连接创建次数和异常。",
    "让所有外层等待者也取消，并确认事件循环没有未消费异常。",
    "在不同线程调用同步关闭，并阻塞 `__aexit__`。分别检查限时返回、唯一 reaper 与稍后实际退出。",
    '单独让 SQLite saver 所属循环先停，核对抛错、撤登记、阻止派发和连接释放的时点。'
  ]
} satisfies SourceTeardown;
