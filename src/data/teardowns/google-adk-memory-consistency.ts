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
  subtitle: '沿一次撤销追踪内存索引与 LangGraph 输入，再看 Vertex RAG 和 Firestore 各自要解决的检索问题。',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '事务与回滚', '幂等与去重'],
  scenarios: ['记忆过期或串用', '历史重复或丢失'],
  difficulty: '专家',
  readMinutes: 7,
  oneLiner: '用户先说“周一去上海”，又改成“周二去杭州”。随后撤销了第二轮。若记忆库只存能被搜索到的句子，连撤销指令和第二轮的起点都过滤掉，旧答案就可能继续被搜到。',
  keyFindings: [
    '回滚需要知道一次调用从哪里开始。没有正文的记录也可能是有用的起点。',
    '内存版把事件去重和保留调用起点分开，后补正文仍有机会使用同一个事件 ID。',
    'Vertex RAG 用转录字段合并重叠片段，Firestore 限制关键词查询。这两种行为属于不同后端。',
    'LangGraph 桥接器在交给图之前按会话撤销投影过滤事件。图自己的检查点仍需单独处理。',
    '`345588ed` 的状态回滚逐层比较 Python 类型，保留 `True` 与 `1` 这类值相等但类型不同的反向 delta。',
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
    {
      id: 'windowed-merge',
      commitSha: '6574a4fe3d425fe1e73ad6583f84bf14c535fb73',
      path: 'src/google/adk/memory/in_memory_memory_service.py',
      symbol: 'add_session_to_memory',
      lines: [137, 157],
      role: '演进（T-28-E2）：重存会话时保留窗口外已有记录，剔除本次窗口内已存副本后按会话顺序合并，并继续过滤 `deleted_ids`。',
    },
    {
      id: 'test-windowed',
      commitSha: '6574a4fe3d425fe1e73ad6583f84bf14c535fb73',
      path: 'tests/unittests/memory/test_in_memory_memory_service.py',
      symbol: 'test_delete_memory_then_windowed_add_does_not_restore_it',
      lines: [1438, 1474],
      role: '对照截短会话重存保留窗口外历史，以及先 `delete_memory` 再窗口重存不会复活已删除记忆。',
    },
    {
      id: 'rewind-artifact-meta',
      commitSha: '37b946eaeeb83ba25fa241d0f763fb4e8a732206',
      path: 'src/google/adk/sessions/_rewind_utils.py',
      symbol: 'get_artifact_version',
      lines: [165, 190],
      role: '演进（T-28-E3）：回滚附件版本时单独读取目标版本的 `custom_metadata` 并随数据一并写回；服务未实现该方法（`NotImplementedError`）时降级为仅恢复数据。',
    },
    {
      id: 'test-rewind-artifact-meta',
      commitSha: '37b946eaeeb83ba25fa241d0f763fb4e8a732206',
      path: 'tests/unittests/sessions/test_rewind_utils.py',
      symbol: 'test_compute_artifact_delta_restores_custom_metadata',
      lines: [469, 515],
      role: '对照两版同名附件回滚后的数据与 `custom_metadata`，以及后续新增附件 tombstone 无元数据、旧服务不支持版本元数据时的降级恢复。',
    },
    {
      id: 'rewind-stale-snapshot',
      commitSha: '03ffd0692b894ff9549712375136f9f482a0721c',
      path: 'src/google/adk/memory/in_memory_memory_service.py',
      symbol: 'rewound_invocation_ids',
      lines: [78, 120],
      role: '演进（T-28-E4）：`_merge_events` 维护 `rewound_invocation_ids` 集合，记录已被回滚且无活跃事件的调用号，阻止迟到的旧快照或拆分事件复活已回滚对话。',
    },
    {
      id: 'test-rewind-stale-snapshot',
      commitSha: '03ffd0692b894ff9549712375136f9f482a0721c',
      path: 'tests/unittests/memory/test_in_memory_memory_service.py',
      symbol: 'test_snapshot_from_before_a_rewind_does_not_restore_rewound_turns',
      lines: [1545, 1615],
      role: '对照先写两轮再回滚末轮后导入旧快照与拆分事件（被回滚轮不可检索），并与另一会话同 ID 及未回滚邻轮作对照。',
    },
    {
      id: 'langgraph-rewind-projection',
      commitSha: '964eaea3ae6be6a7130b0c68815800241f6eac6f',
      path: 'src/google/adk/events/_rewind_events.py',
      symbol: 'get_active_events',
      lines: [26, 67],
      role: '逆向应用撤销，跳过待撤轮的起点到撤销标记之间的全部事件。',
    },
    {
      id: 'langgraph-rewind-boundary',
      commitSha: '964eaea3ae6be6a7130b0c68815800241f6eac6f',
      path: 'src/google/adk/agents/langgraph_agent.py',
      symbol: 'get_active_events',
      lines: [126, 181],
      role: 'ADK 输入经有效历史投影才进入消息转换，LangGraph checkpointer 自行读取图状态。',
    },
    {
      id: 'langgraph-recent-humans',
      commitSha: '964eaea3ae6be6a7130b0c68815800241f6eac6f',
      path: 'src/google/adk/agents/langgraph_agent.py',
      symbol: '_get_last_human_messages',
      lines: [60, 77],
      role: '有 checkpointer 时从有效 ADK 历史中取尾部用户消息，遇到非用户边界停止。',
    },
    {
      id: 'langgraph-rewind-test',
      commitSha: '964eaea3ae6be6a7130b0c68815800241f6eac6f',
      path: 'tests/unittests/agents/test_langgraph_agent.py',
      symbol: 'test_langgraph_agent_skips_rewound_events',
      lines: [265, 335],
      role: '无 checkpointer 的节点捕获实际输入，逐项检查角色类型与正文。',
    },
    {
      id: 'rewind-types',
      path: 'src/google/adk/sessions/_rewind_utils.py',
      symbol: '_state_values_equal',
      lines: [54, 150],
      role: '既比较值也比 Python 类型',
      commitSha: '345588edfca66298f636d6dcebcde98095ead6e0',
    },
    {
      id: 'rewind-cmp-test',
      path: 'tests/unittests/sessions/test_rewind_utils.py',
      symbol: 'test_compute_state_delta_restores_value_that_differs',
      lines: [169, 247],
      role: '同类型与不同类型对照',
      commitSha: '345588edfca66298f636d6dcebcde98095ead6e0',
    },
    {
      id: 'rewind-readback',
      path: 'tests/unittests/sessions/test_rewind_utils.py',
      symbol: 'test_rewind_session_restores_type_of_state_value',
      lines: [391, 425],
      role: '撤销后服务读回具体类型',
      commitSha: '345588edfca66298f636d6dcebcde98095ead6e0',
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
    {
      heading: '演进（T-28-E2）：只重存会话的后半截，会抹掉历史记忆吗？',
      body: [
        '当调用方用 `num_recent_events` 只加载了会话的后半截窗口，再调用 `add_session_to_memory(session)` 写回时，如果内存服务直接用 `session.events` 整表覆盖旧列表，窗口之外的早期轮次就会瞬间消失。commit `6574a4fe` 把 `add_session_to_memory` 改成了合并策略：先把已存列表里不在本次 `session_ids` 中的窗口外事件留下来，再连同新的 `session.events` 与 `deleted_ids` 一起交给 `_merge_events`。',
        '剔除本次窗口内已存副本的目的，是让窗口内发生的 rewind 严格按本次会话顺序回放而不误删活跃轮次；同时传入 `deleted_ids` 保证显式删除不复活。上游单测对照了截短会话重存（窗口外轮次保留）以及先 `delete_memory` 再分别带/不带该事件窗口重存（`paris` 仅剩 `trip to paris`，被删条目不复活）。注意该机制仅核验了内存服务（测试夹具另含本地 SQLite），不能直接外推到云端持久化记忆服务。',
      ],
      evidence: ['windowed-merge', 'test-windowed'],
    },
    {
      heading: '演进（T-28-E3）：回滚附件版本后，数据和自定义元数据是否一起回来？',
      body: [
        '在会话回滚链路中，`load_artifact` 只返回附件正文 payload，不带版本级 `custom_metadata`。如果回滚后直接用 `save_artifact` 写入新版本，旧版里附带的自定义元数据就会丢失。提交 `37b946ea` 在 `_rewind_utils.py`（L165-190）中补上了显式元数据读取：当恢复到回滚点版本 `vt` 时，额外调用 `artifact_service.get_artifact_version(...)` 取回 `custom_metadata` 并传入 `save_artifact`；如果该服务尚未实现 `get_artifact_version`（抛出 `NotImplementedError`）或查无版本元数据，则降级为 `custom_metadata=None` 仅恢复正文数据。',
        '上游单测 `test_rewind_utils.py` 对照了三种场景：① 写入两版同名附件后回滚到旧版，新生成的 version 2 同时还原正文与旧版 `custom_metadata`；② 回滚点之后才新增的附件会写入 rewind tombstone 且 `custom_metadata` 为空；③ 模拟旧服务返回 `None` 或抛出 `NotImplementedError` 时仍能恢复正文数据。该改动作用于会话附件回滚工具，不重写原有记忆回滚基准。',
      ],
      evidence: ['rewind-artifact-meta', 'test-rewind-artifact-meta'],
    },
    {
      heading: '演进（T-28-E4）：旧快照迟到，为何不能复活已回滚的对话？',
      body: [
        '并发写入或延迟补传常会出现“在回滚前拍下的旧会话快照，直到回滚完成后才送进记忆服务”的情况。如果内存服务只记录被删事件的 `id`，那么旧快照里携带的同轮其他未见过事件（或拆分后的事件）仍可能重新溜进可检索列表。提交 `03ffd069` 在 `in_memory_memory_service.py`（L78-120）的 `_merge_events` 中引入 `rewound_invocation_ids`：当一次回滚撤回某轮且该轮不再有任何活跃事件时，就把目标 `invocation_id` 记入该会话的 `rewound_invocation_ids`，后续无论迟到的旧快照还是同一回滚轮的拆分事件，都不会把该轮复活。',
        '上游单测 `test_snapshot_from_before_a_rewind_does_not_restore_rewound_turns`、`test_snapshot_does_not_restore_unseen_events_of_a_rewound_turn` 与 `test_dropped_sibling_event_does_not_hide_its_live_turn` 覆盖了完整对照：先写两轮再回滚末轮，随后导入旧快照及拆分事件，被回滚轮保持不可检索，而未回滚邻轮以及另一会话中同 ID 的轮次不受影响。该结论仅适用于 `InMemoryMemoryService`，不外推持久存储后端。',
      ],
      evidence: ['rewind-stale-snapshot', 'test-rewind-stale-snapshot'],
    },
    {
      heading: '撤销后的历史还要经过图适配器',
      body: [
        '会话先保存轮 1 的 first / first reply，接着保存轮 2 的 discarded / discarded reply，再写一条回到轮 2 之前的撤销标记，最后追加第三轮的 third。若适配器先把事件里的文本转成 LangGraph 消息，两句 discarded 会一起进入下一次推理。固定版本先在 ADK 事件格式里求有效历史，从日志末尾向前走，在撤销标记处找到轮 2 的第一个事件并跳过这一段，再把保留项转回正序并转换消息。无 checkpointer 的测试直接在图节点入口观察 SystemMessage、HumanMessage、AIMessage、HumanMessage，正文按顺序只含系统指令、first、first reply、third。',
        '内存服务需要拦住迟到快照，图适配器需要控制这次提交给图的消息。启用 LangGraph checkpointer 时，适配器仍先过滤 ADK 事件，再从有效结果尾部提取最后一组用户消息。图此前按 thread_id 保存的状态由 LangGraph 自行恢复，ADK 这一步没有清理旧检查点。若撤销标记找不到位于它之前的调用起点，投影仅跳过这条标记，不丢弃更早事件。这两种源码边界均未在上面的图节点夹具执行。',
      ],
      evidence: ['langgraph-rewind-projection', 'langgraph-rewind-boundary', 'langgraph-recent-humans', 'langgraph-rewind-test'],
    },
    {
      heading: '回到旧调用时，状态值的数据类型也要一并恢复',
      body: [
        '此前文章主要沿撤销事件判断哪些对话内容该继续检索。`345588ed` 又核对如何把会话状态恢复到撤销点：第一轮写 `enabled=True` 与 `limit=1`，后续写 `enabled=1` 和 `limit=1.0`。普通 Python `==` 认两组相等，用它生成反向 delta 会漏掉两条恢复。',
        '`_state_values_equal` 比具体类型，并递归比容器元素与字典键、值。普通字典顺序变动不会增加 delta；`OrderedDict` 才按条目顺序比较。测试经 `InMemorySessionService` 重新读回恢复结果，验证布尔用 `is True`，限制值的具体类型仍是 int。回忆内容投影和状态字段回滚各有自己的持久化入口。',
      ],
      evidence: ['rewind-types', 'rewind-cmp-test', 'rewind-readback'],
    },
  ],
  verification: {
    input: '基准 a293753e 的锚点与撤销对照，6574a4fe 的截短及删后窗口重存；另在 964eaea3 用三轮对话撤销中间一轮，再检查无 checkpointer 的图收到的消息。 另外构造 `345588ed` 中会话值与字典键等值异型的回滚。',
    assertion: '同一调用不重复建立空起点，撤销后只保留有效轮次；截短窗口重存保留窗口外历史，显式删除的条目不复活。图节点入口保留指令、首轮问答和第三轮用户输入。 反向 delta 写回旧类型，等类型等值的数据无需重复写入。',
    result: '基准 a293753e 曾用合成事件跑过 5 个检查。窗口重存和 LangGraph 演进仅静态核对固定版源码与测试，未本地执行相应 pytest。 静态核对类型比较与会话读回测试，未执行该版本。',
    limit: '未启动完整的 Runner，未连接 Vertex 或 Firestore。LangGraph 的新增断言只覆盖无 checkpointer 的图，未验证已保存图状态的清理。 新增验证覆盖内存会话夹具，未验证经数据库序列化能否保留各支持的 Python 容器类型。',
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
    {
      date: '2026.12.17',
      ref: '6574a4f',
      url: 'https://github.com/google/adk-python/commit/6574a4fe3d425fe1e73ad6583f84bf14c535fb73',
      change: '【T-28-E2 演进】`InMemoryMemoryService.add_session_to_memory` 改为保留窗口外已存事件并与新窗口合并，同时继续过滤 `deleted_ids` 防止已删除记忆在窗口重存时复活。',
    },
    {
      date: '2026.12.19',
      ref: '37b946e',
      url: 'https://github.com/google/adk-python/commit/37b946eaeeb83ba25fa241d0f763fb4e8a732206',
      change: '【T-28-E3 演进】`_rewind_utils.py` 回滚附件时额外读取 `get_artifact_version().custom_metadata` 一并恢复；tombstone 不带元数据，服务抛出 `NotImplementedError` 时降级仅恢复数据（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: '03ffd06',
      url: 'https://github.com/google/adk-python/commit/03ffd0692b894ff9549712375136f9f482a0721c',
      change: '【T-28-E4 演进】`InMemoryMemoryService._merge_events` 维护 `rewound_invocation_ids`，防止回滚前拍下的迟到旧快照或拆分事件复活已回滚轮次，同时不误伤邻轮与另一会话同 ID 轮次（静态核验，不外推持久后端）。',
    },
    {
      date: '2026.12.29',
      ref: '964eaea',
      url: 'https://github.com/google/adk-python/commit/964eaea3ae6be6a7130b0c68815800241f6eac6f',
      change: '补入 T-681 的图适配层，检查传入 LangGraph 的角色和正文，说明独立 checkpointer 的边界。',
    },
    {
      date: '2026.12.31',
      ref: '345588ed',
      url: 'https://github.com/google/adk-python/commit/345588edfca66298f636d6dcebcde98095ead6e0',
      change: '`345588ed` 的状态回滚逐层比较 Python 类型，保留 `True` 与 `1` 这类值相等但类型不同的反向 delta。',
    },
  ],
  engineeringChecklist: [
    '在同一会话里比较完整重建和多批增量后的搜索结果。', '补测首条事件无内容、首条被删、同 ID 正文补到和另一个会话的同名调用。', '分别记录无有效关键词、检索结果为空和请求失败。', '在图节点入口记录撤销前后实际收到的消息，在启用 checkpointer 时另查图的已存状态。',
    '让第二轮把 `True` 改成 `1`、把 `1` 改成 `1.0`，对生成的反向 delta 和回滚后的会话读回各检查具体类型。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['google-adk-context-architecture', 'anthropic-agent-memory'],
};

export default teardown;
