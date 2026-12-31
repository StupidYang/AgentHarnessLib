import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'cognee-empty-graph-recall',
  repo: 'topoteretes/cognee',
  repoUrl: 'https://github.com/topoteretes/cognee',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '4fb106d3954fd87fd437b7ca52db7a9d6bb98093',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'Cognee 图谱还没建好，为什么不能把整个召回都报空或抛 404？',
  subtitle: '拆解 topoteretes/cognee v1.6.14：多源召回里空图谱降级、系统提示延迟挂载与真实报错的分界线。',
  domain: '检索与RAG',
  mechanisms: ['状态机', '结果校验', '上下文注入'],
  scenarios: ['检索结果不准', '工具不可用'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner:
    'Agent 带着 `scope=["session", "graph"]` 调用 `recall()`，会话里刚存过一条答案，但知识图谱还没跑过 `cognify()`。如果图谱通道直接抛出 404，会话命中会被一起吞掉；如果一律吞错返回空，图谱已建好却缺索引的真实故障又会被掩盖。',
  keyFindings: [
    '图谱通道只在三个条件同时成立时降级：`RECALL_WARMUP_SHORTCIRCUIT` 开启、异常是 `NoSearchableMemoryError`，且被搜数据集的 `every_graph_is_empty` 全为真。',
    '多源召回遇到空图谱时，图谱通道返回空列表并把 `source="system"` 提示放进 `held_markers`，等所有通道合并、且 `tools_trigger="on_empty"` 判断完成后再追加到末尾。',
    '`only_context=True`（常见于 Agent 插件按轮注入提示词）不注入任何系统提示，也不额外读取 `get_memory_status()`，避免把“图谱未建好”的文案拼进模型记忆上下文。',
  ],
  sourceFiles: [
    {
      id: 'empty-guard',
      path: 'cognee/api/v1/recall/recall.py',
      symbol: 'every_graph_is_empty',
      lines: [1299, 1334],
      role: '图谱通道捕获 `NoDataError` 后的收口判断：仅全空图谱且开启短路开关时降级，其余情况继续向上抛出。',
    },
    {
      id: 'lane-helper',
      path: 'cognee/api/v1/recall/recall.py',
      symbol: '_graph_lane_without_memory',
      lines: [284, 305],
      role: '按 `only_context` 与 `sources` 分流空图结果：纯上下文返回空列表，多源召回暂存提示，纯图谱召回直接返回提示。',
    },
    {
      id: 'marker-status',
      path: 'cognee/api/v1/recall/recall.py',
      symbol: '_empty_graph_marker',
      lines: [247, 261],
      role: '结合 `get_memory_status` 与 `data_item_count`，把空图提示细分为 `memory_warming_up`、`memory_staged` 或 `memory_empty`。',
    },
    {
      id: 'merge-order',
      path: 'cognee/api/v1/recall/recall.py',
      symbol: 'held_markers',
      lines: [1616, 1644],
      role: '按通道顺序执行召回并在最后追加 `held_markers`，保证系统提示不会误触发或阻断 `tools` 的 `on_empty` 兜底。',
    },
    {
      id: 'search-collect',
      path: 'cognee/modules/search/methods/search.py',
      symbol: 'every_graph_is_empty',
      lines: [759, 805],
      role: '定义 `NoSearchableMemoryError.every_graph_is_empty`，并在 `_collect_dataset_results` 中直接放行非 `DatasetNoDataError` 的异常。',
    },
    {
      id: 'test-session',
      path: 'cognee/tests/unit/api/v1/recall/test_recall_warmup.py',
      symbol: 'test_multi_source_recall_on_an_empty_graph_keeps_the_session_hits',
      lines: [1236, 1279],
      role: '对照多源召回在空图谱下保留 `session` 命中并在末尾附带 `source="system"` 提示。',
    },
    {
      id: 'test-populated',
      path: 'cognee/tests/unit/api/v1/recall/test_recall_warmup.py',
      symbol: 'test_a_populated_graph_the_retriever_cannot_search_still_raises',
      lines: [1350, 1388],
      role: '验证图谱非空但检索器无法查询（单数据集或与空图混查）时，无论 `only_context` 取值如何仍抛出 404 `NoDataError`。',
    },
    {
      id: 'test-only-context',
      path: 'cognee/tests/unit/api/v1/recall/test_recall_warmup.py',
      symbol: 'test_only_context_on_an_empty_graph_returns_nothing_instead_of_404',
      lines: [1001, 1034],
      role: '验证 `only_context=True` 遇到空图谱时返回 `[]` 而非 404 或系统提示项。',
    },
  ],
  diagramTitle: '图谱通道抛出 NoDataError 后的分流路径（v1.6.14）',
  diagramCaption: '仅当全部被搜图谱为空且开关开启时才走降级分支；非空图谱缺集合、关闭开关或真实存储异常都会保持报错。',
  diagramSvg: `<svg viewBox="0 0 820 264" width="820" height="264" role="img" aria-label="图谱通道抛出 NoDataError 后的分流路径">
  <rect x="1" y="1" width="818" height="262" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />
  <rect x="16" y="20" width="184" height="172" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="108" y="48" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">图谱通道搜索失败</text>
  <text x="108" y="80" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">authorized_search()</text>
  <text x="108" y="106" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">非 NoData 异常直接上抛</text>
  <text x="108" y="132" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">全数据集无数据时聚合为</text>
  <text x="108" y="156" font-size="11.5" font-weight="600" text-anchor="middle" fill="var(--text)">NoSearchableMemoryError</text>

  <path d="M204 106h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="228" y="20" width="232" height="172" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="344" y="48" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">三项准入条件</text>
  <text x="344" y="80" font-size="11.5" text-anchor="middle" fill="var(--text)">1. shortcircuit_on 为真</text>
  <text x="344" y="106" font-size="11.5" text-anchor="middle" fill="var(--text)">2. NoSearchableMemoryError</text>
  <text x="344" y="132" font-size="11.5" text-anchor="middle" fill="var(--text)">3. every_graph_is_empty 为真</text>
  <text x="344" y="166" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">任一不满足 → 原样抛出 404</text>

  <path d="M464 56h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M464 114h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />
  <path d="M464 166h20m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="488" y="20" width="316" height="52" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="502" y="42" font-size="12" font-weight="700" fill="var(--accent)">纯上下文模式（only_context）</text>
  <text x="502" y="61" font-size="11.5" fill="var(--text-secondary)">返回 []，不查状态表，不注入系统提示</text>

  <rect x="488" y="82" width="316" height="56" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="502" y="104" font-size="12" font-weight="700" fill="var(--accent)">多源召回（如 session + graph）</text>
  <text x="502" y="124" font-size="11.5" fill="var(--text-secondary)">通道返回 []，提示进 held_markers 合并后追加</text>

  <rect x="488" y="148" width="316" height="44" rx="8" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="502" y="168" font-size="12" font-weight="700" fill="var(--accent)">仅查图谱（sources == ["graph"]）</text>
  <text x="502" y="184" font-size="11.5" fill="var(--text-secondary)">直接返回 [marker]（warming_up / staged / empty）</text>

  <rect x="16" y="208" width="788" height="40" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="233" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">若多个数据集中只要有一个图谱非空（如 [True, False]），every_graph_is_empty 即为假，仍抛出 404。</text>
</svg>`,
  sections: [
    {
      heading: '为什么旧版本一碰到空图，就把整次召回打成 404',
      body: [
        'Cognee 的 `recall()` 负责把多条记忆通道串在一次调用里：短期会话（`session`）、知识图谱（`graph`）以及可选的外部工具查询（`tools`）。在早期版本（如 `v1.6.13`）里，虽然有预热探针（readiness probe）提前拦截未构建的数据集，但探针只看流水线运行记录，且 `only_context=True` 会跳过探针。一旦数据刚暂存还没跑 `cognify()`，或者调用方走了 `only_context`，请求就会落进真正的 `authorized_search()` 并收到 `NoDataError`。',
        '旧实现在图谱通道的 `except NoDataError` 分支里，只要不是“部分已建好”的状态（`partial_probe is None`），就直接 `raise`。结果是同一个请求里即使 `session` 已经查到了答案，也会被图谱通道的 404 整包中断；而如果改成无脑吞掉 `NoDataError`，又会把“图谱其实已有节点，只是 RAG 需要的 chunk 集合缺失”这种检索配置故障伪装成空结果。',
      ],
      evidence: ['empty-guard', 'search-collect'],
    },
    {
      heading: '怎么把“图谱全空”和“已填充但查不到”分开',
      body: [
        'v1.6.14 在检索聚合层给 `NoSearchableMemoryError` 加了 `every_graph_is_empty` 属性，判断所有报错数据集的 `graph_is_empty` 是否全为真。`_collect_dataset_results()` 会先直接放行任何非 `DatasetNoDataError` 的异常（例如底层连接或存储异常），只有在每个被搜数据集都报无数据时才聚合抛出 `NoSearchableMemoryError`。如果两个数据集里一个是空的、另一个非空但缺集合（测试里用 `[True, False]` 构造），`every_graph_is_empty` 为假，调用方依然收到 404。',
        '回到 `recall.py` 的 `except NoDataError`，降级路径同时要求 `shortcircuit_on` 为真、异常类型是 `NoSearchableMemoryError` 且 `every_graph_is_empty` 为真。只要关闭 `RECALL_WARMUP_SHORTCIRCUIT`，或是非空图谱检索失败，异常都会原样上抛。确认属于全空图谱后，`_empty_graph_marker()` 会再读一次 `get_memory_status()`：如果后台正好在建图，状态标为 `memory_warming_up`；否则根据 `data_item_count` 区分“数据已加未建图（`memory_staged`）”和“什么都没加（`memory_empty`）”。',
      ],
      evidence: ['search-collect', 'empty-guard', 'marker-status', 'test-populated'],
    },
    {
      heading: '为什么系统提示要延后挂载，而纯上下文模式一条都不给',
      body: [
        '多源召回还有一个容易写错的细节：如果空图通道直接返回一个 `ResponseMarkerEntry` 混进 `merged`，后续通道在判断 `tools_trigger="on_empty"` 时会误以为“前面已经拿到记忆了”，从而跳过外部工具兜底。`_graph_lane_without_memory()` 把这件事拆开处理：纯图谱查询直接返回 `[marker]`；多源查询则把提示放进 `held_markers` 并让图谱通道返回 `[]`，直到 `for src in sources` 跑完、再合并完并发技能查询后，才在末尾 `merged.extend(held_markers)`。',
        '而当调用方传了 `only_context=True` 时，通常是由 Agent 插件把返回的每一项文本直接拼进下轮提示词。如果把“请运行 cognify”这类系统提示塞进去，模型就会把它当成用户记忆读。因此 `only_context=True` 在空图分支直接返回 `[]`，甚至跳过 `_empty_graph_marker()` 里的状态库查询，避免一次按轮召回因为状态读取失败而整体报错。',
      ],
      evidence: ['lane-helper', 'merge-order', 'test-session', 'test-only-context'],
      callout: {
        type: 'warning',
        title: '静态核对看到的测试边界与缺口',
        content:
          '上述单元测试均通过 monkeypatch 伪造 `authorized_search` 与会话返回，未连接真实图数据库或向量库，也没有验证真实存储故障下的端到端表现。另外在 `v1.6.14` 固定提交中，`test_only_context_multi_source_on_an_empty_graph_gets_no_marker` 漏掉了 `@pytest.mark.asyncio` 装饰器（后续 `v1.6.16` 提交 `29f88df` 补齐）。',
      },
    },
  ],
  verification: {
    input:
      '固定提交 `4fb106d` 的 `test_recall_warmup.py` 用例组：构造 `graphs_empty=[True]`（全空）与 `[False]` / `[True, False]`（含非空图谱），分别组合 `scope=["session", "graph"]`、`scope=["graph"]` 与 `only_context=True/False`。',
    assertion:
      '全空图谱在多源召回下保留 `session` 命中并在末尾追加 `source="system"` 提示；`only_context=True` 返回 `[]` 且不读状态表；含非空图谱或关闭 `recall_warmup_shortcircuit` 时仍抛出 404 `NoDataError`。',
    result:
      '本轮未在本地执行上游 pytest（Cognee 的 dev 依赖树包含重型向量与模型库，未安装完整环境）。本文结论基于固定提交 `4fb106d3954fd87fd437b7ca52db7a9d6bb98093` 源码与测试文件的静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit:
      '上游单测未启动真实图库、向量库或关系库，未覆盖真实存储连接超时/权限故障；且 `v1.6.14` 中 `test_only_context_multi_source_on_an_empty_graph_gets_no_marker` 缺少 `@pytest.mark.asyncio`（在 `v1.6.16` 补齐），在 strict 模式下可能不会真正执行。',
    command:
      '在 cognee 仓库根目录安装 dev 依赖后运行：uv run pytest -q cognee/tests/unit/api/v1/recall/test_recall_warmup.py -k "keeps_the_session_hits or populated_graph_the_retriever_cannot_search or only_context_on_an_empty_graph"',
  },
  invariants: [
    '非 `DatasetNoDataError` 的底层异常在 `_collect_dataset_results` 中直接上抛，不会被空图谱降级吞掉。',
    '只要被搜数据集中存在任一非空图谱（`every_graph_is_empty` 为假）或关闭了短路开关，图谱通道仍抛出 `NoDataError`。',
    '多源召回的空图系统提示必须留在 `held_markers`，在所有通道和 `on_empty` 判断之后才追加。',
    '`only_context=True` 在空图谱路径下不返回系统提示，也不触发额外的 `get_memory_status()` 查询。',
  ],
  codeExcerpts: [
    {
      title: '空图降级与系统提示延迟挂载',
      lang: 'python',
      code: `try:
    graph_hits = await search_graph(query)
except NoDataError as err:
    if not (shortcircuit_on and isinstance(err, NoSearchableMemoryError) and err.every_graph_is_empty):
        raise
    if only_context:
        graph_hits = []
    else:
        marker = await build_empty_marker(err)
        if sources != ["graph"]:
            held_markers.append(marker)  # 等 tools on_empty 判完后再追加
            graph_hits = []
        else:
            graph_hits = [marker]`,
      caption: '本站伪代码，提炼 `recall.py` 在 `partial_probe is None` 路径下的分流逻辑。真实实现还包含 `partial_probe` 分支、遥测属性与日志记录。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.16',
      ref: '4fb106d',
      url: 'https://github.com/topoteretes/cognee/commit/4fb106d3954fd87fd437b7ca52db7a9d6bb98093',
      change: '随 v1.6.14 合入全空图谱降级：`NoSearchableMemoryError` 暴露 `every_graph_is_empty`，多源召回保留会话结果并延迟挂载系统提示，`only_context=True` 返回空列表。',
    },
  ],
  engineeringChecklist: [
    '写多源召回（会话 + 图谱/向量 + 工具兜底）时，先明确单通道“尚未建索引”和“索引损坏/存储故障”分别对应什么异常类型，不要用一个泛化的 NotFound 统吃。',
    '把面向调用方的状态提示（如 warming up / staged）和给模型拼 prompt 的上下文结果隔离开，避免把运维文案直接注入模型记忆。',
    '如果存在 `on_empty` 兜底通道，确保诊断提示项在兜底判断之后再合并，防止一条系统提示把兜底逻辑短路掉。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory', 'google-adk-context-architecture'],
};

export default teardown;
