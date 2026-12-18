import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-mcp-discovery-cancel',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '316f11abebe413c25d58d231c806b1762391df69',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'AgentScope 发现 MCP 工具时连续取消，谁把无状态会话清理完？',
  subtitle: '拆解 `mcp/_mcp_client.py` 的有限清理超时与取消隔离：多等待者互不误杀、最后取消者负责关闭连接，且卡死的清理可被打破以便重试。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '无状态 HTTP MCP 客户端每次 `list_tools()` 都会建立临时连接。如果发现工具时遇到 AnyIO 取消，或者多个调用方共享一次发现、随后连接清理自己又阻塞挂死，谁来保证资源最终关闭且下一次 `list_tools()` 还能正常使用？AgentScope 用有限 `_cleanup_timeout()`、`_handshake_scope` 与按调用方计数收尾封闭了这条竞态链。',
  keyFindings: [
    '`_mcp_client.py`（L41-68, L760-770）引入 `_cleanup_timeout(timeout)` 与 `_HTTPSessionCleanupTimeout`：即使 HTTP 请求本身没设 deadline，清理阶段也强制有界超时，避免卡死的清理把客户端永久锁死。',
    '在并发共享工具发现时，单个被取消的等待者不会连坐取消其他仍在等待的调用方；只有当最后一个等待者也被取消时才关闭底层连接（`test_cancelled_caller_does_not_cancel_other_waiters`、`test_last_cancelled_caller_closes_connection`）。',
    '面对 AnyIO 取消、清理阻塞以及重复取消，`test_anyio_cancellation_finishes_discovery_cleanup`、`test_stalled_cleanup_allows_cancel_and_retry` 与 `test_cancelled_cleanup_does_not_clear_new_discovery`（L488-580）验证了清理完成后再试仍可用，且旧清理被取消时绝不会误清后续新发起的发现任务。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-mcp-cleanup-timeout',
      path: 'src/agentscope/mcp/_mcp_client.py',
      symbol: '_cleanup_timeout',
      lines: [41, 70],
      role: '为无状态/有状态 HTTP MCP 会话清理设定有限超时，配合 `_close_requested` 与 `_handshake_scope` 保护清理收尾。',
    },
    {
      id: 'test-agentscope-mcp-cancel-cleanup',
      path: 'tests/mcp_client_list_changed_test.py',
      symbol: 'test_stalled_cleanup_allows_cancel_and_retry',
      lines: [453, 575],
      role: '五组取消与清理竞态单测：多等待者隔离、最后取消者关闭、AnyIO 取消完成清理、阻塞清理允许再试、旧清理不误清新发现。',
    },
  ],
  diagramTitle: 'AgentScope MCP 工具发现取消与有界清理状态机',
  diagramCaption: '单等待者取消不连坐他人；最后取消者触发有界超时清理；旧清理退出不覆写新发现状态。',
  diagramSvg: `<svg viewBox="0 0 820 236" width="820" height="236" role="img" aria-label="AgentScope MCP 工具发现取消与清理">
  <rect x="1" y="1" width="818" height="234" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="186" height="140" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="111" y="54" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">list_tools() 发现中</text>
  <text x="111" y="84" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">单/多调用方共享</text>
  <text x="111" y="108" font-size="11.5" text-anchor="middle" fill="var(--text)">遭遇连续取消 / 清理阻塞</text>

  <path d="M208 62h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M208 130h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="240" y="24" width="562" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="46" font-size="12" font-weight="700" fill="var(--accent)">仍有其他等待者 → 仅取消自身，不打断共享发现</text>
  <text x="256" y="68" font-size="11.5" fill="var(--text-secondary)">最后一个等待者取消时才触发连接关闭与有界 _cleanup_timeout</text>

  <rect x="240" y="102" width="562" height="62" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="256" y="124" font-size="12" font-weight="700" fill="var(--accent)">清理阶段阻塞或被二次取消 → 超时收束，不污染新发现</text>
  <text x="256" y="146" font-size="11.5" fill="var(--text-secondary)">抛 _HTTPSessionCleanupTimeout 退出旧清理；后续 list_tools() 可正常重试</text>

  <rect x="18" y="180" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="203" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">验证客户端侧资源关闭与可重试性，不据此承诺任意远程 MCP 服务会话可恢复。</text>
</svg>`,
  sections: [
    {
      heading: '为什么“在清理阶段又被取消”最容易把 MCP 客户端锁死',
      body: [
        '在基于 AnyIO 的异步 MCP 客户端里，发现工具（`list_tools`）和关闭临时 HTTP 会话都可能卡在网络 I/O 上。如果清理阶段没有任何超时上限，一旦远端半开连接不回 FIN，客户端就永久卡死；反过来，如果旧清理被取消时无条件把客户端共享字段清空，又会把用户紧接着发起的新一次 `list_tools()` 发现任务给误清掉。',
        '`_mcp_client.py` 用 `_cleanup_timeout()` 保证清理永远有限，并配合引用计数与代际隔离：`test_mcp_client_list_changed_test.py`（L453-575）五组测试完整覆盖了多等待者互不误杀、最后取消者关闭连接、AnyIO 取消完成清理、阻塞清理超时后可再试以及旧清理不误清新发现。',
      ],
      evidence: ['agentscope-mcp-cleanup-timeout', 'test-agentscope-mcp-cancel-cleanup'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `316f11ab` 源码与单测静态核对，不承诺任意远端 MCP 服务会话状态可恢复。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `316f11ab` 的 `_mcp_client.py` 与 `mcp_client_list_changed_test.py`：让 list 操作与清理分别阻塞并连续触发取消。',
    assertion:
      '单等待者取消不中断其他等待者；最后取消者关闭连接；清理超时有限且不误清后续新发现，再试可用。',
    result:
      '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `316f11abebe413c25d58d231c806b1762391df69` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未验证真实远端 HTTP MCP 服务端半开连接或网关连接池回收行为。',
    command:
      '在 agentscope 仓库安装测试依赖后运行：pytest -q tests/mcp_client_list_changed_test.py -k "cancel"',
  },
  invariants: [
    '无状态 MCP 会话清理必须绑定有限 `_cleanup_timeout`，防止远端挂起导致客户端永久不可再试。',
    '旧发现的清理退出前必须核对当前活跃发现句柄，不得误清已经启动的新一次发现。',
  ],
  codeExcerpts: [
    {
      title: '有界清理超时防止客户端永久锁死',
      lang: 'python',
      code: `def _cleanup_timeout(timeout: float | None) -> float:
    # 即使请求未设 deadline，清理阶段也必须保持有限超时
    return min(timeout, DEFAULT_CLEANUP_TIMEOUT) if timeout else DEFAULT_CLEANUP_TIMEOUT`,
      caption: '本站伪代码，提炼 `_mcp_client.py` 防止无界清理挂死客户端的核心思想。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: '316f11a',
      url: 'https://github.com/agentscope-ai/agentscope/commit/316f11abebe413c25d58d231c806b1762391df69',
      change: '在 `_mcp_client.py` 中完善无状态 MCP 工具发现的连续取消、有界清理超时与新发现隔离。',
    },
  ],
  engineeringChecklist: [
    '给异步连接的 `close()` / `aexit()` 清理路径单独设有限超时，不要假设关闭永远瞬间完成。',
    '并发共享一次发现请求时，用等待者计数决定何时真正关闭底层连接，并在清理结束时校验句柄归属防止误清新任务。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'background-tasks'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
