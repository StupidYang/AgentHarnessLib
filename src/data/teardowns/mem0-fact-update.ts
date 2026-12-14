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
  title: 'mem0ai/mem0 V3 记忆管线：怎么把“抽事实 + 查重更新”压成一次模型调用，还防多租户串数据？',
  subtitle: '看 Mem0 V3 如何砍掉一半模型调用、用“短数字编号”防 UUID 幻觉，并堵死元数据越权漏洞',
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner:
    'Mem0 早期每次存记忆要串行调两次大模型（先抽事实，再比对旧记忆决定增删改），又慢又贵。V3 直接把两步合成**一次增量抽取**：提前查出最近对话和最相关的 10 条旧记忆，把长 UUID 换成 `"0".."9"` 防模型瞎编，一次抽完再批量算向量、MD5 去重落库。',
  keyFindings: [
    '**两次调用合成一次，顺手防 UUID 幻觉**：先把最近 10 条对话和向量搜出来的 10 条旧记忆一起喂给模型，并把复杂的 UUID 映射成短整数 `"0".."9"`，让模型一次只抽新增事实，既省一半延迟又防拼错 ID。',
    '**批量算向量 + 双重 MD5 查重 + 报错不装死**：新抽出的事实优先打包一次批量嵌入（失败自动退回逐条）；写入前同时跟库里已有记忆和本批刚抽出的记忆比对 MD5 去重；模型报错直接抛 `LLMError`，不再静默返回空列表让调用方分不清是“没新事实”还是“接口挂了”。',
    '**严防多用户串数据**：强制剥离自由 `metadata` 里夹带的 `user_id`/`agent_id`/`run_id`，身份只能由显式参数传入；拼接会话作用域键时对特殊分隔符做转义，防止畸形 ID 撞穿别的会话。',
  ],
  storyGuide: {
    scenario:
      '**Mem0** 是目前最流行的开源 AI 长期记忆层之一，用来从用户的聊天记录里自动提炼“我吃素”“我在用 Python 3.12”这类个人事实并存进向量库。',
    problem:
      '早期版本每存一次记忆要串行调两次大模型（先抽事实，再逐条比对旧记忆决定增删改），既慢又贵；而且把长串 UUID 喂给模型经常被拼错，多用户场景下还容易因为自由 `metadata` 覆盖 `user_id` 酿成串数据事故。',
    options: [
      {
        name: '方案 A：不查重，所有聊天直接切片塞向量库',
        how: '把用户说的每句话直接向量化入库。',
        pros: '写入极快、零大模型开销。',
        cons: '库里很快堆满重复和自相矛盾的废话，检索质量断崖下跌。',
      },
      {
        name: '方案 B：两阶段串行调用大模型（先抽再比）',
        how: '第一次调 LLM 抽事实，第二次再把新事实和旧记忆喂给 LLM 做增删改决策。',
        pros: '职责清晰、逻辑直观。',
        cons: '延迟和费用翻倍，且模型容易把长 UUID 抄错导致更新失败。',
      },
      {
        name: '方案 C：单次增量抽取 + 短整数 ID 映射 + 批向量/MD5 去重',
        how: '提前查出最近对话和最相关 10 条旧记忆，把 UUID 映成 `"0".."9"` 一次抽完，再批量算向量、MD5 去重并强隔离租户身份。',
        pros: '砍掉一半大模型延迟和费用，防 UUID 幻觉，批内外双重去重且堵死多租户越权。',
        cons: '单次提示词需要同时携带上下文与旧记忆，对提示词设计要求更高。',
        chosen: true,
      },
    ],
    whyThis:
      '记忆写入是在每轮对话背后高频触发的“隐形开销”。把两次 LLM 合成一次、再用确定性的短整数映射和 MD5 去重兜底，是兼顾成本、速度与准确率的直接解法。',
    solutionSteps: [
      '**一次调用合二为一**：先拉出最近 10 条对话和向量最相关的 10 条旧记忆，一起交给模型只抽“增量新事实”。',
      '**短数字 `"0".."9"` 防 UUID 幻觉**：绝不让模型直接抄写 36 位长 UUID，改完再由代码映射回真实 ID。',
      '**批量算向量 + 双重 MD5 去重**：新事实一次批量嵌入（失败自动回退逐条），同时对库内旧记忆和本批新记忆做 MD5 去重；模型报错直抛 `LLMError` 不装死。',
      '**租户身份硬隔离**：剥离自由 `metadata` 里偷带的 `user_id`/`agent_id`/`run_id`，并对会话键做分隔符转义。',
    ],
  },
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
      heading: '1. 为什么 Mem0 V3 要砍掉“二次冲突决策”，改成单次增量抽取？',
      body: [
        '以前 Mem0 最出名的流程是“第一次调 LLM 抽新事实，第二次再调 LLM 对照旧记忆输出 ADD/UPDATE/DELETE”。真放到线上跑，每次对话后要串行等两次大模型，延迟翻倍、Token 也浪费不少。',
        'V3 把流水线重新拉直：先从本地 SQLite 拿最近 10 条对话、从向量库搜出最相关的 10 条旧记忆，把旧记忆的 UUID 全换成 `"0".."9"` 塞进同一次提示词里，让模型一步直接吐出真正的新增事实；接着一次批量算完向量（失败再降级逐条算）、用 MD5 把库里已有的和本批重复的事实全滤掉，顺手做好 BM25 词形预处理，又快又省钱。',
      ],
    },
    {
      heading: '2. 接入多用户生产环境，它重点补了哪两个安全与排障坑？',
      body: [
        '记忆 SDK 上线后最隐蔽的两类事故，一是串租户，二是吞报错。Mem0 V3 给出了很务实的示范：',
      ],
      bullets: [
        '**不信自由字段里的身份 ID**：写入前直接把调用方自由 `metadata` 里夹带的 `user_id`/`agent_id`/`run_id` 全删掉，只认函数显式参数；拼接会话键时把 `%`/`&`/`=` 转义，防止类似 `user_id="a&agent_id=b"` 拼出越界键。',
        '**报错和“无新事实”严格分开**：以前模型超时或 429 报错时直接 `return []`，上游还以为“这段对话没啥可记的”，结果静默丢了记忆。V3 改成直接抛 `LLMError` 让上层重试；只有模型正常返回空数组时，才照常把原对话存进本地库保持连续性。',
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
