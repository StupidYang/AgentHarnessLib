import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-memory-consistency',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'a293753e45e7a5b0bae2822e3701f737179cd15a',
  analyzedDate: '2026.12',
  sortOrder: 20261215,
  title: 'Google ADK 记忆一致性与检索深拆：回滚怎么不复活撤销内容、同秒事件怎么不互相吞掉？',
  subtitle: '拆解 google/adk-python #8141 / #8211 / a293753e：InMemory 不可检索回滚锚点、Vertex RAG 复合去重键与 Firestore 单次批查询',
  difficulty: '进阶',
  readMinutes: 9,
  oneLiner:
    'Google ADK 为不同后端提供了多种记忆服务，但各自曾踩过隐蔽的数据一致性坑：内存版增量写入曾丢掉回滚标记导致“已撤销的旧事实复活”；Vertex RAG 曾按时间戳单字段去重把同一秒里的多条不同对话吞掉；Firestore 曾为每个关键词各发一次 RPC 还静默吞错。三组提交分别在对应存储实现里补齐了边界——且彼此架构独立，不能混成一个实现。',
  keyFindings: [
    '**InMemory 记忆回滚不复活：用“不可检索的空内容锚点”钉住切点（`#8141` `1159745b`）**：`InMemoryMemoryService.add_events_to_memory()` 不再直接丢弃无内容事件和已删除载荷，而是把它们剥离 `content=None` 作为**不可检索的调用边界锚点**留存，并与既有事件一起走 `_apply_rewinds()`（与全量 `add_session_to_memory` 口径完全一致）；锚点不占 `event.id` 预留位，后续若补发同 ID 正文仍可正常入库。',
    '**Vertex RAG 同秒不吞内容：按 `(timestamp, author, text)` 去重（`#8211` `0b7f1550`）**：`VertexAiRagMemoryService._merge_event_lists()` 在合并时间重叠的检索切片时，保留时间戳重叠分组和稳定排序，但去重键从纯 `timestamp` 改为 `(timestamp, author, text)`——既合并跨切片的真重复，又完整保留同一秒内不同作者或不同文本的独立事件。',
    '**Firestore 检索从 N 次 RPC 收敛为单次批查询且不再吞错（`a293753e`）**：`FirestoreMemoryService.search_memory()` 按出现顺序最多抽取 `_MAX_QUERY_KEYWORDS = 30` 个去重非停用词（跳过超过 `1499` ASCII 字节的词防撞 Firestore 1500 字节索引上限），合并为单条 `array_contains_any` 查询；查询异常直接向上传播，不再静默返回空列表。',
  ],
  storyGuide: {
    scenario:
      '在 **Google ADK** 里，Agent 可以按部署环境选三种不同的记忆后端：本地测试用的 `InMemoryMemoryService`、云端托管的 `VertexAiRagMemoryService`，以及文档库 `FirestoreMemoryService`。',
    problem:
      '这三种独立后端各自踩过一个非常隐蔽的数据一致性坑：内存版在增量写入事件流时直接把无文本的“回滚标记（rewind）”丢掉了，导致用户撤销掉的错误对话居然还能被搜出来；Vertex RAG 合并检索切片时只看时间戳，把同一秒内用户提问和模型回答吞掉一条；Firestore 遇到长查询时为每个关键词各发一条并发 RPC，既打爆连接又把查询报错静默吞成空结果。',
    options: [
      {
        name: '方案 A：增量写入过滤掉所有无文本事件 + 单时间戳去重 + 逐词并发查',
        how: '只存带文本的消息、按 `timestamp` 判重、每个关键词发一次查询并吞掉部分失败。',
        pros: '代码直观简短。',
        cons: '回滚标记丢失导致撤销内容复活、同秒多事件互相吞噬、长查询 RPC 爆炸且故障不可观测。',
      },
      {
        name: '方案 B：每次回滚或检索都全量重扫整段会话重建索引',
        how: '放弃增量写入，每次改动都把整段会话重新灌一遍。',
        pros: '增量和全量口径自然一致。',
        cons: '长会话写入开销大，且仍解决不了 RAG 切片同秒去重和 Firestore 逐词扇出问题。',
      },
      {
        name: '方案 C：按后端各自治本（不可检索锚点 / 复合身份键 / 单次 30 词批查）',
        how: 'InMemory 留不可检索边界锚点走 `_apply_rewinds`；Vertex RAG 用 `(timestamp, author, text)` 去重；Firestore 收敛为单次 `array_contains_any` 并透传异常。',
        pros: '增量与全量回滚完全对齐、同秒不同内容零丢失、Firestore 单次查询可控且报错透明。',
        cons: '三种存储实现相互独立，迁移后端时需清楚各自查询语义差异。',
        chosen: true,
      },
    ],
    whyThis:
      '不同记忆后端的底层存储模型（内存列表 vs RAG 切片 vs Firestore 倒排数组）完全不同，**不能一锅烩**，必须针对各自的数据结构精准修补一致性边界。',
    solutionSteps: [
      '**InMemory 留“无内容锚点”对齐回滚**：`add_events_to_memory` 把无文本事件和已删事件剥离内容（`content=None`）作为不可检索边界锚点，再统一走 `_apply_rewinds()`，让增量写入和全量 `add_session_to_memory` 结果一致。',
      '**锚点不抢占 `event.id`**：即便首条事件已被删除，其锚点仍能定位后续回滚切点，且若后续以同 ID 送来正文载荷仍允许正常写入。',
      '**Vertex RAG 用三元组去重保同秒事件**：`_merge_event_lists` 改用 `(timestamp, author, text)` 判断重复，保留同秒内不同作者/文本，去掉跨切片真重复。',
      '**Firestore 限 30 词单次批查并传播异常**：过滤掉超 1499 字节长词后只发 1 次 `array_contains_any` 查询，出错直接抛出由上层决定兜底。',
    ],
  },
  sourceFiles: [
    {
      path: 'src/google/adk/memory/in_memory_memory_service.py',
      symbol: 'InMemoryMemoryService.add_events_to_memory / _apply_rewinds',
      role: '内存记忆增量写入：以剥离内容的不可检索边界锚点支撑 rewind delta，与全量会话入库保持一致',
    },
    {
      path: 'src/google/adk/memory/vertex_ai_rag_memory_service.py',
      symbol: '_merge_event_lists',
      role: 'Vertex RAG 检索切片合并：按时间戳重叠分组、按 `(timestamp, author, text)` 去重保留同秒不同事件',
    },
    {
      path: 'src/google/adk/integrations/firestore/firestore_memory_service.py',
      symbol: 'FirestoreMemoryService._extract_query_keywords / search_memory',
      role: 'Firestore 记忆检索：上限 30 词与 1499 字节过滤的单次 `array_contains_any` 查询及异常直接传播',
    },
  ],
  diagramTitle: 'google/adk-python · 三种独立记忆后端的一致性与检索修正（#8141 / #8211 / a293753e）',
  diagramCaption:
    '三个存储后端相互独立：InMemory 靠不可检索锚点支持增量回滚，Vertex RAG 靠三元组去重保同秒事件，Firestore 靠单次 30 词批查控 RPC 并透传异常。',
  diagramSvg: `<svg viewBox="0 0 820 310" width="820" height="310" role="img" aria-label="Google ADK 三种记忆服务一致性与检索机制">
  <rect x="16" y="14" width="788" height="282" rx="14" fill="var(--bg-elevated)" stroke="var(--google)" stroke-width="1.8" />
  <text x="34" y="40" fill="var(--google)" font-size="13.5" font-weight="800">google/adk-python · Three Distinct Memory Backends: Rewind, RAG Merge, Firestore Batch</text>

  <rect x="34" y="58" width="238" height="142" rx="10" fill="var(--google-soft)" stroke="var(--google-border)" />
  <text x="153" y="80" text-anchor="middle" fill="var(--google)" font-size="12.5" font-weight="800">InMemory (#8141)</text>
  <text x="48" y="102" fill="var(--text-secondary)" font-size="11">• 增量入库保留 rewind 标记</text>
  <text x="48" y="122" fill="var(--text-secondary)" font-size="11">• 无文本/已删事件留空内容锚点</text>
  <text x="48" y="142" fill="var(--text-secondary)" font-size="11">• 锚点不可检索且不占 event.id</text>
  <text x="48" y="162" fill="var(--text-secondary)" font-size="11">• 统一走 _apply_rewinds 对齐全量</text>
  <text x="48" y="184" fill="var(--text-muted)" font-size="10">防已撤销事实在检索中复活</text>

  <rect x="291" y="58" width="238" height="142" rx="10" fill="var(--ok-bg)" stroke="var(--ok-border)" />
  <text x="410" y="80" text-anchor="middle" fill="var(--ok-text)" font-size="12.5" font-weight="800">Vertex AI RAG (#8211)</text>
  <text x="305" y="102" fill="var(--text-secondary)" font-size="11">• 按重叠 timestamp 归并切片</text>
  <text x="305" y="122" fill="var(--text-secondary)" font-size="11">• 去重键 (timestamp, author, text)</text>
  <text x="305" y="142" fill="var(--text-secondary)" font-size="11">• 保留同秒不同作者或不同文本</text>
  <text x="305" y="162" fill="var(--text-secondary)" font-size="11">• 剔除跨切片完全相同的重复项</text>
  <text x="305" y="184" fill="var(--text-muted)" font-size="10">防同秒对话被时间戳单键吞掉</text>

  <rect x="548" y="58" width="238" height="142" rx="10" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="667" y="80" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="800">Firestore (a293753e)</text>
  <text x="562" y="102" fill="var(--text-secondary)" font-size="11">• 按序取最多 30 个非停用词</text>
  <text x="562" y="122" fill="var(--text-secondary)" font-size="11">• 跳过 &gt;1499 字节长词防拒查</text>
  <text x="562" y="142" fill="var(--text-secondary)" font-size="11">• 单次 array_contains_any 批查</text>
  <text x="562" y="162" fill="var(--text-secondary)" font-size="11">• 查询异常直接抛出不再吞错</text>
  <text x="562" y="184" fill="var(--text-muted)" font-size="10">写入仍照常索引全部关键词</text>

  <rect x="34" y="216" width="752" height="64" rx="10" fill="var(--warn-bg)" stroke="var(--warn-border)" />
  <text x="52" y="240" fill="var(--warn-text)" font-size="12" font-weight="700">架构边界：以上为三个完全独立的 MemoryService 实现，不可混为一谈</text>
  <text x="52" y="260" fill="var(--text-secondary)" font-size="11">基于 #8141 (1159745b)、#8211 (0b7f1550) 与 a293753e 源码及单测静态核验，未连线上 GCP 服务实跑</text>
</svg>`,
  sections: [
    {
      heading: '1. 主线：`InMemoryMemoryService` 如何靠“不可检索锚点”堵死回滚复活？（`#8141`）',
      body: [
        '以前 `add_events_to_memory()` 在入口处直接过滤掉了无内容事件，结果 `Runner.rewind_async()` 发出的回滚标记被扔掉，已被撤销的旧回合依然能被搜出来。`#8141`（`1159745b`）把增量路径与全量 `add_session_to_memory()` 对齐：',
      ],
      bullets: [
        '**无文本事件与已删除事件保留为边界锚点**：不再丢弃无内容事件或命中 `deleted_ids` 的载荷，而是拷贝一份把 `content` 置 `None` 存入历史，保证它们**不可被搜索命中**，但后续回滚 delta 仍能靠它们的顺序与 `invocation_id` 准确找到切点（哪怕首条事件已被删除也不影响回滚）。',
        '**锚点不抢占 `event.id` 预留**：通过分离 `payload_ids` 与 `anchor_ids`，如果稍后同一个 `event.id` 补送来真实正文，依然可以正常入库；最后统一经 `_apply_rewinds(staged_events)` 结算，且回滚仅作用于当前 `session_id` 桶。',
      ],
    },
    {
      heading: '2. 独立后端对照：Vertex AI RAG 切片合并（`#8211`）与 Firestore 单次查询（`a293753e`）',
      body: [
        '除内存版外，ADK 的两个云端记忆后端也在各自的数据模型里修补了检索一致性（注意三者为不同存储实现，切勿混写）：',
      ],
      bullets: [
        '**Vertex AI RAG（`#8211` `0b7f1550`）**：`_merge_event_lists()` 仍按时间戳交集把相邻切片归并成连续片段并保持稳定排序，但去重条件改为 `(event.timestamp, event.author, text)`——同一秒内“用户提问 + 模型回答”或“同一用户连续两条不同文本”全部保留，只有三元组完全一致的跨切片重叠才去重。',
        '**Firestore（`a293753e`）**：`search_memory()` 废弃原先每词一次 `array_contains` 的 `asyncio.gather` 扇出，改用 `_extract_query_keywords()` 按出现顺序抽取最多 `30` 个去重非停用词并跳过超 `1499` ASCII 字节的词，只发**一次** `array_contains_any` 查询；且去掉静默吞错，直接向上传播查询异常（写入侧 `add_session_to_memory` / `add_events_to_memory` 仍照常索引全部关键词）。',
      ],
    },
  ],
  invariants: [
    '`InMemoryMemoryService` 的边界锚点必须将 `content` 置为 `None` 以保持不可检索，且不得因 `anchor_ids` 阻塞后续同 ID 正文载荷入库。',
    '`VertexAiRagMemoryService._merge_event_lists()` 必须使用 `(timestamp, author, text)` 作为去重键，绝不能仅凭 `timestamp` 丢弃同秒不同事件。',
    '`FirestoreMemoryService.search_memory()` 单次查询关键词不得超过 `30` 个且单关键词长度不得超过 `1499` ASCII 字节，查询错误必须直接传播。',
  ],
  crossRepoCompare: [
    {
      repo: 'getzep/graphiti',
      approach: '图数据库双时间轴边（`valid_at`/`invalid_at` + `created_at`/`expired_at`）处理事实变更与历史回溯',
      tradeoff: 'Graphiti 侧重语义事实随时间演进；ADK `InMemoryMemoryService` 解决的是会话级 `rewind` 撤销操作在增量事件流下不复活已撤回合。',
    },
    {
      repo: 'ultracontext/ultracontext',
      approach: '写时复制双层链表按版本 HEAD 做时间旅行与分叉',
      tradeoff: 'UltraContext 把每次改写留成独立版本链；ADK 在线性事件历史里通过不可检索锚点 + `_apply_rewinds` 维持增量与全量一致。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.15',
      ref: 'PR #8141 / #8211 / a293753e',
      url: 'https://github.com/google/adk-python/pull/8141',
      change:
        '【T-28 首次建立】拆解 Google ADK 三个独立记忆后端的一致性与检索机制：InMemory 不可检索回滚锚点（#8141）、Vertex RAG `(timestamp, author, text)` 同秒保留去重（#8211）与 Firestore 30 词单次 `array_contains_any` 查询及异常传播（a293753e）。',
    },
  ],
  engineeringChecklist: [
    '增量事件流支持会话回滚（rewind）时，不要把无文本或已删除事件直接丢弃：留成不可检索的边界锚点才能保证后续回滚找得到切点。',
    '合并 RAG 重叠切片时不要只按 `timestamp` 去重，至少结合 `(timestamp, author, text)` 避免吞掉同一秒内的不同消息。',
    '云端文档库关键词检索要按后端限制（如 Firestore 30 值与 1500 字节）合并成单次查询，并把查询异常显式抛给调用方而不是静默返回空列表。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-agent-memory'],
};

export default teardown;
