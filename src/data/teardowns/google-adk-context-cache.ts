import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-context-cache',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '85662c9994eef254864d1897f81d2f132c8726c1',
  analyzedDate: '2026.12',
  sortOrder: 20261209,
  title: 'google/adk-python 上下文缓存准入深拆：首跳输入与累计用量隔离、前缀按比缩放与模型下限门禁',
  subtitle: '直读 flows/llm_flows/context/_cache.py 与 models/gemini_context_cache_manager.py：看 Google ADK 如何避免多跳累计用量误触发缓存创建 400 报错',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    'Google ADK 将显式上下文缓存（Context Caching）拆成“会话事件采集处理器（`ContextCacheRequestProcessor`）+ 模型缓存管理器（`GeminiContextCacheManager`）”两层：缓存准入严格取多跳响应中的**首跳输入大小**（`initial_prompt_token_count`）而非累计总用量，再按实际可缓存前缀占比缩放估算并与 Gemini 模型显式缓存下限（2.5 为 2,048 / 3.x 为 4,096）比对，避免盲发小载荷触发 400 `INVALID_ARGUMENT`。',
  keyFindings: [
    '**首跳输入大小与累计用量严格解耦（`context/_cache.py`）**：在多跳工具续跑中，响应的 `prompt_token_count` 累加了所有跳的输入 Token，直接拿它做缓存准入会严重高估单次请求体积。`_find_cache_info_from_events()` 专门读取 `event.usage_metadata.initial_prompt_token_count` 作为缓存准入基线（单跳或持久会话重载缺失该字段时才优雅回退到 `prompt_token_count`），同时在观测指标侧保留完整累计值，绝不把本地估算等同于服务端账单。',
    '**按前缀占比缩放估算 + 命名模型下限门禁（`gemini_context_cache_manager.py`）**：即便整段上一轮请求过了 `cache_config.min_tokens`，真正送进 `caches.create` 的只有 `system_instruction + tools + contents[:cache_contents_count]`。`_estimate_cacheable_prefix_tokens()` 按 `prefix_estimate / full_estimate` 比例缩放实测 Token 数，并对照 `_minimum_cache_tokens()`（`gemini-2.5-*` 下限 `2,048`、`gemini-3*` 下限 `4,096`，微调/自定义端点交由服务端裁决）把关。',
    '**跨调用计数递增与不支持模型负缓存**：`ContextCacheRequestProcessor` 仅在 `event.invocation_id != current_invocation_id` 且存在活跃 `cache_name` 时才将 `invocations_used + 1`；若服务端返回明确的不支持显式缓存错误，按 `(cache_scope, model)` 记入 `_models_without_explicit_caching` 避免后续请求反复试错；缓存失效但前缀指纹不变时自动尝试用更大前缀重建，失败则退回仅携带指纹的元数据。',
  ],
  sourceFiles: [
    {
      path: 'src/google/adk/flows/llm_flows/context/_cache.py',
      symbol: 'ContextCacheRequestProcessor._find_cache_info_from_events',
      role: '从会话事件倒序检索最新 `cache_metadata` 与 `usage_metadata.initial_prompt_token_count`，按 `invocation_id` 精确递增缓存复用次数',
    },
    {
      path: 'src/google/adk/models/gemini_context_cache_manager.py',
      symbol: 'GeminiContextCacheManager.handle_context_caching / _estimate_cacheable_prefix_tokens / _minimum_cache_tokens / _cache_scope',
      role: 'Gemini 显式缓存生命周期管理：前缀指纹校验、按占比缩放估算前缀 Token、2.5/3.x 下限门禁、不支持模型负缓存与失效清理',
    },
    {
      path: 'src/google/adk/flows/llm_flows/context_cache_processor.py',
      symbol: 'ContextCacheRequestProcessor (re-export)',
      role: '向后兼容导出层，指向 `context._cache` 处理器实现',
    },
  ],
  diagramTitle: 'google/adk-python · 首跳基线采集与显式前缀缓存准入状态机（commit 85662c9）',
  diagramCaption:
    '处理器从历史事件提取首跳输入 Token 而非多跳累计值，管理器按可缓存前缀占比缩放并校验模型显式缓存下限，避免 400 报错并自动清理过期缓存。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="Google ADK 上下文缓存首跳准入与前缀缩放架构">
  <defs>
    <marker id="adk-google" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--google)" />
    </marker>
    <marker id="adk-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--google)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--google)" font-size="13.5" font-weight="800">google/adk-python · First-Hop Token Admission + Prefix-Scaled Explicit Caching</text>

  <!-- Step 1: Event Scan -->
  <rect x="34" y="58" width="222" height="118" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
  <text x="145" y="80" text-anchor="middle" fill="var(--google)" font-size="12.5" font-weight="700">1. 首跳基线采集 (_cache.py)</text>
  <text x="145" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">倒序扫描当前 agent 会话事件</text>
  <text x="145" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">取 initial_prompt_token_count</text>
  <text x="145" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">跨 invocation 才增 invocations_used</text>
  <text x="145" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">指标仍保留多跳累计 prompt_tokens</text>

  <line x1="256" y1="116" x2="292" y2="116" stroke="var(--google)" stroke-width="2" marker-end="url(#adk-google)" />

  <!-- Step 2: Prefix Scaling Gate -->
  <rect x="298" y="58" width="234" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="415" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 前缀占比缩放与下限门禁</text>
  <text x="415" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">先验 full_tokens ≥ min_tokens</text>
  <text x="415" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">按 prefix / full 字符占比缩放</text>
  <text x="415" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">2.5 下限 2,048 · 3.x 下限 4,096</text>
  <text x="415" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">防小前缀触发 400 INVALID_ARG</text>

  <line x1="532" y1="116" x2="568" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#adk-ok)" />

  <!-- Step 3: Cache Lifecycle -->
  <rect x="574" y="58" width="212" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="680" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 指纹复用与负缓存</text>
  <text x="680" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">有效命中 → 剥离已缓存前缀</text>
  <text x="680" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">过期同指纹 → 清理并扩展重建</text>
  <text x="680" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">指纹变动 → 仅存指纹待下轮</text>
  <text x="680" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">不支持模型按 (scope,model) 记黑</text>

  <!-- Bottom: Reload & Billing Caveat -->
  <rect x="34" y="196" width="752" height="88" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">持久会话重载边界与计费区分（commit 4f97807）</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• 同次运行与内存会话保留精确 initial_prompt_token_count；持久会话反序列化若未保存该字段，会回退至 prompt_token_count</text>
  <text x="52" y="262" fill="var(--text-secondary)" font-size="11.5">• 4 chars/token 字符估算仅用于决定是否调用 caches.create 避免 400 失败，绝不能当作服务商真实计费依据</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么多跳续跑必须区分“首跳输入”与“累计用量”？',
      body: [
        '在多步工具调用或续跑（multi-hop continuation）场景里，一次 Agent 响应事件里的 `usage_metadata.prompt_token_count` 汇总了多个模型跳的总输入 Token。如果缓存准入直接读取这个累计值，哪怕单跳前缀远不足缓存门槛，也会误判达标并向 Gemini 发起 `caches.create`，结果直接撞上 `400 INVALID_ARGUMENT`。',
        '`src/google/adk/flows/llm_flows/context/_cache.py` 明确做了双轨分离：',
      ],
      bullets: [
        '**缓存准入只看首跳**：`_find_cache_info_from_events()` 倒序找到当前 `agent_name` 最近一条带 `usage_metadata` 的事件，提取 `initial_prompt_token_count` 填进 `llm_request.cacheable_contents_token_count`。单跳响应或持久化会话重载后未记录首跳字段时才回退至 `prompt_token_count`。',
        '**指标口径保持完整**：遥测与费用监控仍然读取累计 `prompt_token_count`，两者各司其职互不污染。',
        '**精准计数 `invocations_used`**：只有当历史缓存事件的 `invocation_id` 不同于当前 `current_invocation_id` 且缓存处于激活态（`cache_name is not None`）时，才把复用次数加 1，同一轮内多步工具调用不会虚增复用次数。',
      ],
    },
    {
      heading: '2. 前缀占比缩放、模型下限门禁与失效重建',
      body: [
        '在 `src/google/adk/models/gemini_context_cache_manager.py` 中，ADK 进一步解决了“整段提示词达标，但真正送进缓存的前缀不达标”的第二层陷阱：',
      ],
      bullets: [
        '**按字符占比缩放实测 Token**：`_estimate_cacheable_prefix_tokens()` 用 `system_instruction + tools + contents[:cache_contents_count]` 的字符估算除以整请求估算得到 `ratio = min(1.0, prefix_estimate / full_estimate)`，再乘以实测 `full_tokens`；若请求全是非文本多模态载荷（`full_estimate <= 0`），则保守回退使用 `full_tokens` 不误跳过缓存。',
        '**命名模型硬下限 + 负缓存**：`_minimum_cache_tokens()` 对 `gemini-2.5-*` 设下限 `2,048`、对 `gemini-3*` 设下限 `4,096`（微调模型与自定义端点返回 `None` 交由服务端权威裁决）。一旦某 `(cache_scope, model)` 明确报错不支持显式缓存，立刻加入进程内 `_models_without_explicit_caching` 集合，后续请求零试错直通。',
        '**先验旧前缀指纹再扩展**：缓存过期后，先按旧 `previous_cache_contents_count` 复核指纹；指纹一致才清理旧缓存并扩展到当前最大可缓存前缀重建，指纹不一致则退回仅携带指纹的 `CacheMetadata`，避免把动态指令误纳入缓存链。',
      ],
    },
  ],
  invariants: [
    '显式缓存准入必须优先读取 `initial_prompt_token_count`（首跳输入大小），绝不直接拿多跳累计 `prompt_token_count` 替代。',
    '送往 `caches.create` 前必须同时通过用户配置的 `cache_config.min_tokens` 与命名模型显式缓存下限（2.5 为 2,048 / 3.x 为 4,096）两道门槛。',
    '只有当旧缓存由本管理器创建（`cache_name` 与 `created_at` 均非空）时才执行 `cleanup_cache`，避免误删调用方预先传入的外部静态缓存。',
    '本地 4 chars/token 缩放估算仅用于前置防 400 门禁，严禁用于计费或成本对账。',
  ],
  crossRepoCompare: [
    {
      repo: 'anomalyco/opencode',
      approach: '隐式 Prompt Cache 保护：通过 `age <= ttl - 30s` 门禁控制后台预计算摘要，且暂存不提前替换前缀',
      tradeoff: 'OpenCode 面向隐式前缀缓存（如 Anthropic/OpenAI），重在“不提前打碎前缀”；Google ADK 则面向 Gemini 显式 `CachedContent` API，需要主动管理缓存创建、指纹校验、下限估算与失效清理。',
    },
    {
      repo: 'volcengine/OpenViking',
      approach: '在透明 Gateway 层用 Redis Lua + `prefix_chain` 固定历史注入块位置以维持隐式缓存命中',
      tradeoff: 'OpenViking 跨协议无侵入；ADK 深度集成 Gemini GenAI SDK 显式缓存原语，可精准剥离已缓存前缀减少网络传输字节。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.09',
      ref: '85662c9',
      url: 'https://github.com/google/adk-python/commit/4f9780792182156887ad2b3e6dbd4cac73d17073',
      change: '首次建立 Google ADK 显式上下文缓存源码拆解：覆盖首跳 `initial_prompt_token_count` 准入修正（commit `4f97807`）、前缀占比缩放与模型下限门禁。',
    },
  ],
  engineeringChecklist: [
    '多跳工具续跑场景下，把“首跳输入 Token（用于缓存准入）”和“累计输入 Token（用于费用观测）”拆成两个字段，不要混用。',
    '调用服务端显式缓存创建接口前，按实际可缓存前缀占整请求的字符比例缩放实测 Token，并与模型最低缓存阈值比对，避免高频 400 报错。',
    '对不支持显式缓存的模型按 `(backend, project, location, api_version, model)` 维度做负缓存，避免每轮请求白白多打一次失败的建缓存 RPC。',
  ],
  relatedLessonIds: ['context-engineering', 'memory-and-long-running'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-context-engineering'],
};

export default teardown;
