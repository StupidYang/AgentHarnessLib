import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'graphiti-bitemporal',
  repo: 'getzep/graphiti',
  repoUrl: 'https://github.com/getzep/graphiti',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '736cc2a1bf96a375242c94d2642b5ecb1b1fe1e2',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'getzep/graphiti 双时间轴知识图谱：用户昨天说在上海、今天说搬深圳了，记忆怎么不打架？',
  subtitle: '看 Graphiti 如何用“现实时间 + 认知时间”双时间轴处理事实过期、历史乱序补录与 1.0 RC 组隔离',
  difficulty: '专家',
  readMinutes: 9,
  oneLiner:
    '普通向量库记忆一遇到事实变化就犯糊涂：把“以前在上海”和“现在在深圳”一起搜出来，要么干脆把旧记录物理删掉没法回溯。Graphiti 给图谱里的每条事实都贴上**两条时间轴**——现实里何时成立/失效、系统何时学到/推翻——新旧事实不打架、历史可回溯，连事后补录旧邮件也不会把现在的真相覆盖掉。',
  keyFindings: [
    '**不删旧事实，而是给它标上“何时失效”**：每条关系边记着四个时间戳（`valid_at`/`invalid_at` 现实有效期 + `created_at`/`expired_at` 系统认知期）。搬家后旧边不会被删，只是打上失效时间退居历史。',
    '**历史日志乱序补录，也不会倒过来覆盖现在**：如果今天突然导入一封去年的旧邮件说“我在上海”，系统发现图里已有更晚的“搬到深圳”，会自动把这条刚导入的旧事实截断为历史态，绝不覆盖当前真相；还用正则守卫修正大模型把“计划周五做完”误标成过期时间的毛病。',
    '**1.0 RC 彻底收紧多租户组隔离**：取消了容易串数据的默认空组，所有写入和按 UUID 读写必须显式传合法 `group_id`，搜索必须传非空 `group_ids`，数据库 CRUD 也从模型类统一迁到了 `graphiti.nodes.*` / `graphiti.edges.*`。',
  ],
  storyGuide: {
    scenario:
      '**Graphiti**（Zep 开源）是一个面向 AI Agent 的时序知识图谱引擎。真实世界的信息是会变的：用户去年住在上海，今天搬去了深圳；过两天你又导入了一封去年的旧邮件，里面还写着“我在上海”。',
    problem:
      '普通向量库只存静态文本，遇到事实变更就会同时搜出“在上海”和“在深圳”两条矛盾记录；如果粗暴把旧记录物理删掉，又没法回答“去年用户住在哪”；事后补录旧邮件更可能把现在的真相给覆盖掉。',
    options: [
      {
        name: '方案 A：普通向量库只追加不覆盖',
        how: '新旧事实全塞进向量库，靠相似度搜出来让模型自己猜。',
        pros: '写入简单，保留全部历史。',
        cons: '新旧矛盾事实一起召回，模型经常把过时信息当成现状。',
      },
      {
        name: '方案 B：发现新事实就直接删掉旧记录',
        how: '用户说搬去深圳，就把“在上海”那条记录直接 DELETE。',
        pros: '当前状态干净不冲突。',
        cons: '历史彻底丢失，无法做时间回溯，且乱序补录旧数据时极易误覆写。',
      },
      {
        name: '方案 C：双时间轴知识图谱（现实有效期 + 系统认知期）',
        how: '每条关系边同时记录“现实里何时生效/失效”和“系统何时学到/推翻”，旧事实不删而是标失效退居历史。',
        pros: '当前真相唯一清晰、任意历史时间点可回溯、乱序补录旧邮件也不会覆盖现在。',
        cons: '依赖图数据库与更复杂的边失效比对逻辑。',
        chosen: true,
      },
    ],
    whyThis:
      '企业级与个人长期记忆里，**事实随时间演进**是常态而非例外。双时间轴建模虽然比平面向量库重，但从根上解决了“新旧打架”和“乱序补录覆写真相”两大死穴。',
    solutionSteps: [
      '**每条边贴四枚时间戳**：`valid_at`/`invalid_at` 记现实世界有效期，`created_at`/`expired_at` 记系统认知期。',
      '**新事实到来时标旧边失效而非物理删除**：搬去深圳时，“在上海”的边被打上失效时间退居历史，查询现状不冲突、查去年也能答对。',
      '**乱序补录自动截断 + 计划时间防误标**：事后导入去年的旧邮件，发现图里已有更晚的新事实，会自动把旧邮件截断为历史态；同时用正则防止模型把“计划周五做完”误当成过期时间。',
      '**1.0 RC 强隔离 `group_id`**：取消默认空组，读写搜索必须显式传合法组 ID，彻底防多租户串图。',
    ],
  },
  sourceFiles: [
    {
      path: 'graphiti_core/edges.py',
      symbol: 'Edge / EpisodicEdge / EntityEdge / ENTITY_EDGE_RESERVED_KEYS',
      role: '图谱边数据模型：定义双时间轴保留字段（`created_at` / `expired_at` / `valid_at` / `invalid_at` / `reference_time`）与自定义属性清洗边界',
    },
    {
      path: 'graphiti_core/utils/maintenance/edge_operations.py',
      symbol: 'extract_edges / _apply_temporal_invalidation / resolve_edge_contradictions',
      role: '边抽取与矛盾消解核心：支持双向乱序失效判定、时间区间不重叠过滤与悬空端点物化（`materialize_dangling_endpoint_node`）',
    },
    {
      path: 'graphiti_core/utils/maintenance/temporal_edge_utils.py',
      symbol: 'normalize_future_temporal_bounds / apply_extracted_timestamps',
      role: '将来时断言与软截止日期正则守卫：防止“计划/承诺/截止”语句污染 `valid_at` 与 `invalid_at`',
    },
    {
      path: 'graphiti_core/search/search.py',
      symbol: 'search / edge_search / node_search / episode_search / community_search',
      role: '四作用域并发混合检索引擎：条件式延迟嵌入、OpenTelemetry 阶段追踪、RRF/MMR/Cross-Encoder 多策略重排',
    },
  ],
  diagramTitle: 'getzep/graphiti · 双时间轴边失效与四作用域混合检索管线（commit 736cc2a）',
  diagramCaption:
    '新 Episode 抽取出的 EntityEdge 先过将来时时间轴归一化，再与图谱中既有矛盾候选边做双向时间比较（兼容乱序补录），查询侧则并发融合四类图谱作用域。',
  diagramSvg: `<svg viewBox="0 0 820 326" width="820" height="326" role="img" aria-label="Graphiti 双时间轴边失效与混合检索流程">
  <defs>
    <marker id="gr-mem-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
    </marker>
    <marker id="gr-mem-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ok-text)" />
    </marker>
    <marker id="gr-mem-warn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--warn-text)" />
    </marker>
  </defs>

  <rect x="16" y="14" width="788" height="298" rx="14" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--accent)" font-size="13.5" font-weight="800">getzep/graphiti · Bi-Temporal Edge Invalidation + 4-Scope Hybrid Graph Search</text>

  <!-- Step 1: Extract & Future Normalize -->
  <rect x="34" y="58" width="218" height="122" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" />
  <text x="143" y="80" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700">1. 抽取与将来时归一化</text>
  <text x="143" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">extract_edges 抽事实与时间戳</text>
  <text x="143" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">将来时 valid_at 钳制至 ref_time</text>
  <text x="143" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">软 deadline 清除误标 invalid_at</text>
  <text x="143" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">强制统一 ensure_utc 时区</text>

  <line x1="252" y1="118" x2="288" y2="118" stroke="var(--accent)" stroke-width="2" marker-end="url(#gr-mem-accent)" />

  <!-- Step 2: Bi-Temporal Invalidation -->
  <rect x="294" y="58" width="244" height="122" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="416" y="80" text-anchor="middle" fill="var(--warn-text)" font-size="12.5" font-weight="800">2. 双向时间冲突失效</text>
  <text x="416" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">已有边更晚 (乱序补录旧史)</text>
  <text x="416" y="116" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">→ 令新边 invalid_at = 已有.valid_at</text>
  <text x="416" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">新边更晚 (正常事实更新)</text>
  <text x="416" y="152" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">→ 截断旧边 invalid_at &amp; expired_at</text>

  <line x1="538" y1="118" x2="574" y2="118" stroke="var(--ok-text)" stroke-width="2" marker-end="url(#gr-mem-ok)" />

  <!-- Step 3: 4-Scope Hybrid Search -->
  <rect x="580" y="58" width="206" height="122" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" stroke-width="1.6" />
  <text x="683" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">3. 四作用域并发检索</text>
  <text x="683" y="100" text-anchor="middle" fill="var(--text-secondary)" font-size="11">Edges / Nodes / Episodes / Comm</text>
  <text x="683" y="118" text-anchor="middle" fill="var(--text-secondary)" font-size="11">BM25 + Cosine + 图 BFS</text>
  <text x="683" y="136" text-anchor="middle" fill="var(--text-secondary)" font-size="11">RRF / MMR / 节点距离 / 精排</text>
  <text x="683" y="156" text-anchor="middle" fill="var(--text-muted)" font-size="10.5">Neo4j / FalkorDB / Neptune</text>

  <!-- Bottom: Bi-Temporal Axes Definition -->
  <rect x="34" y="200" width="752" height="92" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="52" y="224" fill="var(--text)" font-size="12.5" font-weight="700">为什么必须是“双时间轴”而不是简单覆盖更新？（edges.py）</text>
  <text x="52" y="246" fill="var(--text-secondary)" font-size="11.5">• 真实世界轴（valid_at → invalid_at）：回答“事实在现实世界何时成立、何时失效”，支持按任意历史时间点回溯</text>
  <text x="52" y="266" fill="var(--text-secondary)" font-size="11.5">• 系统认知轴（created_at → expired_at）：回答“Agent 何时学到、何时推翻该认知”，保留完整非破坏性审计轨迹</text>
</svg>`,
  sections: [
    {
      heading: '1. 为什么一定要用“双时间轴”？看两个真实场景就懂了',
      body: [
        '场景一（正常更新）：上个月用户说“我在上海工作”，今天说“我搬到深圳了”。Graphiti 不会物理删掉“在上海”，而是给它打上 `invalid_at = 今天` 和 `expired_at = 现在`——这样问“现在在哪”只答深圳，问“上个月在哪”还能准确答上海。',
        '场景二（乱序补录旧资料）：今天批量导入了去年的旧邮件写着“我在上海”，系统一比对发现库里已有更晚生效的“在深圳”，会反过来把这条**刚导入的旧边**截断到搬家那天，绝不让旧邮件把现在的事实覆盖掉。原本时间区间不重叠的多段历史（比如 A 公司 → B 公司 → 回到 A 公司）也会完整保留。',
      ],
    },
    {
      heading: '2. 为什么不能全信大模型抽的时间？正则守卫 + 按需混合检索',
      body: [
        '让大模型从自然语言里抽时间戳特别容易翻车：比如“Alice 计划周五前做完迁移”，模型常把生效时间标成周五（导致今天查不到），或者把失效时间标成周五（过了周五计划凭空消失）。',
        'Graphiti 用了很实用的确定性正则守卫：只要命中“计划/将要/承诺”这类将来时句式，生效时间强制拉回发言当下；只是说“周五前截止”而非“周五终止状态”的软期限，直接清空误填的失效时间。检索时则用信号量控制边、点、片段、社区四路并发，纯全文/图遍历查询甚至直接跳过算向量，省去多余 RTT。',
      ],
    },
    {
      heading: '3. 2026.12 演进（Graphiti 1.0 RC）：从“默认空组”到“强制显式组隔离”',
      body: [
        '老版本（0.32.x）允许不传 `group_id`（默认落进空字符串组），多租户共享一个图数据库时一不小心就会串数据。合入 `main` 的 **1.0.0rc1**（注意：这是合入主干的 RC，尚未等同 1.0 GA 正式版；详细迁移细节见底部演进日志）彻底收紧了边界：',
      ],
      bullets: [
        '**必须显式传组，空组直接报错**：所有写入和按 UUID 读/删必须传合法 `group_id`（且读写前核对原记录归属，跨组直接报 `GroupIdValidationError`）；列表与搜索必须传非空 `group_ids`，过滤条件直接下推到图查询（FalkorDB 多组会按图并发查完再合并）。',
        '**数据库读写搬家**：`Node` / `Edge` 模型退回纯数据结构，持久化读写统一改走 `graphiti.nodes.*` 与 `graphiti.edges.*`；Neo4j / Neptune 从 0.x 升级前需先把历史空组记录迁移到显式组 ID。',
      ],
    },
  ],
  invariants: [
    '`_apply_temporal_invalidation()` 的所有比较都依赖已解析并经 `ensure_utc` 归一化的日期，调用方必须先完成时间戳抽取与将来时归一化。',
    '若一条新边本身携带 `invalid_at`（说明抽取的已是过去结束的事件），系统自动补齐 `expired_at = now`，使其从入库起就处于已归档历史态。',
    '时间区间已严格分离的两条矛盾边（`a.invalid_at <= b.valid_at`）绝不互相改写失效时间，保住多段历史变迁（例如 A 公司 → B 公司 → 回到 A 公司）。',
    '`ENTITY_EDGE_RESERVED_KEYS` 中的端点与双时间轴保留字段在读取与写入属性时强制剥离，防止用户自定义属性污染图谱核心元数据。',
  ],
  crossRepoCompare: [
    {
      repo: 'mem0ai/mem0',
      approach: '向量相似度召回旧事实后交由 LLM 输出 `ADD / UPDATE / DELETE / NOOP` 离散操作直接改写记录',
      tradeoff: 'Mem0 部署极轻、无需图数据库；但直接 `UPDATE`/`DELETE` 会抹掉历史演变轨迹，而 Graphiti 的双时间轴保留了完整的时序真相与多跳关系。',
    },
    {
      repo: 'openai/codex',
      approach: '离线两阶段 Rollout 抽取 → Git Diff 巩固写入扁平 `MEMORY.md` 静态文件',
      tradeoff: 'Codex 的 Markdown 记忆零外部依赖、人类可直接打开编辑；Graphiti 则面向跨海量对话与多实体动态变化的高频结构化事实推理。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '736cc2a',
      url: 'https://github.com/getzep/graphiti/commit/736cc2a1bf96a375242c94d2642b5ecb1b1fe1e2',
      change: '首次建立 Graphiti 双时间轴知识图谱源码拆解：覆盖双向乱序失效、将来时/截止日期正则归一化与四作用域混合检索。',
    },
    {
      date: '2026.12.09',
      ref: '1.0.0rc1 (#2305)',
      url: 'https://github.com/getzep/graphiti/pull/2305',
      change:
        '【T-12-E1 演进】Graphiti 1.0 RC 取消默认空组，强制写入/按 UUID 读写传合法 `group_id`、列表与搜索传非空 `group_ids`（非法/跨组抛 `GroupIdValidationError`）；CRUD 从模型类迁移到 `graphiti.nodes.*` / `graphiti.edges.*` 命名空间，过滤条件按图库下推（FalkorDB 多组经 `handle_multiple_group_ids` 按图并发合并）。注：此为合入 `main` 的 RC 版本，非 1.0 GA。',
    },
  ],
  engineeringChecklist: [
    '记忆事实发生更新时不要直接物理 `DELETE` 或覆盖，改为打上 `invalid_at`（现实失效时间）与 `expired_at`（系统推翻时间），同时保留当前视图和历史审计。',
    '做时序冲突消解时必须考虑乱序补录：如果新入库事实比既有矛盾事实更早发生，应让新入库的旧事实被既有新事实截断，而不是反向覆盖。',
    '不要完全信任 LLM 抽出的时间字段：对将来时承诺（`will`/`plans to`）和软截止日期（`by Friday`）加确定性正则归一化守卫。',
    '多路混合检索按需计算 Query Embedding，并用并发信号量限制图谱四作用域（边/点/片段/社区）同时扇出。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
