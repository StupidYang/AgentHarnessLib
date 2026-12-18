import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-context-db',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'ed367d762ddb2fed535f58291487a25cf6d68004',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'volcengine/OpenViking 上下文数据库：怎么给任意 Agent 无痛加记忆，还不爆窗、不泄密、不毁缓存？',
  subtitle: '看字节火山引擎如何用“四级按需展开 + 严进宽出代理网关 + 召回冷却账本”做成通用记忆底座',
  difficulty: '专家',
  readMinutes: 10,
  oneLiner:
    '传统 RAG 把搜出来的长文档整篇糊进 Prompt，既贵又吵；每次塞进 System Prompt 还会把 Prompt Cache 打碎。字节火山引擎 OpenViking 把记忆和代码做成按 URI 寻址的“四级目录”，配上一个透明代理网关：**按预算逐级展开**、**把记忆钉在原轮次保缓存**、**密钥脱敏失败就拒放，记忆查不到就直接放行不卡对话**。',
  keyFindings: [
    '**先给目录和摘要，真需要才读全文（四级按需展开）**：搜出来的资源分 `URI → 摘要(零读磁盘) → 概览(代码抽骨架/长文抽标题) → 全文` 四档，而且目录永远封顶在概览层，绝不会把整个文件夹灌爆上下文。',
    '**一紧一松两条红线：隐私绝不放过，检索绝不卡人**：密钥封存（`seal_texts`）只要服务挂了或超限就直接报错拦截（Fail-Closed），绝不放行未脱敏密钥；但记忆检索一旦超时或异常，网关立刻降级透传原对话（Fail-Open），保证主聊天不卡死。',
    '**透明网关无侵入接入，靠“原位锚点”保住 Prompt Cache**：不用改 Codex、Claude Code 或 Pi 一行代码，挂上代理即可生效；每轮注入的记忆会用前缀哈希钉死在那一轮原位重放，前缀一个字节不变。',
  ],
  storyGuide: {
    scenario:
      '**OpenViking** 是字节火山引擎开源的“上下文与记忆数据库”。假如你平时用 Codex、Claude Code 或 Pi，想给它们统一加上长期记忆和代码库检索，但又不想去魔改每个工具的源码。',
    problem:
      '传统外挂 RAG 一旦接进来通常会踩三个坑：搜出来的文档整篇塞进去直接撑爆窗口；每轮把新记忆塞进 System Prompt 直接把昂贵的 Prompt Cache 打碎；检索服务偶尔超时还把整个聊天卡死。',
    options: [
      {
        name: '方案 A：在每个 Agent 里硬编码接向量库',
        how: '逐个修改 Codex / Claude Code / Pi 的源码，在每轮提问前查向量库拼进 System Prompt。',
        pros: '能拿到应用内部全部状态。',
        cons: '每个工具都要改一遍、升级就冲突，而且每轮改 System Prompt 必毁 Prompt Cache。',
      },
      {
        name: '方案 B：透明代理，但每次把搜到的全文直接塞进去',
        how: '把请求拦截转发，搜到什么文档就全文贴进对话。',
        pros: '无侵入，不用改客户端。',
        cons: '长文档瞬间撑爆窗口、噪声明显，且容易把密钥原样传给云端。',
      },
      {
        name: '方案 C：透明网关 + 四级按需展开 + 严进宽出 + 原位保缓存',
        how: '像文件系统一样按 URI 分四级（URI/摘要/概览/全文）按预算展开；密钥脱敏失败必拦截，记忆检索超时直接放行；记忆钉在原轮次保缓存。',
        pros: '零代码改动通吃主流 Agent、省 Token、保 Prompt Cache、既防泄密又不卡聊天。',
        cons: '需要在本地或服务端常驻一层代理网关。',
        chosen: true,
      },
    ],
    whyThis:
      '记忆底座要想跨框架复用，必须做到**对上层 Agent 零侵入**；要想敢在生产长期开着，必须同时守住**预算不爆、缓存不碎、隐私不漏、检索不卡人**四条底线。',
    solutionSteps: [
      '**四级按需展开**：把代码、文档和记忆分成 `URI → 摘要 → 概览（代码抽骨架） → 全文` 四档，按剩余预算逐级展开，目录永远封顶在概览层。',
      '**脱敏 Fail-Closed，检索 Fail-Open**：密钥脱敏服务挂了直接拦住不发；记忆检索挂了立刻透传原对话，绝不卡死主聊天。',
      '**原位锚点保 Prompt Cache**：第 N 轮注入的记忆会记下前缀哈希，后续原位重放，前面历史一个字节不变。',
      '**召回冷却防复读**：同一条记忆短时间内不会每轮反复硬塞，省 Token 也减少干扰。',
    ],
  },
  sourceFiles: [
    {
      path: 'openviking/retrieve/context_assembler/tiers.py',
      symbol: 'overview_from_content / tier_text / start_tier / abstract_substitute / prefetch_contents',
      role: '四级细节解析器：目录 `.overview.md` 边车、代码 AST 骨架（`extract_skeleton_result`）、记忆 `# Summary` 块与受并发信号量控制的按需预取',
    },
    {
      path: 'openviking/retrieve/context_assembler/pipeline.py',
      symbol: 'assemble_context / _context_reranker / RecallLedger',
      role: '单次 HTTP 往返完成“意图扩展 → 跨轮去重冷却 → 嵌入缓存扇出检索 → 按需读正文 → 预算规划 → 渲染/改写”全流水线',
    },
    {
      path: 'openviking/privacy/seal.py',
      symbol: 'seal_texts / _enroll / _replace_all / _seal_revision',
      role: 'Fail-Closed 密钥与敏感凭证封存引擎：跨 Worker 分布式 `enroll_lock` 去重注册、Unicode 码点精确替换与策略指纹版本号',
    },
    {
      path: 'openviking_gateway/kernel.py',
      symbol: 'MemoryKernel.enhance / sent_history / identity / Budget.paused',
      role: '框架无关记忆网关内核：不可变前缀链锚定、未签名 thinking 归一化、超时/故障自动降级透传（`degraded_body`）与压缩耗时暂停计时',
    },
    {
      path: 'openviking_gateway/cache.py',
      symbol: 'TTLCache',
      role: '进程内单飞（single-flight）有界 LRU+TTL 缓存：同 key 共享在途 `asyncio.Task` 并用 `asyncio.shield` 防单请求取消拖死并发读',
    },
    {
      id: 'openviking-preset-profile-filter',
      commitSha: '2c81ac11b7d6e4650993c2f7291a5c407c0c1f78',
      path: 'openviking/retrieve/context_assembler/gather.py',
      symbol: 'preset_directory_uris',
      lines: [238, 292],
      role: '演进（2c81ac11）：按 `preset_directory_uris(ctx)` 与路径分类精确过滤预设内部 `profile.md`，避免误杀同名普通用户资源。',
    },
    {
      id: 'test-openviking-profile-md',
      commitSha: '2c81ac11b7d6e4650993c2f7291a5c407c0c1f78',
      path: 'tests/retrieve/test_context_assembler_pipeline.py',
      symbol: 'test_flat_retrieval_skips_preset_directories',
      lines: [1118, 1170],
      role: '演进（2c81ac11）：对照 `viking://resources/docs/profile.md`（保留）与预设记忆/技能目录下的 `profile.md`（过滤）。',
    },
  ],
  diagramTitle: 'volcengine/OpenViking · 四级分层上下文装配、密钥封存与保缓存 Gateway 架构（commit ed367d7）',
  diagramCaption:
    '请求进入 OpenViking Gateway 后先走锚点识别与密钥封存，再通过单次 assemble_context 按预算从 abstract/overview/full 分层装配并固定注入锚点，超时或故障时安全降级透传。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="OpenViking 分层上下文装配与 Gateway 架构">
  <defs>
    <marker id="ov-mem-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="ov-mem-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">volcengine/OpenViking · 4-Tier Context Assembler + Secret Sealing + Cache-Safe Gateway</text>

  <!-- Step 1: Gateway & Privacy Seal -->
  <rect x="34" y="58" width="218" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. Gateway 锚定与封存</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">prefix_chain + Lua 原子锚点</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">sent_history 剥离重发 thinking</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">seal_texts Fail-Closed 脱敏</text>
  <text x="143" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">Budget.paused 隔离压缩耗时</text>

  <line x1="252" y1="118" x2="288" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#ov-mem-accent)" />

  <!-- Step 2: Single-RTT Context Assembler -->
  <rect x="294" y="58" width="234" height="122" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="411" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">2. 单次往返分层装配</text>
  <text x="411" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">RecallLedger 跨轮去重冷却</text>
  <text x="411" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">query_embed_cache_scope 复用</text>
  <text x="411" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">仅对需正文的条目并发预取</text>
  <text x="411" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">plan_entries 按 max_tokens 分配</text>

  <line x1="528" y1="118" x2="564" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#ov-mem-ok)" />

  <!-- Step 3: 4 Detail Tiers -->
  <rect x="570" y="58" width="216" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="678" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 四级细节视图 (tiers.py)</text>
  <text x="678" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">L0: uri / abstract (向量零读)</text>
  <text x="678" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">L1: overview (AST/标题/.overview)</text>
  <text x="678" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">L2: full (目录锁定上限 overview)</text>
  <text x="678" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">缺失 abstract 安全退化至 uri</text>

  <!-- Bottom: Safety & Degrade -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="224" fill="var(--warn-text)" font-size="12.5" font-weight="700">生产可靠性防线：隐私 Fail-Closed vs 检索 Fail-Open</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• 记忆检索/规划器超时或存储异常 → MemoryKernel.enhance 自动降级透传 degraded_body，绝不阻塞主对话</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• 密钥封存服务不可用或超限（&gt;1024 注册 / 超字节上限）→ 强抛异常 Fail-Closed，绝不放行未脱敏凭证</text>
