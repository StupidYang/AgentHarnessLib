import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-mcp-catalog-completeness',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2957760173770269501a10c1c372522ef23a383e',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'AgentScope 过滤过的 MCP 工具列表为什么不能当成完整目录？',
  subtitle: '把管理目录与当前代理的工具视图分开',
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: '代理只启用搜索时，管理界面仍要能找回读取和写入工具。旧网关只返回部分目录时，这份结果只能用来展示。',
  keyFindings: [
    '`app/_router/_workspace.py`（`29577601`）在列出或刷新会话 MCP 目录时区分完整目录快照与按工具过滤的读取，处理 `GatewayCatalogUnavailableError` 与 `MCPPersistenceError` 时不拿残缺视图污染完整目录。',
    '`workspace_sandbox_tool_toggle_test.py` 通过四组核心测试守住目录完整性：`test_filtered_agent_cache_does_not_poison_pause_catalog`（先只读单个工具再暂停重载，未选工具仍可发现）、`test_empty_filters_preserve_only_complete_catalogs`（空过滤仅保留完整目录）、`test_legacy_gateway_fallback_does_not_poison_catalog`（旧网关回退不投毒）与 `test_pause_persistence_failure_does_not_mutate_catalogs`（持久化失败不改写目录）。',
    '上述契约验证的是 AgentScope 工作区路由与本地测试夹具中的目录缓存逻辑，不能直接外推真实远程 MCP 服务器的动态工具变更语义。',
    '模型别名与 MCP 路由中的原始名称分开保存。单个远端 schema 失效可跳过，健康同伴仍可调用。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-workspace-mcp-catalog',
      path: 'src/agentscope/app/_router/_workspace.py',
      symbol: 'remember_mcp_catalog',
      lines: [117, 157],
      role: '完整目录、只读回退和缓存写入条件',
    },
    {
      id: 'test-agentscope-catalog-poison',
      path: 'tests/workspace_sandbox_tool_toggle_test.py',
      symbol: 'test_filtered_agent_cache_does_not_poison_pause_catalog',
      lines: [951, 1028],
      role: '受限视图不能覆盖随后暂停服务时读到的完整目录',
    },
    {
      id: 'test-catalog-legacy',
      path: 'tests/workspace_sandbox_tool_toggle_test.py',
      symbol: 'test_legacy_gateway_fallback_does_not_poison_catalog',
      lines: [1029, 1102],
      role: '空过滤与旧版网关回退均要保全既有目录',
    },
    {
      id: 'test-catalog-failed-pause',
      path: 'tests/workspace_sandbox_tool_toggle_test.py',
      symbol: 'test_pause_persistence_failure_does_not_mutate_catalogs',
      lines: [1103, 1129],
      role: '模拟写盘失败，确认内存目录为空且服务仍启用',
    },
    {
      id: 'catalog-alias',
      path: 'src/agentscope/mcp/_utils.py',
      commitSha: 'ebe05e303ee3d9998bed10ebefe9d684cbadc3aa',
      symbol: 'build_mcp_tool_name',
      lines: [7, 39],
      role: '为不符合提供方格式的名称生成稳定别名',
    },
    {
      id: 'catalog-dispatch',
      path: 'src/agentscope/workspace/_gateway_client.py',
      commitSha: 'ebe05e303ee3d9998bed10ebefe9d684cbadc3aa',
      symbol: 'self._tool.name',
      lines: [223, 258],
      role: '派发取原始名称和已登记的路由',
    },
    {
      id: 'catalog-round-trip',
      path: 'tests/mcp_gateway_dispatch_test.py',
      commitSha: 'ebe05e303ee3d9998bed10ebefe9d684cbadc3aa',
      symbol: 'test_raw_names_round_trip',
      lines: [299, 421],
      role: '目录列出多个相似名后逐一实际派发',
    },
    {
      id: 'catalog-isolate',
      path: 'src/agentscope/tool/_toolkit.py',
      commitSha: '88347322450288831587337c30ec05f15dd4b5f6',
      symbol: 'RegisteredTool',
      lines: [770, 795],
      role: '逐条隔离远端 MCP schema 校验错误',
    },
    {
      id: 'catalog-isolate-test',
      path: 'tests/toolkit_test.py',
      commitSha: '88347322450288831587337c30ec05f15dd4b5f6',
      symbol: 'test_invalid_mcp_schema_skips_only_that_tool',
      lines: [2709, 2745],
      role: '坏描述不遮住同组健康工具及本地错误边界',
    },
  ],
  sections: [
    {
      heading: '只选一个工具，为什么下次看不到其他工具？',
      body: [
        '假设服务提供搜索、读取和写入，而当前 Agent 只选了搜索。它拿到的一项是权限视图，若把这一项存成完整目录，管理界面就无法再显示另外两项。',
        '`include_disabled` 为真时才尝试读取全部原始工具。遇到 `GatewayCatalogUnavailableError` 会回退到普通列表，同时把 `read_only` 设为真。只有请求了完整目录并且没有走只读回退，才会调用 `remember_mcp_catalog`。',
        '测试时先存入完整目录，再走一次受限发现，最后暂停服务并检查缓存。要看受限发现之后的管理视图，才能判断缓存有没有被改写。另一条用例从空目录开始，暂停时模拟磁盘写满，断言 `MCPPersistenceError` 抛出后，内存目录依旧为空，代理也仍然启用。',
      ],
      evidence: ['agentscope-workspace-mcp-catalog', 'test-agentscope-catalog-poison', 'test-catalog-legacy', 'test-catalog-failed-pause'],
    },
    {
      heading: '能列出两个相似名称，还要能分别调用',
      body: [
        '模型工具名的字符和长度限制可能把两个注册名压成同一个。实现将不合规名称映射成稳定别名，在调用包装器仍保留 `self._tool.name`。Gateway 根据能否作为原样路径段选择路径或 JSON 字段。测试对多个相似名称和过长名称逐一调用，核对远端实际接受的原始名。',
      ],
      evidence: ['catalog-alias', 'catalog-dispatch', 'catalog-round-trip'],
    },
    {
      heading: '一个坏 schema 不应带走整个目录',
      body: [
        '另一版本把远端校验收进逐工具的注册代码。`bad` 的 `properties` 错给了数组时只跳过这一个，模型仍能看到同客户端的 `echo` 和本地工具。输入同样坏 schema 的本地注册仍抛配置错误，便于本地开发尽早定位。',
      ],
      evidence: ['catalog-isolate', 'catalog-isolate-test'],
    },
  ],
  verification: {
    input: "基准先只选一个工具再暂停重载，另测空过滤、旧网关 fallback 与持久化失败。续版逐一调用相似或超长名称，再向本地与远端分别提供坏 schema。",
    assertion: "未选工具仍可发现，空过滤不删完整目录，回退或写入失败不污染目录。续版以不同别名派发远端原始名称和对应参数，远端坏 schema 只少一个注册项，坏本地 schema 仍抛错。",
    result: "基准 29577601 的四组用例已静态核对，原引用曾通过 npm run check:sources；续版静态核对别名派发与 schema 处理。",
    limit: "未运行 pytest 或接入真实 MCP 服务，未验证远程工具目录动态变化。",
    command: "# 29577601 · 在上游仓库根目录运行\npytest -q tests/workspace_sandbox_tool_toggle_test.py -k \"poison or complete_catalogs or persistence_failure\"",
  },
  invariants: [
    '按过滤条件获取的 MCP 工具子集绝不能覆写工作区完整目录缓存。',
    '旧网关回退与暂停持久化失败必须保持既有完整目录不被改写。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: '2957760',
      url: 'https://github.com/agentscope-ai/agentscope/commit/2957760173770269501a10c1c372522ef23a383e',
      change: '【T-104 首次建立】拆解 AgentScope MCP 工具过滤视图与完整目录缓存防投毒边界（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 29577601',
      url: 'https://github.com/agentscope-ai/agentscope/commit/2957760173770269501a10c1c372522ef23a383e',
      change: '可写条件是请求完整目录且未回退，补齐缓存写入的条件与参数。',
    },
    {
      date: '2026.12.31',
      ref: 'ebe05e30',
      url: 'https://github.com/agentscope-ai/agentscope/commit/ebe05e303ee3d9998bed10ebefe9d684cbadc3aa',
      change: '补充模型别名和 MCP 原始注册名的派发往返。',
    },
    {
      date: '2026.12.31',
      ref: '88347322',
      url: 'https://github.com/agentscope-ai/agentscope/commit/88347322450288831587337c30ec05f15dd4b5f6',
      change: '补充单个远端坏 schema 的隔离，保持本地配置错误。',
    },
  ],
  engineeringChecklist: [
    '为工具目录缓存显式标记 `complete: bool`，禁止用带过滤条件的子集响应覆写完整快照。',
    '对旧网关回退和缓存持久化失败分别写负控测试，确保失败路径不破坏已缓存的完整工具目录。',
    '同时验证模型目录的每个别名和服务端派发收到的原始名称。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
