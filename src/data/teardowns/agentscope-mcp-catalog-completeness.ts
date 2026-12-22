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
  subtitle: '拆解 `app/_router/_workspace.py` 与 4 组防投毒测试：隔离按需过滤视图与完整目录缓存，防止暂停重载后丢失未选工具。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '当某个 Agent 只按白名单读取了 MCP 服务器里的一个工具时，这份过滤后的子集绝不能覆盖工作区的完整 MCP 工具目录缓存；否则一旦暂停并重载目录，未选中的其余工具就会从可发现列表里永久消失。',
  keyFindings: [
    '`app/_router/_workspace.py`（`29577601`）在列出或刷新会话 MCP 目录时区分完整目录快照与按工具过滤的读取，处理 `GatewayCatalogUnavailableError` 与 `MCPPersistenceError` 时不拿残缺视图污染完整目录。',
    '`workspace_sandbox_tool_toggle_test.py` 通过四组核心测试守住目录完整性：`test_filtered_agent_cache_does_not_poison_pause_catalog`（先只读单个工具再暂停重载，未选工具仍可发现）、`test_empty_filters_preserve_only_complete_catalogs`（空过滤仅保留完整目录）、`test_legacy_gateway_fallback_does_not_poison_catalog`（旧网关回退不投毒）与 `test_pause_persistence_failure_does_not_mutate_catalogs`（持久化失败不改写目录）。',
    '上述契约验证的是 AgentScope 工作区路由与本地测试夹具中的目录缓存逻辑，不能直接外推真实远程 MCP 服务器的动态工具变更语义。',
  ],
  sourceFiles: [
    {
      id: 'agentscope-workspace-mcp-catalog',
      path: 'src/agentscope/app/_router/_workspace.py',
      symbol: 'GatewayCatalogUnavailableError',
      lines: [95, 155],
      role: '工作区 MCP 目录列出与实时发现入口：分离缓存快照与实时发现，并对网关目录不可用异常做边界隔离。',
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
      heading: '为什么按需过滤视图、旧网关回退和持久化失败都不能改写完整目录？',
      body: [
        '在多工具工作区里，不同 Agent 常只启用同一 MCP 服务的部分工具。如果系统把某个 Agent 过滤后拿到的 1 个工具写回了共享目录缓存，下次暂停再重载工作区目录时，其余未选中的工具就彻底“隐身”了。',
        'AgentScope 在 `_workspace.py` 中把“完整目录快照”与“按过滤条件读取的视图”分开处理：只有完整目录才能写入或保留在暂停缓存中；旧网关不支持完整目录时的 fallback、以及暂停持久化写入失败，都不会覆盖既有完整目录（`workspace_sandbox_tool_toggle_test.py` L951-1125 静态核验；未连接真实远程 MCP 服务）。',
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
  ],
  engineeringChecklist: [
    '为工具目录缓存显式标记 `complete: bool`，禁止用带过滤条件的子集响应覆写完整快照。',
    '对旧网关回退和缓存持久化失败分别写负控测试，确保失败路径不破坏已缓存的完整工具目录。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
