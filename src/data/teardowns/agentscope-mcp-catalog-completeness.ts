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
      lines: [951, 1125],
      role: '覆盖过滤视图不投毒暂停目录、空过滤仅保完整目录、旧网关回退与持久化失败不改写目录四组对照测试。',
    },
  ],
  sections: [
    {
      heading: '只选一个工具，为什么下次看不到其他工具？',
      body: [
        '假设服务提供搜索、读取和写入，而当前 Agent 只选了搜索。它拿到的一项是权限视图，若把这一项存成完整目录，管理界面就无法再显示另外两项。',
        '`include_disabled` 为真时才尝试读取全部原始工具。遇到 `GatewayCatalogUnavailableError` 会回退到普通列表，同时把 `read_only` 设为真。只有请求了完整目录并且没有走只读回退，才会调用 `remember_mcp_catalog`。',
        '测试时先存入完整目录，再走一次受限发现，最后暂停服务并检查缓存。直接看本次返回值无法判断是否污染了下一次管理视图。',
      ],
      evidence: ['agentscope-workspace-mcp-catalog', 'test-agentscope-catalog-poison'],
    },
  ],
  verification: {
    input: '固定提交 `29577601` 的 `_workspace.py` 与 `workspace_sandbox_tool_toggle_test.py`：先只读单个工具再暂停重载目录，并对照空过滤、旧网关 fallback 与持久化失败。',
    assertion: '暂停重载后未选工具仍可被发现；空过滤仅保完整目录；旧网关回退与持久化失败均不投毒或改写目录。',
    result: '本轮未在本地安装 AgentScope 测试依赖运行 pytest；结论基于固定提交 `29577601` 源码与 4 组单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且不外推真实远程 MCP 服务端的目录变更行为。',
    command: '在 agentscope 仓库根目录安装依赖后运行：pytest -q tests/workspace_sandbox_tool_toggle_test.py -k "poison or complete_catalogs or persistence_failure"',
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
  ],
  engineeringChecklist: [
    '为工具目录缓存显式标记 `complete: bool`，禁止用带过滤条件的子集响应覆写完整快照。',
    '对旧网关回退和缓存持久化失败分别写负控测试，确保失败路径不破坏已缓存的完整工具目录。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
