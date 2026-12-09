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
  title: 'getzep/graphiti 双时间轴知识图谱深拆：乱序写入失效推理、将来时归一化与四作用域混合检索',
  subtitle: '直读 graphiti_core/edges.py、edge_operations.py、temporal_edge_utils.py 与 search.py：看 Zep 如何用双时间轴解决 Agent 记忆“事实过期与冲突”难题',
  difficulty: '专家',
  readMinutes: 11,
  oneLiner:
    'Graphiti 为每条知识图谱事实边（`EntityEdge`）同时维护“事件真实有效期（`valid_at` / `invalid_at`）”与“系统入库生命周期（`created_at` / `expired_at`）”两条时间轴：不仅能在新事实到来时精准截断旧矛盾边，还能在**历史事件乱序补录**时自动让老事实被既有新事实反过来失效，同时用正则守卫阻止将来时计划和软截止日期污染时间边界。',
  keyFindings: [
    '**双时间轴模型 + 乱序补录双向失效（`_apply_temporal_invalidation`）**：每条 `EntityEdge` 区分事件时间（`valid_at` / `invalid_at`）与事务时间（`created_at` / `expired_at`）。当一条新抽出的边与已有候选边矛盾时：若已有边更晚生效（`candidate.valid_at > resolved_edge.valid_at`，说明正在乱序补录旧日志），系统会把**新入库的旧边**立即标记为 `invalid_at = candidate.valid_at` 与 `expired_at = now`；反之则由 `resolve_edge_contradictions()` 截断既有旧边，且自动跳过时间区间本就不重叠的边。',
    '**将来时与软截止日期归一化（`normalize_future_temporal_bounds`）**：LLM 经常把“计划周五前完成”错误抽成 `valid_at = 周五` 或 `invalid_at = 周五`。`temporal_edge_utils.py` 用三组正则（`_FUTURE_ASSERTION_RE` / `_DEADLINE_RE` / `_ONGOING_STATE_END_RE`）强制把将来时承诺的 `valid_at` 钳制到发言时刻 `reference_time`，并清除不伴随持续态结束词（如 `until`/`expires`）的软截止日期 `invalid_at`。',
    '**四作用域并发混合检索 + 多后端抽象（`search.py`）**：单次 `search()` 按需只算一次 `query_vector`（若全走全文/BFS 则直接跳过嵌入调用），经 `semaphore_gather` 并发检索 `edges`、`nodes`、`episodes`、`communities` 四个作用域，组合全文 BM25 + 余弦向量 + BFS 图遍历，并支持 RRF、MMR、节点距离与 Cross-Encoder 重排，底层透明适配 Neo4j / FalkorDB / Amazon Neptune。',
  ],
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
      heading: '1. 双时间轴模型与乱序补录的双向失效算法',
      body: [
        '向量库记忆最大的硬伤是“新旧事实并存”：用户上个月说“我在上海工作”，今天说“我搬到深圳了”，单纯相似度检索会把两条事实一起召回。Graphiti 在 `graphiti_core/edges.py` 与 `edge_operations.py` 中用**非破坏性双时间轴边失效**解决这一难题：',
      ],
      bullets: [
        '**四时间戳保留字段**：`ENTITY_EDGE_RESERVED_KEYS` 显式保护 `created_at`、`expired_at`、`valid_at`、`invalid_at` 与 `reference_time` 不被用户自定义属性覆盖。旧事实永不物理删除，而是通过打上 `invalid_at` 与 `expired_at` 从“当前有效态”退入“历史可回溯态”。',
        '**处理历史乱序补录（`_apply_temporal_invalidation`）**：很多真实系统会事后批量导入历史邮件或旧日志。函数先按 `valid_at` 升序排列所有矛盾候选边，如果发现已有候选边的 `candidate.valid_at > resolved_edge.valid_at`，说明新入库的是更早的历史事实——系统直接把新边自身截断为 `invalid_at = candidate.valid_at` 并设 `expired_at = now`，绝不倒过来把更新的现实覆盖掉。',
        '**不重叠区间豁免（`resolve_edge_contradictions`）**：在真正截断旧边前，先判断两段区间是否天然不重叠（`edge.invalid_at <= resolved.valid_at` 或 `resolved.invalid_at <= edge.valid_at`），不重叠的历史段直接 `continue` 跳过；仅对 `edge.valid_at < resolved.valid_at` 的重叠旧边写入 `edge.invalid_at = resolved.valid_at`。',
      ],
    },
    {
      heading: '2. 为什么需要 `normalize_future_temporal_bounds` 正则守卫？',
      body: [
        '纯靠 LLM 抽取时间戳有一个高频翻车点：面对“Alice plans to finish the migration by Friday”这类将来时句子，模型常常把 `valid_at` 标成周五（导致今天查不到这条计划），或者把 `invalid_at` 标成周五（导致过了周五计划自动从记忆消失）。',
        '`graphiti_core/utils/maintenance/temporal_edge_utils.py` 用确定性规则兜底修复了这个问题：',
      ],
      bullets: [
        '**将来时钳制 `valid_at`**：命中 `_FUTURE_ASSERTION_RE`（`will` / `plans to` / `scheduled to` / `committed to` 等）且 `valid_at` 为空或晚于 `reference_time` 时，一律将 `valid_at` 钳制回发言时刻 `reference_time`，因为“她做出这项计划”这个事实在发言当下就已经成立。',
        '**区分软截止日期与状态终止**：若语句命中 `_DEADLINE_RE`（`by` / `before` / `deadline` / `due on`）但未命中 `_ONGOING_STATE_END_RE`（`until` / `expires` / `stops` / `no longer`），直接把模型误填的未来 `invalid_at` 清空为 `None`。',
      ],
    },
    {
      heading: '3. 四作用域并发混合检索与多图数据库抽象',
      body: [
        '`graphiti_core/search/search.py` 展示了生产级图谱记忆检索的性能优化细节：',
      ],
      bullets: [
        '**按需延迟嵌入**：只有当配置中任一作用域启用了 `cosine_similarity` 或 `mmr` 重排时才调用 `embedder.create()` 生成 `search_vector`；纯全文/BFS 查询完全省去 Embedding 网络往返。',
        '**四作用域受控并发**：使用 `semaphore_gather` 并发执行 `edge_search`、`node_search`、`episode_search`、`community_search`，外层包裹 `_trace_phase` OpenTelemetry span，支持用 `bfs_origin_node_uuids` 与 `center_node_uuid` 做局部子图邻域扩展和图距离重排。',
        '**多图后端操作抽象**：`Edge` 与检索层优先委托给 `driver.graph_operations_interface`，透明适配 Neo4j、FalkorDB 与 Amazon Neptune，并保留标准 Cypher 回退路径。',
      ],
    },
    {
      heading: '4. 2026.12 演进（T-12-E1）：Graphiti 1.0 RC 强制组作用域与 Namespace 接口迁移',
      body: [
        '在 0.32.x 及之前版本中，Graphiti 允许不传 `group_id`（自动回退到空字符串 `""` 或 FalkorDB 的 `"_"` 默认图），并且按 UUID 读/删节点与边时直接挂载在 `EntityNode.get_by_uuid()` / `EntityEdge.delete()` 等模型类静态方法上，容易在多租户/多 Agent 共享图库时意外跨组越权读取或污染默认组。',
        '2026-12 合入 `main` 的 **Graphiti 1.0.0rc1**（PR `#2305`，提交 `73499b8`，详见上游 `MIGRATION.md`）彻底收紧了组作用域契约（原双时间轴语义保持不变）：',
      ],
      bullets: [
        '**强制显式 `group_id` 与非空 `group_ids`：** 移除 `get_default_group_id()` 及默认组回退。所有写入与按 UUID 读/删操作必须传入非空 `group_id: str`（仅允许 ASCII 字母、数字、`-`、`_`，否则抛 `GroupIdValidationError`）；所有列表与检索接口（`search`、`search_`、`retrieve_episodes` 等）必须传入非空 `group_ids: list[str]`（空列表或含非法字符直接拒绝）。按 UUID 写/读前还会经 `driver.graph_ops.get_group_ids_by_uuid()` 核对存储记录的组归属，跨组访问直接抛 `GroupIdValidationError`。',
        '**数据库操作迁出模型类至 Namespace：** `Node` / `Edge` 模型退回纯数据结构，持久化 CRUD 统一迁移到 `graphiti.nodes.*`（`NodeNamespace`）和 `graphiti.edges.*`（`EdgeNamespace`），由实例统一持有 `driver` 与 `embedder`。',
        '**查询过滤下推与多图库差异：** 单组/多组过滤条件直接下推到图查询；在多图隔离架构的 FalkorDB 上，`@handle_multiple_group_ids` 装饰器对多组查询按 `group_id` 拆分成单图并发执行再合并结果，且历史 `"_"` 记录路由至 `default_db`。Neo4j / Neptune 升级前必须先将 0.x 遗留的 `group_id = ""` 数据迁移至显式组 ID。',
      ],
      callout: {
        type: 'warning',
        title: 'RC 合入 ≠ 1.0 GA 正式发布',
        content:
          '本次核验基于合入 `main` 的 `1.0.0rc1`（`73499b8`）源码与 `MIGRATION.md`，尚未等同于 1.0.0 GA 正式版；上游明确 `0.32.x` 分支仅维护安全 CVE 补丁。若线上使用双组数据（如 `tenant_a` / `tenant_b`）迁移验证，需分别覆盖单组精确命中、多组合并检索与空 `group_ids=[]` 拒绝三条路径。',
      },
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
