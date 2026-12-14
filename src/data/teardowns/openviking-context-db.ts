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
  title: 'volcengine/OpenViking 上下文数据库深拆：四级分层按需加载、密钥封存与保缓存 Gateway 内核',
  subtitle: '直读 openviking/retrieve/context_assembler、privacy/seal.py 与 openviking_gateway/kernel.py：看字节火山引擎如何用文件系统范式重构 Agent 记忆与无侵入注入',
  difficulty: '专家',
  readMinutes: 12,
  oneLiner:
    '字节火山引擎 OpenViking 将记忆、技能与代码资源统一抽象为可按 URI 寻址的分层文件系统，通过单请求四级按需装配（`uri / abstract / overview / full` + 跨轮冷却账本）、Fail-Closed 凭证自动封存（`seal_texts`）以及带 Redis Lua 原子锚点的框架无关 Gateway，把上下文检索、隐私脱敏与 Prompt Cache 保护合成一套基础设施。',
  keyFindings: [
    '**四级按需分层装配（`tiers.py` + `pipeline.py`）**：每个候选条目固定携带 URI，按 `uri → abstract（直接取向量载荷，0 读成本）→ overview（目录读 `.overview.md` 边车、代码抽 AST 骨架、记忆取 `# Summary`、长文取标题树+前 400 字）→ full` 逐级加深；配合 `RecallLedger` 跨轮去重冷却（`cooled_uris`）与请求级 `query_embed_cache_scope()` 消除重复嵌入。',
    '**Fail-Closed 凭证自动封存（`privacy/seal.py`）**：`seal_texts()` 在隐私服务不可用或超限时直接报错拒放（绝不把未脱敏文本假装已封存），支持 `enroll=True` 在分布式 `enroll_lock` 租约下自动发现并入库新密钥（`<rule>-<6char>`），输出携带 `_seal_revision(credential_revision, settings)` 供下游缓存失效校验。',
    '**框架无关 `MemoryKernel` Gateway（`openviking_gateway/kernel.py`）**：以透明代理拦截 OpenAI / Anthropic / Codex / Pi 请求，用 `prefix_chain` + Redis Lua 脚本（`kernel_state_swap.lua` / `kernel_replay_put.lua`）固定历史注入锚点保住 Prompt Cache，用 `sent_history()` 剥离客户端转成普通文本重发的未签名 thinking 防锚点漂移，并用 `Budget.paused()` 让压缩摘要调用不侵占记忆准备超时预算。',
  ],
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
      heading: '1. 四级细节解析与“不越界加深”原则（`tiers.py` + `pipeline.py`）',
      body: [
        '传统 RAG 把召回的文档整段塞进 Prompt，既爆 Token 又污染上下文。`openviking/retrieve/context_assembler/tiers.py` 与 `pipeline.py` 把单次上下文装配拆成 `uri`、`abstract`、`overview`、`full` 四个明确层级，并针对不同资产类型做了精细分派：',
      ],
      bullets: [
        '**零读开销的 `abstract` 与按需预取**：`abstract` 直接来自向量检索载荷，不触发文件系统读 IO；`assemble_context()` 只对 `needs_content()` 为真或摘要超长需要降级（`oversized_abstract_needs_body`）的候选条目调用 `prefetch_contents()`，并用 `asyncio.Semaphore(READ_CONCURRENCY)` 控并发。',
        '**多模态 `overview` 提取**：目录节点读取专属边车文件 `{base_uri}/.overview.md`（且目录永远不展开 `full`，防止整棵子树灌爆上下文）；代码文件走 AST 骨架提取（`extract_skeleton_result`）；记忆文件抽取 `# Summary` 段落；普通长文档提取最多 24 级标题树 + 首段前 400 字。',
        '**守住“不擅自暴露原文”边界**：`abstract_substitute()` 注释写得非常清楚——当普通资源或 Skill 缺失 `abstract` 时，宁可退化为裸 `uri` 也不擅自读取正文 `overview`，只有本来摘要就是全文的类别才允许退化到 `overview`。',
        '**跨轮去重账本（`RecallLedger`）与单飞嵌入缓存**：通过 `cooled_uris` 避免连续几轮重复把同一条记忆灌给模型；`query_embed_cache_scope()` 让同一次请求里扩展出的多条子查询在多目标检索间共享同一份在途 Embedding 计算。',
      ],
    },
    {
      heading: '2. Fail-Closed 隐私封存引擎（`privacy/seal.py`）',
      body: [
        '把企业代码和对话送进记忆库前，最大的合规风险是 API Key、Token 与内网凭证泄漏。`openviking/privacy/seal.py` 实现了一套分布式一致的密钥封存管线：',
      ],
      bullets: [
        '**分布式租约防重复注册**：当 `SealText(enroll=True)` 检测到尚未注册的新凭证时，`_enroll()` 申请跨 Worker 的 `privacy.enroll_lock(ctx)` 租约，在锁内重新加载最新 `revision` 匹配器后再写入 `AUTO_CATEGORY`（键名 `<detector_rule>-<6位随机码>`），防止并发请求把同一密钥注册出多份引用。',
        '**严格 Fail-Closed 与版本指纹**：隐私服务缺失直接抛 `FailedPreconditionError`，单次超过 `SEAL_MAX_ENROLLMENTS = 1024` 或超替换/字节上限抛 `ResourceExhaustedError`；返回的 `_seal_revision()` 把凭证库 revision 与 `never_mask` / `custom_rules` 的 SHA-256 指纹绑定，确保策略一改缓存立刻失效。',
      ],
    },
    {
      heading: '3. 框架无关 `MemoryKernel` Gateway：透明注入如何保住 Prompt Cache？',
      body: [
        '在 `openviking_gateway/kernel.py` 中，OpenViking 做了一个极具工程价值的透明代理内核，无需修改 Codex、Claude Code 或 Pi 的源码就能接入记忆与压缩：',
      ],
      bullets: [
        '**不可变历史回放锚点（`prefix_chain` + Redis Lua）**：普通代理每次把新召回的记忆塞进 system prompt 会导致整段 Prompt Cache 失效。OpenViking 通过 `prefix_chain(messages)` 识别历史前缀哈希，把每轮已注入的记忆块与工具状态经原子 Lua 脚本（`kernel_replay_put.lua` / `kernel_state_swap.lua`）锚定在对应轮次原位重放，前缀字节级不变。',
        '**修复客户端 Thinking 重发漂移**：`sent_history()` 专门处理部分模型返回未签名 thinking、而 Pi 等客户端将其转成普通文本块回传的问题——通过 `thinking:<digest>` 状态键识别并剥离这些转写文本，保证历史锚点精准命中。',
        '**检索 Fail-Open 降级与 `Budget.paused()`**：`enhance()` 给记忆准备加了严格耗时预算，超时或存储异常时记录 `degrade(metrics, ...)` 并直接转发 `degraded_body`（必要时剥离签名 thinking）；而内部触发压缩摘要时用 `with budget.paused():` 暂停倒计时，防止长摘要误杀记忆准备预算。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-10-E1）：压缩摘要异常降级退避（#8907）与会话提交期记忆目录合并（#8521）',
      body: [
        '在 Gateway 透明压缩场景下，模型生成摘要时可能意外发起工具调用、输出不完整或返回空文本；同时，在长期运行的多轮记忆抽取中，实体与偏好目录下容易长出大小写变体或同义重复目录，但在无目录锁并发提交时若盲目迁移卡片又可能覆盖并发修改。',
        '2026-12 上游合入 `#8907`（`104af1b`）与 `#8521`（`b30a5da`）分别收口了这两条生产边界（源码核验提交 `3dac919`）：',
      ],
      bullets: [
        '**压缩摘要工具输出检查、一次保缓存重试与 60s 退避（`#8907`）：** Chat Completions 与 Responses 摘要请求在携带 `tools` 时将 `tool_choice` 设为 `"none"`（不影响其缓存前缀）；Anthropic 为保住 Prompt Cache 保留客户端 `tool_choice`。若摘要回复仍调了工具，`adapter.summary_text()` 抛 `SummaryError("summary_tool_call")`，`kernel.py` 通过 `adapter.refuse_calls(ask, response, TOOLS_UNAVAILABLE)` 把原回复与拒绝结果追加在原请求之后**再问一次**（延续前缀复用缓存）。若**第二次仍触发工具调用或空摘要/异常**，进入 `compaction_failed()` 记录 `failed_at`、追加 `compaction_failed` 降级标记并透出 `X-OpenViking-Degraded` 响应头；在随后 `BACKOFF_SECONDS`（60 秒）退避窗口内，后续请求直接跳过压缩（记 `compaction_failed = "backoff"`）并**照常发送完整历史**。因此该压缩机制是软优化而非硬 Token 上限——若压缩后仍超阈值（`still_over_threshold`）或退避期透传完整历史，最终硬上下文上限仍由上游模型服务强制把关。',
        '**会话提交期合并重复记忆目录与写入前快照复验（`#8521`）：** `ExtractLoop` 与 `MemoryUpdater`（`openviking/session/memory/memory_updater.py`）支持在会话提交时对实体/偏好目录发起受控合并与重命名（偏好目录限定仅合并大小写变体），并在真正落盘前执行快照复验。若单张源卡片在抽取与写入之间发生并发变动而未通过校验，`_skip_unverified_directory_replacements()` 仅将该受损源卡片及其受影响目标移出本批删除/迁移集合并**保留原卡片**，同批内其余无关卡片的写入照常继续，避免“一卡冲突拖垮整批提交”。',
        '**`memory_diff.json` 审计记录区分迁移来源：** `SessionCompressorV3._build_memory_diff()` 与 `_merge_memory_diffs()` 新增 `directory_merges` 字段，并按 `directory_migration` 标记区分普通卡片移动（记入 `updates`）与目录合并迁移（目标记入 `adds`、源记入 `deletes`），保证归档审计精确反映合并轨迹。',
      ],
      callout: {
        type: 'insight',
        title: '边界说明',
        content:
          '`#8907` 的退避降级遵循 Gateway 一贯的 Fail-Open 原则：宁可带 `X-OpenViking-Degraded` 透传完整历史，也不因摘要器故障卡死主会话；`#8521` 明确保持普通卡片写入无目录级大锁，依赖写入前快照复验与单卡跳过兜底并发安全。以上均基于 `104af1b` 与 `b30a5da` 源码与单测核验。',
      },
    },
    {
      heading: '5. 2026.12 演进（T-10-E2 / T-10-E3）：检索去重改按召回计数（#8925）与串行责任迁至 QueueFS（#9275）',
      body: [
        '在 2026-12 中旬的两轮演进中，OpenViking 分别修正了上下文装配去重时钟的语义，并清除了外部任务服务中遗留的进程内投递保护：',
      ],
      bullets: [
        '**T-10-E2 · 检索去重改按召回请求计数与冷却边界（`#8925`，固定提交 `840e997d`）：** 此前 `RecallLedger` 用会话消息总数 `_resolve_turn(session)` 当时钟且用 `<` 判断冷却，导致 `dedup_turns=1` 实际不生效，且归档轮转易错位。现在 `ledger.py` 取消消息数时钟，改为持久化 `updated_turn` 并在每次召回时推进 `ledger._turn = (_record_turn(ledger._data, "updated_turn") or 0) + 1`（缺失/不可读则从 `1` 起算，**已有账本继续从原值递增**），`cooled_uris()` 改为 `self._turn - served_turn <= self._dedup_turns`——因此返回某 URI 后，接下来 **N 次召回跳过、第 N+1 次重新具备资格**（单测覆盖 `dedup_turns=1` 与 `5`）。在 `pipeline.py` 中，即使本轮召回为空（`served=[]`，如摘要判定 `no_relevant`）也调用 `ledger.record(served)` 推进已有账本的时钟，但未返回的候选不会进入冷却；若账本本身为空且 `served=[]`，`record()` 跳过写盘（冷会话不建文件，读失败后的空召回也不会抹空旧账本）。注意：**重新具备资格只表示移出冷却集，不等于下次必定被召回**。',
        '**T-10-E3 · 撤掉进程内投递保护，串行责任转移至 `QueueFS`（`#9275`，固定提交 `f94b4d56`）：** 此前 `ExternalTaskService` 在进程内维护目标占用与执行保护，并在 `core.py` 启动恢复阶段调用 `queue_manager.get_queued_tasks()` 恢复占用表以兼容升级前无 `serial_key` 的旧消息。`#9275` 移除了进程内过渡保护与 `get_queued_tasks()`，同账号同目标的带键 Compile 任务完全依赖 `QueueFS` 的 `serial_key` 串行投递；不同目标的带键任务仍可并行；而支持 `serial_key` 前入队的无键旧消息**没有同目标串行保护**，因此文档明确要求升级前先排空旧队列。需严格区分三件事：**`QueueFS` 投递串行**、**`Task/Work` 持久状态恢复**、以及**外部动作恰好执行一次**——三者互不等同，不能混写。',
      ],
      callout: {
        type: 'warning',
        title: '核验范围说明',
        content:
          '上述两项演进均基于固定提交 `840e997d`（`#8925`）与 `f94b4d56`（`#9275`）源码与单测静态核验，上游合入不等同于已随正式版本发布。',
      },
    },
  ],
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
