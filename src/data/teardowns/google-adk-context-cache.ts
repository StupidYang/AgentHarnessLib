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
  title: 'Google ADK 怎么给 Gemini 建显式上下文缓存，才不会动不动撞上 400 报错？',
  subtitle: '拆解 google/adk-python：为什么多跳工具调用不能用累计 Token 算缓存门槛，以及前缀按比缩放和模型下限门禁',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    '调 Gemini 的显式上下文缓存接口（`caches.create`）时，最容易踩的坑就是高频报 `400 INVALID_ARGUMENT`——因为多步工具调用后，响应里的总 Token 数其实是“好几跳加起来的累计值”，拿它判断缓存门槛会严重虚高。Google ADK 把“首跳真实大小”和“累计费用用量”彻底拆开，再按实际可缓存前缀占比缩放估算、对照模型硬下限把关，把无效的 400 请求拦在了发出去之前。',
  keyFindings: [
    '**缓存准入只看“第一跳”有多大，绝不拿多跳累计总用量凑数**：一轮跑了 5 次工具调用，总输入 Token 看着很大，但单次请求的前缀可能根本不够建缓存门槛。ADK 专门从事件里取首跳输入大小（`initial_prompt_token_count`）做准入基线（只在单跳或重载缺失该字段时才回退），而费用监控照常保留累计总值。',
    '**按“真正要缓存的前缀占比”缩放估算，并对照 Gemini 2.5 / 3.x 硬下限**：送进缓存的只是系统提示词 + 工具定义 + 前面几轮历史，而不是整条请求。ADK 按前缀字符占比去缩放实测 Token 数，再对照模型硬下限（`gemini-2.5-*` 至少 `2,048`、`gemini-3*` 至少 `4,096`；微调/自定义端点交由服务端裁决）把关。',
    '**跨轮复用才计数，遇到不支持的模型自动记入黑名单**：同一轮内多步工具调用不会虚增缓存复用次数；如果某个模型明确报错不支持显式缓存，立刻按 `(scope, model)` 记进负缓存黑名单，后续请求零试错直通。',
  ],
  storyGuide: {
    scenario:
      '**Google ADK (`adk-python`)** 是 Google 官方的 Agent 开发套件。用 Gemini 跑长对话时，可以通过“显式上下文缓存（`caches.create`）”把固定的系统提示词和前面历史提前存到服务端，后面每轮直接复用，大幅省钱提速。',
    problem:
      'Gemini 显式缓存有硬性最低 Token 门槛（如 2.5 要 2,048、3.x 要 4,096），不够门槛直接报 `400 INVALID_ARGUMENT`。但在多步工具调用里，接口返回的总输入 Token 其实是“好几跳加起来的累计值”，拿它判断门槛会严重虚高，导致频繁盲发建缓存请求撞 400 报错。',
    options: [
      {
        name: '方案 A：直接拿累计 `prompt_token_count` 判门槛',
        how: '只要上一轮总输入 Token 超过阈值，就直接调 `caches.create`。',
        pros: '一行判断搞定。',
        cons: '多跳累计值虚高 + 没扣掉不可缓存的新消息，频繁撞 400 白打失败 RPC。',
      },
      {
        name: '方案 B：每次建缓存前多调一次 `count_tokens` 接口',
        how: '先单独发一次网络请求让服务端精确算一遍前缀 Token 数。',
        pros: '数字绝对准确。',
        cons: '每轮平白多一次网络往返延迟，拖慢主循环。',
      },
      {
        name: '方案 C：取首跳真实大小 + 按前缀占比缩放估算 + 模型下限与负缓存',
        how: '缓存准入专门读首跳 `initial_prompt_token_count`，再按“可缓存前缀 / 整请求”字符占比缩放，过模型硬下限才建缓存；不支持的模型记黑名单。',
        pros: '零额外网络往返就能拦住绝大部分 400 报错，且监控侧仍保留完整累计费用口径。',
        cons: '本地字符占比是估算值（仅防 400，绝不能拿来算真实账单）。',
        chosen: true,
      },
    ],
    whyThis:
      '在客户端用极低的本地计算把“肯定会 400 的请求”提前拦住，既省掉多余的 `count_tokens` 往返延迟，又避免了高频无效 RPC。',
    solutionSteps: [
      '**拆开“首跳大小”和“累计用量”**：缓存准入专门取 `initial_prompt_token_count`（缺失时才回退），费用监控照旧看累计值。',
      '**按可缓存前缀占比缩放实测 Token**：只算 `system + tools + 前缀历史` 占整请求的字符比例，去缩放实测 Token 数。',
      '**对照模型硬下限 + 不支持模型负缓存**：`gemini-2.5-*` 下限 2,048、`gemini-3*` 下限 4,096；遇到不支持显式缓存的模型立刻记黑名单免试错。',
      '**跨轮才递增复用计数，过期先验指纹再扩展**：同一轮多步工具不虚增次数，缓存过期后指纹未变才扩展重建。',
    ],
  },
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
      heading: '1. 为什么多步工具调用后，不能拿总 Token 数去判断是否该建缓存？',
      body: [
        '假设你的 Agent 在一轮里连续调了 4 次工具，每次发给模型的前缀其实只有 1,200 Token，但 4 跳加起来的累计输入 `prompt_token_count` 已经飙到了 5,000。如果你傻傻拿 5,000 去跟 Gemini 的建缓存门槛比，觉得“够了！快建缓存”，发出去就会直接撞上 `400 INVALID_ARGUMENT`。',
        'Google ADK 在 `context/_cache.py` 里把“建缓存准入”和“统计费用”彻底分成了两条账：',
      ],
      bullets: [
        '**建缓存只看首跳真实大小**：倒序找当前 Agent 最近一条带用量记录的事件，专门读取 `initial_prompt_token_count`（首跳输入大小）作为准入基线；只有在单跳响应或持久会话重载丢了这个字段时，才优雅回退到 `prompt_token_count`。',
        '**费用观测照旧看累计值**：监控和统计依然保留完整的多跳累计 `prompt_token_count`，两边互不干扰。',
        '**跨轮次才把复用次数 `+1`**：只有当新请求的 `invocation_id` 变了、且缓存确实在激活态时，才把 `invocations_used` 加 1；同一轮里的多步工具调用不会把复用次数虚报高。',
      ],
    },
    {
      heading: '2. 整条请求够大，不代表“能放进缓存的前缀”也够大',
      body: [
        '就算上一轮总 Token 过了门槛，真正送进 `caches.create` 的其实只有“系统提示词 + 工具定义 + 前面固定下来的历史”，最新一轮的用户提问并不在里面。`gemini_context_cache_manager.py` 又补上了三道细心的把关：',
      ],
      bullets: [
        '**按前缀占比缩放实测 Token**：拿可缓存前缀的字符估算除以整请求的字符估算，算出比例后再乘以实测 `full_tokens`（纯图片等非文本载荷则保守沿用 `full_tokens`）。这套 4 chars/token 的本地估算只用来在发 RPC 前拦住 400 报错，绝不能拿来算真实账单。',
        '**对照命名模型硬下限，不支持的模型直接记黑名单**：`gemini-2.5-*` 下限 `2,048`、`gemini-3*` 下限 `4,096`（微调模型和自定义端点交由服务端自己裁决）。只要服务端明确报错说某模型不支持显式缓存，立刻按 `(scope, model)` 记进负缓存黑名单，以后不再白打失败请求。',
        '**过期后先验指纹再扩展重建**：缓存过期时，先核对旧前缀的指纹有没有变——没变才清理旧缓存并把前缀扩展到当前最大范围重建；变了就只保留指纹等下一轮，防止把动态变化的指令错误地锁进缓存链。',
      ],
    },
    {
      heading: '3. 2026.12 演进：工具调用、代码与媒体部分如何参与前缀门槛估算？（`#8234`）',
      body: [
        '旧版 `_estimate_request_tokens` 只统计 `part.text` 的字符数，把工具调用、工具返回、可执行代码与媒体内容全当成 `0`——导致两种相反的误判：前缀里全是超大工具结果时一直不开缓存；而前缀很小、只是末尾挂了一个超大工具结果或图片时，又放行去调 `caches.create` 撞 `400`。`#8234`（`b25c0aa` / `1bc699f`）引入 `_part_character_count()` 统一补齐：',
      ],
      bullets: [
        '**工具与代码按文本/JSON 长度计入**：`function_call` 统计 `name + JSON(args)`，`function_response` 统计 `name + JSON(response)`，`executable_code` 与 `code_execution_result` 统计对应代码与输出长度。',
        '**媒体按每项 258 Token 估算**：每个图片/PDF 页等媒体部分统一按 `_MEDIA_PART_CHARACTER_COUNT = 258 * 4` 计入字符估算，防止尾部大图撑大整请求却让极小前缀溜过门禁。',
        '**三组对照与三口径分离**：① 前缀主要是大工具结果 → 顺利过门禁建缓存；② 仅尾部有大工具结果或媒体而前缀很小 → 拦住不调 `caches.create`；③ 整体小前缀 → 不建缓存。且始终区分**本地缓存准入估算**、**服务端缓存命中统计**与**供应商计费账单**，绝不混成一个数。',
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
    {
      date: '2026.12.15',
      ref: 'PR #8234 (b25c0aa / 1bc699f)',
      url: 'https://github.com/google/adk-python/pull/8234',
      change:
        '【T-22-E1 演进】`_part_character_count()` 将 `function_call`/`function_response`（名称+JSON）、代码执行与媒体（按 258 tokens/项）纳入前缀占比估算：大工具结果在前缀内可过门槛建缓存，仅在尾部时拦住小前缀防 400；明确区分缓存准入估算、命中统计与供应商计费。',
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