</svg>`,
  sections: [
    {
      heading: '1. 怎么做到“搜出 20 条记忆，却只花极少 Token”？四级渐进展开',
      body: [
        '做记忆检索最怕“一搜就全量塞原文”。OpenViking 像人查资料一样分成四级：`uri`（只有路径）→ `abstract`（向量库里自带的一句话摘要，不读磁盘）→ `overview`（代码文件自动抽函数骨架、目录读 `.overview.md`、长文抽标题树）→ `full`（完整正文）。',
        '单次请求按预算精打细算：目录永远最多给到 `overview` 防止灌爆；缺失摘要时宁可退回裸 `uri` 也不擅自读全文；同一次请求扩展出的多条子查询还会复用同一份 Embedding 计算。',
      ],
    },
    {
      heading: '2. 隐私严防死守 vs 网关保缓存无痛接入',
      body: [
        '企业代码进记忆库，最怕 API Key 泄露和代理把缓存打碎。OpenViking 把这两件事分别做到了极致：',
      ],
      bullets: [
        '**密钥封存（Fail-Closed）**：检测到新密钥时加分布式锁去重注册并替换为脱敏占位符，任何服务异常或超限都直接拒放，绝不把明文密钥漏进记忆库。',
        '**透明网关保缓存（Fail-Open）**：代理层不改写 System Prompt，而是根据历史前缀哈希把每轮注入的记忆钉在对应轮次原位重放，还会自动剥离部分客户端把未签名 thinking 转成普通文本带来的漂移；如果记忆服务超时，立刻降级透传原对话，绝不拖死主流程。',
      ],
    },
    {
      heading: '3. 2026.12 连续三次架构收口：摘要降级、去重冷却与队列串行',
      body: [
        '2026 年 12 月，OpenViking 在生产边界上连修了四个非常真实的坑（完整 PR 与固定提交见底部演进日志）：',
      ],
      bullets: [
        '**摘要器跑偏调了工具怎么办？** 给摘要请求设 `tool_choice: "none"`（Anthropic 为保缓存保留原设置）；如果模型还是硬调了工具，网关会追加一条“工具不可用”拒绝回复并**延续原前缀再问一次**；二次还失败就打上 `X-OpenViking-Degraded` 降级头并退避 60 秒——退避期直接发完整历史，所以这是软优化而非硬 Token 上限。',
        '**记忆目录长重了怎么安全合并？** 会话提交时可自动合并重复目录（偏好目录只合并大小写变体），落盘前先复验快照：万一某张卡片刚好被并发改过，只跳过这张冲突卡片保留原件，同批其他写入照常完成，并在 `memory_diff.json` 里清清楚楚记下合并记录。',
        '**检索去重改按“召回次数”计数**：以前拿消息总数当冷却时钟导致 `dedup_turns=1` 压根没用；现在每次召回时钟 +1，返回过某条 URI 后接下来 N 次跳过、第 N+1 次重新有资格入选（空召回也会推进已有账本时钟，但没返回的候选不会进冷却；重新有资格不等于必定被召回）。',
        '**撤掉进程内锁，同目标串行交回 `QueueFS`**：外部编译任务不再靠进程内内存表防并发，完全交由底层 `QueueFS` 按 `serial_key` 串行投递（升级前须先把无键旧消息排空；且明确区分投递串行、任务状态恢复和外部动作恰好一次）。',
      ],
    },
    {
      heading: '4. 2026.12 演进（2c81ac11）：叫 `profile.md` 的用户资源为何不再从装配结果里消失？',
      body: [
        '如果过滤内部档案文件时只按后缀 `endswith("/profile.md")` 一刀切，用户放在普通文档目录里的 `viking://resources/docs/profile.md` 也会被误删。提交 `2c81ac11` 在 `context_assembler/gather.py`（L238-292）中结合 `preset_directory_uris(ctx)` 与 URI 分类结构精确判断——只有位于预设记忆/档案作用域下的 `profile.md` 才会被过滤，普通资源目录下的同名 `profile.md` 与技能引用文件均正常保留（`test_context_assembler_pipeline.py` L1118-1170 静态核验，不泛化至所有文件名或检索模式）。',
      ],
      evidence: ['openviking-preset-profile-filter', 'test-openviking-profile-md'],
    },
  ],
  verification: {
    input: '固定提交 `2c81ac11` 的 `context_assembler/gather.py` 与 `test_context_assembler_pipeline.py`：对照普通资源 `profile.md` 与预设内部 `profile.md`。',
    assertion: '仅过滤预设作用域目录下的内部 `profile.md`，保留同名普通用户资源。',
    result: '本轮未在本地安装 OpenViking 依赖运行 pytest；结论基于固定提交源码与单测静态核对，并通过 `npm run check:sources` 在线校验引用。',
    limit: '未运行本地 pytest，不泛化至所有文件名或检索模式。',
  },
  invariants: [
    '目录型 URI 的细节上限严格封顶在 `.overview.md`（`tier_text(..., "full")` 对目录返回 `None`），防止误把整个目录子树展开进上下文。',
    '`seal_texts()` 严格遵循 Fail-Closed：任何服务不可用、超字节上限或超注册/替换数量上限都必须抛错，绝不静默返回未封存原文。',
    '`TTLCache.get()` 对同 key 并发请求共享单条 `asyncio.Task` 并用 `asyncio.shield` 保护，单个调用方取消不会连坐取消底层加载任务，且异常时仅当条目仍是当前失败任务才弹出缓存。',
    '`MemoryKernel.enhance()` 对记忆检索与规划器故障严格遵循 Fail-Open：任何超时或后端错误都降级为无记忆透传，保障主代理可用性。',
  ],
  crossRepoCompare: [
    {
      repo: 'TencentCloud/TencentDB-Agent-Memory',
      approach: 'Local-First Proxy（`InjectionPipeline` 9 锚点钩子 + `HookCacheRepo` 预热）+ 四类结构化资产（Chat / Skill / LLM-Wiki / Code-Graph）',
      tradeoff: '两者都走“透明代理无侵入接入 + 保缓存注入”路线；OpenViking 强在文件系统 URI 统一抽象、代码 AST 骨架分层与内置 Fail-Closed 密钥封存，腾讯云则强在 9 个细粒度注入锚点与 Skill/Wiki/Code-Graph 企业资产治理。',
    },
    {
      repo: 'getzep/graphiti',
      approach: '双时间轴知识图谱（Neo4j/FalkorDB/Neptune）维护实体-关系边及其 `valid_at`/`invalid_at` 演化',
      tradeoff: 'Graphiti 在时间线冲突推理与多跳实体关系检索上更强；OpenViking 则天然适合代码仓库、文档目录与大体积会话的分层按需加载。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'ed367d7',
      url: 'https://github.com/volcengine/OpenViking/commit/ed367d762ddb2fed535f58291487a25cf6d68004',
      change: '首次建立字节火山引擎 OpenViking 源码拆解：覆盖四级细节装配、跨轮去重账本、Fail-Closed 密钥封存与保缓存 Gateway 内核。',
    },
    {
      date: '2026.12.09',
      ref: '104af1b (#8907) / #8521',
      url: 'https://github.com/volcengine/OpenViking/commit/104af1ba9ab72870bc58839d2f60210192a7276c',
      change:
        '【T-10-E1 演进】摘要回复若误调工具先经 `refuse_calls` 保缓存重试一次，二次失败则记 `compaction_failed`（透出 `X-OpenViking-Degraded`）并进入 60s 退避、期间透传完整历史（非硬 token 上限）；会话提交期支持合并重复记忆目录，写入前快照复验若单卡并发变动则经 `_skip_unverified_directory_replacements` 仅跳过该卡保留原件、其余写入继续，并在 `memory_diff.json` 记录 `directory_merges`。',
    },
    {
      date: '2026.12.14',
      ref: '840e997d (#8925)',
      url: 'https://github.com/volcengine/OpenViking/commit/840e997d97dd238f436be9a471ebd894bba47232',
      change:
        '【T-10-E2 演进】`RecallLedger` 取消消息数时钟，改按召回请求递增 `updated_turn` 并用 `<= dedup_turns` 判冷却（跳过后 N 次、第 N+1 次重新具备资格，覆盖 N=1/5 及已有账本续计）；空召回推进已有账本时钟但不将未返回候选置入冷却，冷会话/读失败不空写覆盖；重新具备资格不等于必定召回。',
    },
    {
      date: '2026.12.14',
      ref: 'f94b4d56 (#9275)',
      url: 'https://github.com/volcengine/OpenViking/commit/f94b4d56a11a29d6df4124f0256882a6b3a5d545',
      change:
        '【T-10-E3 演进】移除 `ExternalTaskService` 进程内过渡保护与 `QueueManager.get_queued_tasks()`，同目标 Compile 串行责任完全交由 `QueueFS` 的 `serial_key` 承担（不同目标仍可并行，升级前须排空无键旧消息）；明确区分投递串行、Task/Work 状态恢复与外部动作恰好一次。',
    },
    {
      date: '2026.12.16',
      ref: '2c81ac11',
      url: 'https://github.com/volcengine/OpenViking/commit/2c81ac11b7d6e4650993c2f7291a5c407c0c1f78',
      change:
        '【T-10-E4 演进】`gather.py` 按 `preset_directory_uris(ctx)` 与路径分类精确过滤预设内部 `profile.md`，保留同名普通用户资源（静态核验，未运行 pytest）。',
    },
  ],
  engineeringChecklist: [
    '不要把召回的记忆/文档全部塞原文：建立 `uri → abstract（向量载荷零读）→ overview（AST/标题树）→ full` 四级阶梯，并给目录设死 `overview` 上限。',
    '在透明记忆代理中，用前缀哈希锚定历史轮次的注入块原位重放，避免每轮改写 System Prompt 打碎 Prompt Cache。',
    '把“检索链路 Fail-Open（超时直接透传原请求）”与“隐私脱敏 Fail-Closed（异常直接拦截拒放）”的故障策略严格分开。',
    '进程内高频元数据缓存使用 single-flight + `asyncio.shield`，防止并发击穿和单个慢请求取消拖垮同 key 其他请求。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
