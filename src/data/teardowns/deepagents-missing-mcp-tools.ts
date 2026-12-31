import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-missing-mcp-tools',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'a034066b1181c1a3d4998429e3f494422a7708a2',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'DeepAgents MCP 服务恢复却少了一个历史工具，旧会话还能接着聊吗？',
  subtitle: '拆解 `mcp_tool_changes.py`：用占位声明保住历史引用合法性，再按模型能力决定是否插入对话中 `tool_removal` / `tool_addition`。',
  domain: 'MCP与外部协议',
  mechanisms: ['工具发现', '协议适配', '上下文注入'],
  scenarios: ['工具不可用'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    '同一线程里 `tool_search_tool_result` 已经发现过 `db_read`，下一轮 MCP 服务重启后把 `db_read` 撤下了。直接从 `tools` 里删掉会让 Anthropic 拒绝整条历史请求；DeepAgents 通过 `missing_tool_definitions()` 补占位声明，再由 `MCPToolChangesMiddleware` 按模型 profile 决定是否追加 `tool_removal` / `tool_addition` 块，避免篡改更早轮次。',
  keyFindings: [
    '`missing_tool_definitions()` 扫描历史消息中的工具引用（如 `tool_reference`），为已消失但仍被历史引用的工具生成占位声明（`"No longer available. Do not call this tool."`），且仅在当前工具列表至少存在一个非 `defer_loading` 工具时才给占位声明加 `defer_loading: True`，防止整批工具全部退化成 deferred。',
    '`plan_tool_changes()` 与 `insert_tool_changes()` 以消息 ID 为锚点记录 `removed`/`added` 变更，在对应工具结果批次之后插入 `tool_removal` 或 `tool_addition` 系统消息块，不改写更早的对话历史，且支持该工具后续重新上线时再发出 `tool_addition`。',
    '能力门控区分模型提供方与版本：`supports_tool_changes()` 仅在 Anthropic 模型同时具备 `mid_conversation_tools` 与 `mid_conversation_system_messages` profile 能力时才注入对话中变更块；不支持的模型只获得占位声明、不插入中间系统块。',
  ],
  sourceFiles: [
    {
      id: 'missing-tool-defs',
      path: 'libs/code/deepagents_code/mcp_tool_changes.py',
      symbol: 'missing_tool_definitions',
      lines: [104, 123],
      role: '为历史中引用过但当前缺失的工具生成占位声明，并控制 `defer_loading` 不让工具集全量延迟加载。',
    },
    {
      id: 'plan-tool-changes',
      path: 'libs/code/deepagents_code/mcp_tool_changes.py',
      symbol: 'plan_tool_changes',
      lines: [146, 184],
      role: '结合已保存变更与当前可用工具/占位替身，规划本轮需要新增的 `removed` 与 `added` 变更记录。',
    },
    {
      id: 'insert-tool-changes',
      path: 'libs/code/deepagents_code/mcp_tool_changes.py',
      symbol: 'insert_tool_changes',
      lines: [186, 215],
      role: '按锚点定位工具结果批次末尾，逆序插入 `SystemMessage` 包裹的 `tool_removal` / `tool_addition` 块，不修改早期消息。',
    },
    {
      id: 'supports-tool-changes',
      path: 'libs/code/deepagents_code/mcp_tool_changes.py',
      symbol: 'supports_tool_changes',
      lines: [225, 236],
      role: '检查底层模型是否为 Anthropic 且 profile 同时开启 `mid_conversation_tools` 与 `mid_conversation_system_messages`。',
    },
    {
      id: 'test-client-search-defer',
      path: 'libs/code/tests/unit_tests/test_mcp_tool_changes.py',
      symbol: 'test_client_search_does_not_leave_all_tools_deferred',
      lines: [188, 196],
      role: '验证当现有工具全为 deferred 时，补出的缺失工具占位声明不加 `defer_loading`。',
    },
    {
      id: 'test-dropped-tool-models',
      path: 'libs/code/tests/unit_tests/test_mcp_tool_changes.py',
      symbol: 'test_dropped_tool_is_declared_and_withdrawn_when_supported',
      lines: [198, 243],
      role: '对照 `claude-sonnet-5-5`（补声明且插 `tool_removal`）与 `claude-sonnet-5`（仅补声明、无中间系统变更块）。',
    },
    {
      id: 'talon-mcp-unavailable',
      commitSha: '7c331f6485264ed5835495abdec9d66c75736d45',
      path: 'libs/talon/deepagents_talon/mcp.py',
      symbol: 'MCP reload failed',
      lines: [274, 290],
      role: '加载失败时写入服务错误状态',
    },
    {
      id: 'test-talon-mcp-search',
      commitSha: '7c331f6485264ed5835495abdec9d66c75736d45',
      path: 'libs/talon/tests/unit_tests/test_mcp_search.py',
      symbol: 'test_discovery_reports_unavailable_servers',
      lines: [149, 181],
      role: '对照已加载与未加载，核对无命中时的不可用通知',
    },
  ],
  diagramTitle: 'DeepAgents 处理“历史工具已撤”的两段式策略：占位保合法 + 能力门控撤回',
  diagramCaption: '先保住历史引用不触发 API 校验失败，再只在模型支持对话中工具变更时向后追加 removal/addition 系统块。',
  diagramSvg: `<svg viewBox="0 0 820 250" width="820" height="250" role="img" aria-label="DeepAgents 历史 MCP 工具撤回与占位声明流程">
  <rect x="1" y="1" width="818" height="248" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="18" y="24" width="184" height="154" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="110" y="52" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">历史存在旧引用</text>
  <text x="110" y="80" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">tool_search_tool_result</text>
  <text x="110" y="102" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">引用 db_read / db_write</text>
  <text x="110" y="130" font-size="11.5" text-anchor="middle" fill="var(--text)">MCP 恢复后 db_read 已撤</text>
  <text x="110" y="154" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">仅剩 db_write</text>

  <path d="M206 100h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="238" y="24" width="234" height="154" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="355" y="52" font-size="12.5" font-weight="700" text-anchor="middle" fill="var(--accent)">步骤 1：missing_tool_definitions</text>
  <text x="355" y="80" font-size="11.5" text-anchor="middle" fill="var(--text)">为 db_read 补占位声明</text>
  <text x="355" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">"No longer available."</text>
  <text x="355" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">若存在非 deferred 工具，</text>
  <text x="355" y="152" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">才附带 defer_loading: True</text>

  <path d="M476 66h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M476 138h28m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="508" y="24" width="294" height="72" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="524" y="47" font-size="12" font-weight="700" fill="var(--accent)">支持 mid_conversation_tools（如 Sonnet 5.5）</text>
  <text x="524" y="68" font-size="11.5" fill="var(--text-secondary)">按锚点后插 tool_removal；重现时再插 tool_addition</text>
  <text x="524" y="86" font-size="11.5" fill="var(--text-secondary)">不改写更早轮次，兼容压缩后的存活变更回放</text>

  <rect x="508" y="106" width="294" height="72" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="524" y="129" font-size="12" font-weight="700" fill="var(--accent)">不支持该能力的模型（如 Sonnet 5 / 其它）</text>
  <text x="524" y="150" font-size="11.5" fill="var(--text-secondary)">supports_tool_changes() 返回 False</text>
  <text x="524" y="168" font-size="11.5" fill="var(--text-secondary)">不插入中间系统块，仅靠占位描述提示勿调用</text>

  <rect x="18" y="194" width="784" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="217" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">服务连接失败（仍可配置 stand-in）与服务正常但工具已撤，均通过统一锚点变更日志避免破坏前缀。</text>
</svg>`,
  sections: [
    {
      heading: '为什么“删掉一个已下线的工具”会让旧会话直接报错',
      body: [
        '在支持工具搜索（Tool Search）的长对话中，历史消息里会留存 `tool_search_tool_result` 与 `tool_reference`（例如曾经发现过 `db_read` 和 `db_write`）。如果 MCP 服务重连后 `db_read` 被撤下，客户端若直接把 `db_read` 从本次请求的 `tools` 声明里移除，Anthropic 端会因为历史引用指向未声明工具而拒绝整次请求。',
        'DeepAgents 的 `missing_tool_definitions()` 先用 `_seen_tool_names(messages, include_calls=False)` 找出历史里被引用但当前未声明的工具名，为它们生成极简占位声明（`description: "No longer available. Do not call this tool."`，空对象 `input_schema`）。这里藏着一个很细的防踩坑逻辑：`defer = any(not (extra or {}).get("defer_loading") for extra in extras)`——只有当前工具列表中至少存在一个非延迟加载工具时，占位声明才加 `defer_loading: True`；否则（如 `test_client_search_does_not_leave_all_tools_deferred` 所示）不加 `defer_loading`，避免请求里所有工具全变成 deferred 而触发接口报错。',
      ],
      evidence: ['missing-tool-defs', 'test-client-search-defer'],
    },
    {
      heading: '不改写历史轮次：按锚点插入 `tool_removal` 与 `tool_addition`',
      body: [
        '光有占位声明还不够——对于支持对话中动态增删工具的模型，应该明确告知“从这一轮开始该工具已撤回”。`plan_tool_changes()` 会把持久化状态里的历史变更通过 `_replay()` 与当前存活消息对齐（如果锚点消息已被压缩掉，则自动丢弃对应旧变更），再对比当前占位替身集合与已撤回集合，只在真正有新增撤回或重新上线时，以最后一条消息 ID 为 `anchor` 追加一条 `ToolChange`。',
        '`insert_tool_changes()` 随后把这些变更转化为 `SystemMessage` 中的 `tool_removal` / `tool_addition` 块，并精确定位到对应工具结果批次之后插入，绝不回头修改更早的对话轮次。如果后续 MCP 服务又把该工具恢复上线，框架会追加 `tool_addition` 重新放开，而不需要重编整段历史。',
      ],
      evidence: ['plan-tool-changes', 'insert-tool-changes'],
    },
    {
      heading: '区分模型提供方与版本：什么时候不能插入中间变更块',
      body: [
        '并非所有模型甚至同一厂商的所有版本都接受对话中间的 `SystemMessage` 和 `tool_removal` 块。`supports_tool_changes()` 先用 `_anthropic_model()` 确认模型是 `ChatAnthropic`，再检查 `model.profile` 是否同时声明 `mid_conversation_tools` 与 `mid_conversation_system_messages`。',
        '`test_dropped_tool_is_declared_and_withdrawn_when_supported` 直接做了对照：同样是历史搜索过 `db_read` 与 `db_write`、当前只剩 `db_write`，`claude-sonnet-5-5` 会同时发送 `db_read` 占位声明并在第 3 轮后插入 `tool_removal` 系统块；而 `claude-sonnet-5` 则只发占位声明，`_system_turns(payload)` 为空列表，绝不向不支持的模型发送非法中间系统块。',
      ],
      evidence: ['supports-tool-changes', 'test-dropped-tool-models'],
      callout: {
        type: 'warning',
        title: '静态核对范围说明',
        content:
          '本轮未在本地安装 `deepagents` 依赖运行 pytest，结论基于固定提交 `a034066b` 与 `7c331f64` 源码与单测静态核对；占位声明在不同非 Anthropic 提供方上的兼容性及真实网络行为未在本文实测。',
      },
    },
    {
      heading: '演进（T-38-E1）：发现结果应怎样区分“无工具”和“MCP 服务不可用”？',
      body: [
        '工具搜索结果返回空列表时，模型必须知道这是“该 MCP 服务正常响应但确实没有匹配工具”，还是“该已注册的 MCP 服务根本连不上或加载失败”。提交 `7c331f64` 在 `libs/talon/deepagents_talon/mcp.py` 与 `test_mcp_search.py` 中将两种状态显式区分开：把无法加载的已注册服务与成功返回空列表的发现输出分开呈现，并覆盖已加载与未加载对照（静态核验，不外推真实网络行为）。',
      ],
      evidence: ['talon-mcp-unavailable', 'test-talon-mcp-search'],
    },
  ],
  verification: {
    input:
      '固定提交 `a034066b` 的 `mcp_tool_changes.py` 与 `test_mcp_tool_changes.py`：包含全 deferred 工具对照、`claude-sonnet-5-5` vs `claude-sonnet-5` 对照及不支持模型对照。',
    assertion:
      '缺失但被历史引用的工具补发占位声明；仅在存在非 deferred 工具时附带 `defer_loading: True`；仅当模型满足 `supports_tool_changes()` 时才按锚点插入 `tool_removal` / `tool_addition` 块。',
    result:
      '本轮未在本地安装 `deepagents` 依赖运行 pytest；结论基于固定提交 `a034066b1181c1a3d4998429e3f494422a7708a2` 源码与单元测试静态核对，并通过 `npm run check:sources` 在线校验全部 6 条引用路径、行号与符号文本。',
    limit:
      '未运行本地 pytest，未实测真实 Anthropic API 的提示缓存命中或 OpenAI/Gemini 适配器下的同等行为。',
    command:
      '在 deepagents 仓库安装依赖后运行：pytest -q libs/code/tests/unit_tests/test_mcp_tool_changes.py',
  },
  invariants: [
    '历史 `tool_reference` 指向的缺失工具必须补发占位声明，且仅当工具集中存在非 deferred 工具时才给占位声明设置 `defer_loading: True`。',
    '工具撤回与重新开放通过锚点后插 `tool_removal` / `tool_addition` 表达，不改写更早对话消息。',
    '只有同时具备 `mid_conversation_tools` 与 `mid_conversation_system_messages` 的 Anthropic 模型才会收到中间系统变更块。',
  ],
  codeExcerpts: [
    {
      title: '按历史引用补占位声明与能力门控',
      lang: 'python',
      code: `missing = referenced_in_history - declared_now
defer = any(not t.get("defer_loading") for t in current_tools)
placeholders = [
    {"name": n, "description": "No longer available. Do not call this tool.",
     "input_schema": {"type": "object"}, **({"defer_loading": True} if defer else {})}
    for n in sorted(missing)
]
if supports_tool_changes(model):
    messages = insert_tool_changes(messages, plan_tool_changes(...))`,
      caption: '本站伪代码，提炼 `missing_tool_definitions()` 与 `MCPToolChangesMiddleware` 的两段式处理逻辑。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'a034066',
      url: 'https://github.com/langchain-ai/deepagents/commit/a034066b1181c1a3d4998429e3f494422a7708a2',
      change: '新增 `mcp_tool_changes.py`，通过历史缺失工具占位声明与按模型能力门控的 `tool_removal`/`tool_addition` 锚点插入，兼容 MCP 工具动态撤回与恢复。',
    },
    {
      date: '2026.12.19',
      ref: '7c331f6',
      url: 'https://github.com/langchain-ai/deepagents/commit/7c331f6485264ed5835495abdec9d66c75736d45',
      change: '【T-38-E1 演进】`libs/talon/deepagents_talon/mcp.py` 与 `test_mcp_search.py` 明确区分“服务成功返回空工具列表”与“已注册 MCP 服务加载失败/不可用”（静态核验）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 a034066b',
      url: 'https://github.com/langchain-ai/deepagents/commit/a034066b1181c1a3d4998429e3f494422a7708a2',
      change: '原引用指向目录构造和 BM25 排序，改到服务加载失败与不可用通知断言。',
    },
  ],
  engineeringChecklist: [
    '支持动态 MCP 工具集时，不要直接从 `tools` 数组硬删历史已引用过的工具名——至少为其保留不可调用的占位声明。',
    '动态增删工具若使用中间系统消息，务必按模型提供方和版本 profile 做显式能力门控，避免不支持的模型直接拒收请求。',
    '给动态占位工具打 `defer_loading: True` 前，先检查当前列表里是否还有非 deferred 工具，防止全量延迟加载触发 API 报错。',
  ],
  relatedLessonIds: ['tools-and-mcp', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
