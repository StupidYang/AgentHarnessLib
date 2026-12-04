import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'mem0-fact-update',
  repo: 'mem0ai/mem0',
  repoUrl: 'https://github.com/mem0ai/mem0',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'cae3d8cda89437863e047a311688d7f44cceef60',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'mem0ai/mem0 V3 分阶段批处理记忆管线深拆：单次 LLM 增量抽取、UUID 防幻觉与作用域隔离',
  subtitle: '直读 mem0/memory/main.py：看 Mem0 如何从老版双次 LLM 增删改演化为 V3 单次增量抽取 + 批量嵌入 + 哈希去重 + 严格多租户作用域防越权',
  difficulty: '进阶',
  readMinutes: 10,
  oneLiner:
    'Mem0 最新版（V3 Phased Batch Pipeline）将过去的“事实抽取 + 二次冲突决策”双调用合并为单次 `ADDITIVE_EXTRACTION_PROMPT` 增量抽取，前置检索 `top_k=10` 已有记忆并用整型序号映射真实 UUID 防止模型幻觉，后置通过批量嵌入、MD5 批内外双重去重、BM25 词形还原与严格 `_strip_identity_keys` 作用域隔离完成高吞吐写入。',
  keyFindings: [
    '**V3 五阶段单调用批处理管线（`_add_to_vector_store`）**：Phase 0 从本地 DB 取当前 `session_scope` 最近 10 条消息上下文 → Phase 1 向量检索 `top_k=10` 既有记忆并把 UUID 映射成连续整数 `0..9` 防幻觉 → Phase 2 单次 `ADDITIVE_EXTRACTION_PROMPT` 抽取新事实（失败显式抛 `LLMError` 而非静默返回 `[]`）→ Phase 3 批量嵌入（失败自动降级逐条嵌入）→ Phase 4/5 做批内外 MD5 哈希去重与 `lemmatize_for_bm25` 预处理。',
    '**作用域防注入安全加固（`_build_filters_and_metadata`）**：针对历史越权问题（`#6655`），强制对调用方传入的 `input_metadata` 执行 `_strip_identity_keys()` 剥离 `user_id` / `agent_id` / `run_id`，身份作用域只允许来自显式参数且三者至少填其一；`_build_session_scope()` 还会对 `%` / `&` / `=` 做 URL 级转义，防止构造畸形 ID 撞穿其他会话的上下文缓存。',
    '**遥测脱敏与非破坏性配置深拷贝（`_safe_deepcopy_config`）**：按“运行时白名单 → 精确敏感词黑名单 → 后缀黑名单（`*_password` / `*_secret`）”三层策略自动擦除配置中的凭证，当配置含不可深拷贝的客户端对象时优雅降级为字典重建克隆。',
  ],
  sourceFiles: [
    {
      path: 'mem0/memory/main.py',
      symbol: '_add_to_vector_store / _build_filters_and_metadata / _build_session_scope / _safe_deepcopy_config',
      role: '核心记忆引擎：V3 五阶段单调用批处理写入管线、UUID 整型防幻觉映射、批内外 MD5 去重与多租户身份作用域隔离',
    },
    {
      path: 'mem0/memory/storage.py',
      symbol: 'SQLiteManager',
      role: '本地 SQLite 历史与近期消息持久化存储，支撑 `get_last_messages(session_scope, limit=10)` 与审计历史追踪',
    },
    {
      path: 'mem0/configs/prompts.py',
      symbol: 'ADDITIVE_EXTRACTION_PROMPT / AGENT_CONTEXT_SUFFIX',
      role: 'V3 增量事实抽取系统提示词及纯 Agent 作用域（有 `agent_id` 无 `user_id`）专属后缀',
    },
  ],
  diagramTitle: 'mem0ai/mem0 · V3 五阶段单调用批处理记忆写入管线（commit cae3d8c）',
  diagramCaption:
    'Mem0 V3 通过将已有记忆（整型防幻觉 ID）与近期对话一并送入单次增量抽取，显著压低延迟和 Token 成本，并在写入前以 MD5 哈希和作用域剥离守住去重与隔离边界。',
  diagramSvg: `<svg viewBox="0 0 820 318" width="820" height="318" role="img" aria-label="Mem0 V3 分阶段批处理记忆管线">
  <defs>
    <marker id="m0-mem-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="m0-mem-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="290" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">mem0ai/mem0 · V3 Phased Batch Pipeline (Single-Call Additive Extraction)</text>

  <!-- Phase 0-1 -->
  <rect x="34" y="58" width="218" height="118" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">Phase 0–1 召回与映射</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">剥离 metadata 越权身份键</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">取近 10 条历史 + top_k=10 记忆</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">UUID → 整型 "0".."9" 防幻觉</text>
  <text x="143" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">转义 session_scope 分隔符</text>

  <line x1="252" y1="116" x2="290" y2="116" stroke="var(--accent)" stroke-width="2" marker-end="url(#m0-mem-accent)" />

  <!-- Phase 2 -->
  <rect x="296" y="58" width="228" height="118" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="700">Phase 2 单次增量抽取</text>
  <text x="410" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">ADDITIVE_EXTRACTION_PROMPT</text>
  <text x="410" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">纯 Agent 域追加专用后缀</text>
  <text x="410" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">JSON 容错解析 + extract_json</text>
  <text x="410" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">LLM 异常显式抛 LLMError</text>

  <line x1="524" y1="116" x2="562" y2="116" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#m0-mem-ok)" />

  <!-- Phase 3-5 -->
  <rect x="568" y="58" width="218" height="118" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="677" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">Phase 3–5 批嵌与去重</text>
  <text x="677" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">embed_batch (失败降级逐条)</text>
  <text x="677" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">MD5 查重：existing ∪ seen</text>
  <text x="677" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">lemmatize_for_bm25 词形化</text>
  <text x="677" y="154" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">无新事实时仍持久化原消息</text>

  <!-- Bottom: Error Semantics -->
  <rect x="34" y="196" width="752" height="88" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="220" fill="var(--warn-text)" font-size="12.5" font-weight="700">关键语义演进：为什么 V3 不再静默吞掉 LLM 异常？</text>
  <text x="52" y="242" fill="var(--text-secondary)" font-size="11.5">• 早期实现捕获 LLM 异常直接 return []，导致上游完全无法区分“429/5xx/超时故障”与“本轮对话确实没抽到新事实”</text>
  <text x="52" y="262" fill="var(--text-secondary)" font-size="11.5">• V3 改为显式 raise LLMError 暴露给调用方做重试/降级，同时在抽到空数组时依然把原始消息写入 session DB 保连续性</text>
</svg>`,
  sections: [
    {
      heading: '1. 从双次 LLM 决策到 V3 单次增量抽取的演进',
      body: [
        'Mem0 早期最著名的模式是“第一次调 LLM 抽事实列表，第二次调 LLM 逐条对比旧记忆输出 `ADD / UPDATE / DELETE / NOOP`”。但在真实生产中，两次串行 LLM 调用带来双倍延迟和大量重复 Token。',
        '在最新源码 `mem0/memory/main.py` 的 `_add_to_vector_store()` 中，Mem0 已经演进为 **V3 Phased Batch Pipeline**：',
      ],
      bullets: [
        '**把上下文与旧记忆一次喂齐**：Phase 0 先从 SQLite 取当前 `session_scope` 的最近 10 条消息（`last_messages`），Phase 1 用整段新消息向量检索 `top_k=10` 已有记忆，然后把真实 UUID 映射为连续整型字符串 `"0".."9"`（防止 LLM 输出编造或拼错的长 UUID）。',
        '**单次 `ADDITIVE_EXTRACTION_PROMPT` 增量抽取**：Phase 2 一次生成新事实集合；如果仅传了 `agent_id` 而无 `user_id`，自动拼接 `AGENT_CONTEXT_SUFFIX` 切换为 Agent 自身视角。',
        '**批嵌入 + 双重 MD5 去重 + BM25 词形化**：Phase 3 优先走 `embed_batch()` 一次打包所有新事实（报错则优雅回退逐条嵌入），Phase 4–5 同时比对既有检索结果的 `existing_hashes` 和当前批次内 `seen_hashes` 跳过重复文本，并用 `lemmatize_for_bm25()` 预计算词形以支撑后续混合检索。',
      ],
    },
    {
      heading: '2. 多租户作用域安全边界与故障可区分性',
      body: [
        '在把记忆 SDK 接入多用户生产服务时，最容易出现“元数据注入越权”和“静默吞错丢记忆”两类隐蔽故障。Mem0 在 `main.py` 中做了两项非常务实的加固：',
      ],
      bullets: [
        '**剥离自由元数据里的身份键**：`_build_filters_and_metadata()` 在拷贝 `input_metadata` 时立刻调用 `_strip_identity_keys()` 清除其中可能夹带的 `user_id`、`agent_id`、`run_id`，防止调用方通过自由字段把记忆塞进未授权作用域（issue `#6655`）；同时校验三者至少提供一个，否则抛 `VALIDATION_001`。',
        '**结构化转义 `session_scope`**：`_build_session_scope()` 按键名排序拼接 `user_id=...&agent_id=...&run_id=...`，并先对 `%`、`&`、`=` 做百分号转义，防止类似 `user_id="a&agent_id=b"` 的分隔符碰撞攻击。',
        '**区分“无事实”与“模型挂了”**：Phase 2 捕获 LLM 异常后不再静默 `return []`，而是显式 `raise LLMError` 交由上游做重试或切换备用模型；而当模型正常返回空列表时，仍坚持调用 `self.db.save_messages(messages, session_scope)` 保持对话流水完整。',
      ],
    },
  ],
  invariants: [
    '自由 `input_metadata` 中携带的任何身份键（`user_id`/`agent_id`/`run_id`）必须在写入前被剥离，身份作用域只能来自显式函数参数。',
    '送给 LLM 参照的既有记忆必须用短整型序号替代原始 UUID，杜绝长 UUID 幻觉或拼写截断。',
    '单批次抽取结果必须同时对“库中已有哈希”和“本批已见哈希”去重，防止同一轮对话里模型重复吐出两条完全一致的事实。',
    '当 `infer=False` 直存模式遇到 `role == "system"` 或缺失 `role`/`content` 的消息时，自动跳过不污染向量库。',
  ],
  crossRepoCompare: [
    {
      repo: 'getzep/graphiti',
      approach: '双时间轴知识图谱（`valid_at`/`invalid_at` + `created_at`/`expired_at`）非破坏性边失效',
      tradeoff: 'Graphiti 在时间线推理与多跳实体关系上强得多，但依赖图数据库；Mem0 V3 只需向量库 + SQLite，单次 LLM 调用即可完成增量抽取与批嵌入，接入门槛最低。',
    },
    {
      repo: 'volcengine/OpenViking',
      approach: '文件系统 URI 四级分层加载（`uri/abstract/overview/full`）+ 透明 Gateway 保缓存注入',
      tradeoff: 'OpenViking 更偏上下文操作系统与代码/文档分层装配；Mem0 则专注轻量级、框架无关的个人/Agent 事实记忆抽取与检索 SDK。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: 'cae3d8c',
      url: 'https://github.com/mem0ai/mem0/commit/cae3d8cda89437863e047a311688d7f44cceef60',
      change: '首次建立 Mem0 V3 源码拆解：覆盖单调用五阶段增量抽取管线、UUID 防幻觉映射、批内外 MD5 去重与作用域防注入加固。',
    },
  ],
  engineeringChecklist: [
    '把“事实抽取”和“对比旧记忆”合并到单次 LLM 调用，并用整型映射（`0..N`）替代原始 UUID 喂给模型防幻觉。',
    '多租户记忆写入前必须从自由 `metadata` 中剥离 `user_id`/`agent_id`/`run_id`，并对作用域拼接键做分隔符转义。',
    '永远区分“LLM 调用报错（应显式抛异常触发重试）”与“模型正常返回空事实列表（正常落盘对话记录）”。',
    '批量嵌入加逐条回退与批内 MD5 去重，既降低延迟又避免单条异常文本拖垮整批写入。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
