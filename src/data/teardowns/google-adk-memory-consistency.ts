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
  title: 'Google ADK 回滚记忆时，为什么要保留一条没有正文的事件？',
  subtitle: '沿一次撤销追踪内存记忆的边界，再看 Vertex RAG 和 Firestore 各自要解决的检索问题。',
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '用户先说“周一去上海”，又改成“周二去杭州”。随后撤销了第二轮。若记忆库只存能被搜索到的句子，连撤销指令和第二轮的起点都过滤掉，旧答案就可能继续被搜到。',
  keyFindings: [
    '回滚需要知道一次调用从哪里开始。没有正文的记录也可能是有用的起点。',
    '内存版把事件去重和保留调用起点分开，后补正文仍有机会使用同一个事件 ID。',
    'Vertex RAG 用转录字段合并重叠片段，Firestore 限制关键词查询。这两种行为属于不同后端。',
  ],
  sourceFiles: [
    {
      id: 'ingest',
      path: 'src/google/adk/memory/in_memory_memory_service.py',
      symbol: 'add_events_to_memory',
      lines: [149, 169],
      role: '按用户及会话合并原记录与新事件。',
    },
    {
      id: 'merge',
      path: 'src/google/adk/memory/in_memory_memory_service.py',
      symbol: '_merge_events',
      lines: [73, 109],
      role: '区分有正文的事件 ID 和已经保留起点的调用 ID。',
    },
    {
      id: 'active',
      path: 'src/google/adk/events/_rewind_events.py',
      symbol: 'get_active_events',
      lines: [26, 67],
      role: '反向遍历事件，删除撤销标记及被撤销的历史。',
    },
    {
      id: 'minimal',
      path: 'tests/unittests/memory/test_in_memory_memory_service.py',
      symbol: 'test_add_events_to_memory_keeps_minimal_anchors',
      lines: [1295, 1315],
      role: '空事件不占用后续正文的 ID。',
    },
    {
      id: 'delta',
      path: 'tests/unittests/memory/test_in_memory_memory_service.py',
      symbol: 'test_add_events_to_memory_rewind_delta_removes_rewound_turns',
      lines: [1246, 1292],
      role: '用增量撤销检查可检索范围和会话隔离。',
    },
    {
      id: 'vertex',
      path: 'src/google/adk/memory/vertex_ai_rag_memory_service.py',
      symbol: '_merge_event_lists',
      lines: [408, 445],
      role: '时间戳交集用来决定合并的范围，三元组用来判断跨片段重复。',
    },
    {
      id: 'query',
      path: 'src/google/adk/integrations/firestore/firestore_memory_service.py',
      symbol: '_extract_query_keywords',
      lines: [228, 261],
      role: '取有序关键词并构造一次过滤查询。',
    },
  ],
  diagramTitle: '内存服务里的两种身份',
  diagramCaption: '例子中 B 的第一个事件没有正文。后到的正文使用同一个 ID，撤销 B 时两条都被移出活动历史。',
  diagramSvg: `<svg viewBox="0 0 820 214" width="820" height="214" role="img" aria-label="内存服务里的两种身份">
  <rect x="1" y="1" width="818" height="212" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">第一次增量</text>
  <text x="139" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">A 有正文，B 只有边界</text>
  <text x="139" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">B 只保留 id 和调用号</text>
  <text x="139" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">搜索跳过空内容</text>
  <path d="M266 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="287" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">同 ID 正文到达</text>
  <text x="410" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">调用号 B 已有起点</text>
  <text x="410" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">事件 ID 还没有正文</text>
  <text x="410" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">允许保存 B 的正文</text>
  <path d="M537 82h15m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2"/>
  <rect x="558" y="17" width="246" height="132" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="14" font-weight="700" text-anchor="middle" fill="var(--accent)">撤销到 B 之前</text>
  <text x="681" y="78" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">从 B 的首条事件开始移除</text>
  <text x="681" y="104" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">撤销标记也不进入结果</text>
  <text x="681" y="130" font-size="12" font-weight="450" text-anchor="middle" fill="var(--text-secondary)">A 仍可检索</text>
  <rect x="16" y="162" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="185" text-anchor="middle" font-size="13" font-weight="600" fill="var(--text)">图中只描述 InMemoryMemoryService。向量片段合并和云端关键词查询是独立实现。</text>
</svg>`,
  sections: [
    {
      heading: '撤销的是一段历史，入口却只收到一个事件',
      body: [
        '把每一轮看成一次 invocation。已有会话中先后保存 A 和 B，此时增量接口只收到“回到 B 开始之前”的标记。如果仅过滤这次送来的列表，就找不到 B 的起点。',
        '`add_events_to_memory` 先找到应用、用户和会话对应的记录。`_merge_events` 把新旧事件拼在一起交给 `get_active_events`。后者从尾部往前走，遇到有效撤销时跳到目标调用第一次出现的位置，再继续往前。目标调用、它之后直到撤销标记的事件和标记本身都不进入结果。',
      ],
      evidence: ['ingest', 'active', 'delta'],
    },
    {
      heading: '同一个 ID 出现两次，为什么不算重复',
      body: [
        '如果某轮的首个事件没有内容，或该事件的正文已被删除，合并时可以只记下事件 ID 与调用号，用来保住起点。同一调用后面的空事件不需要逐条保留，入库时也不会为没有调用号的空事件补一个起点。',
        '这里用了两组记录。`payload_ids` 只记录已经有正文的事件，`invocation_ids` 表示哪些调用已出现。因此边界和后补的正文可以共用一个 ID。搜索时再跳过无内容记录，用户不会搜出一个空答案。',
      ],
      evidence: ['merge', 'minimal'],
      callout: {
        type: 'warning',
        title: '确认读到的是哪一版',
        content: '早期 1159745b 使用 anchor_ids 和 _apply_rewinds。本文基准 a293753e 已经改为 _merge_events 调用 get_active_events。旧名称不能用来定位当前实现。',
      },
    },
    {
      heading: '两种云端检索各自保留了什么',
      body: [
        'Vertex RAG 收到多个片段，先看时间戳集合是否有交集，再用时间戳、作者和首个 part 的文本识别另一片段中已经见过的记录。同一时间戳的提问和回答能一起留下。三个字段恰好都相同时，单靠这个键无法区分两条独立消息。',
        'Firestore 的关键词路径只匹配英文字母，按出现顺序转小写，去重并过滤停用词和长度超过 1499 的词，最多保留 30 个。没有合格词时直接返回空结果，否则发起一次 array_contains_any 查询。请求失败会向上抛出。纯中文查询和服务故障需要分别排查。',
      ],
      evidence: ['vertex', 'query'],
    },
  ],
  verification: {
    input: 'A 有正文，B 首条为空，接着补入相同 ID 的正文，再撤销 B。第二组把 B 的首条正文标成已删除后重复撤销。',
    assertion: '同一调用不重复建立空起点。空起点不能占用正文 ID，两组在撤销后都只保留 A。',
    result: '从 a293753e 提取 _anchor、_merge_events、get_active_events 原函数，使用合成事件跑过 5 个检查。另读上游增量测试和两个云端后端的实现。',
    limit: '没有启动完整的 Runner，也未连接 Vertex 或 Firestore。内存测试不能代替云端服务验收。',
  },
  invariants: ['按会话合并旧事件与增量后再应用撤销。', '起点可以没有正文，检索结果不能把空起点当答案。', '片段是否重叠和事件是否重复需要不同判断。'],
  crossRepoCompare: [
    {
      repo: 'getzep/graphiti',
      approach: '按事实有效时间和记录时间保留事实演进。',
      tradeoff: 'ADK 的这个问题是撤销一次调用。事实何时生效与何时被系统记录属于另一种查询需求。',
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
    {
      date: '2026.12.15',
      ref: 'a293753e · 核对三个后端',
      url: 'https://github.com/google/adk-python/commit/a293753e45e7a5b0bae2822e3701f737179cd15a',
      change: '按所引版本修正内存服务的函数和去重集合，补上回滚遍历、最小锚点测试与查询限制。',
    },
  ],
  engineeringChecklist: ['在同一会话里比较完整重建和多批增量后的搜索结果。', '补测首条事件无内容、首条被删、同 ID 正文补到和另一个会话的同名调用。', '分别记录无有效关键词、检索结果为空和请求失败。'],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-agent-memory'],
};

export default teardown;
