import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jiuwen-retriever-metadata-filter-propagation',
  repo: 'openJiuwen-ai/agent-core',
  repoUrl: 'https://github.com/openJiuwen-ai/agent-core',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: '8bbb6eeee8d19ba58d7af3e0198cdc2a9dfc1564',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '图谱能沿关系扩展，openJiuwen 为什么还要过滤取回的原文？',
  subtitle: '把图关系用于找到候选，把块元数据用于判断候选正文能否入选。',
  domain: '检索与RAG',
  mechanisms: ['数据隔离', '协议适配', '结果校验'],
  scenarios: ['检索结果不准', '限制操作权限'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '图中有两条从 Acme 出发的边。它们指向两份不同归属的文档块，但关系记录只有 `chunk_id` 和 `doc_id`。如果直接在关系记录上要求 `tenant=acme`，合法关系也找不到。若回取正文时又漏掉条件，另一方的正文可能进入生成上下文。',
  keyFindings: [
    '块过滤条件用于初始召回和扩展后的正文回填。',
    '检索关系时不要求图三元组具备只在正文块上存在的过滤字段。',
    '回填将块 ID 与调用者原条件一起交给对应后端。',
  ],
  sourceFiles: [
    {
      id: 'retrieval',
      path: 'openjiuwen/core/retrieval/retriever/graph_retriever.py',
      symbol: 'retrieve',
      lines: [432, 487],
      role: '初始块检索接受同一条件，并传给后续扩展。',
    },
    {
      id: 'expand',
      path: 'openjiuwen/core/retrieval/retriever/graph_retriever.py',
      symbol: 'graph_expansion',
      lines: [491, 581],
      role: '初始为空时带过滤重新取块，扩展得到三元组后再按过滤加载原文。',
    },
    {
      id: 'transform',
      path: 'openjiuwen/core/retrieval/retriever/graph_retriever.py',
      symbol: '_build_chroma_chunk_query',
      lines: [37, 73],
      role: '分别构造 Chroma 与 Milvus 针对 chunk ID 和原过滤条件的查找。',
    },
    {
      id: 'backfill',
      path: 'openjiuwen/core/retrieval/retriever/graph_retriever.py',
      symbol: '_fetch_chunks',
      lines: [743, 841],
      role: '获取原文时只查询能够表达原有过滤条件的候选。',
    },
    {
      id: 'fixture',
      path: 'tests/unit_tests/core/retrieval/retriever/test_retriever_filters.py',
      symbol: 'test_graph_expansion_preserves_expansion_when_triples_lack_chunk_filter_fields',
      lines: [145, 231],
      role: '图关系可检索，正文回填排除不同 tenant 的 chunk。',
    },
    {
      id: 'operators',
      path: 'tests/unit_tests/core/retrieval/retriever/test_retriever_filters.py',
      symbol: 'test_graph_backfill_chroma_supports_dict_operator_and_query_expr',
      lines: [234, 307],
      role: '检查范围、组合表达式、正文条件和不支持的过滤形态。',
    },
  ],
  sections: [
    {
      heading: '两个数据面使用不同字段',
      body: [
        '查询“Acme 生产什么”时，首轮已找到 Acme 的种子文档。关系扩展发现两个候选，一个连接到火箭，一个连接到其他客户的合作记录。它们所在的关系表只带三元组、文档 ID 和块 ID。关系检索如果套用原文块的 `tenant=acme`，连火箭这条有效路径都会消失。夹具故意模拟了这种空返回，并断言三元组查询没有收到块过滤条件。',
        '关系一旦指向候选正文，回填就带上原过滤条件。查询条件同时包含候选的 `chunk_id` 和 `tenant=acme`。实际断言要求返回原种子 `c_seed` 和同归属的 `c_expanded_match`，并排除 `c_expanded_foreign`，因此既能发现过滤误放，也能发现回填时漏掉过滤。',
      ],
      evidence: ['retrieval', 'expand', 'backfill', 'fixture'],
    },
    {
      heading: '判断过滤能否可靠下推',
      body: [
        'Chroma 分支对原 metadata 条件与块 ID 做 AND。若调用者的 `QueryExpr` 还包含文档文本匹配，它保留 `where_document` 并随查询传入。Milvus 分支把块 ID 和过滤表达式括起来再用 AND 连接。用三个候选回填，分数范围 `>=5` 得到 c1、c3，再加 `tenant=acme` 只剩 c1。若过滤器对象类型无法翻译，构造函数返回空查询描述，该候选直接跳过，整批测试返回空数组。',
        '这一做法只约束回给上层的正文块。图关系仍可穿过不具备过滤字段的节点，因此适用于逐块检索限制。如果关系本身也包含受限事实，需要另行检查关系数据面的授权与暴露。',
      ],
      evidence: ['transform', 'backfill', 'operators'],
    },
  ],
  verification: {
    input: '准备只有 id 的图三元组和两个有 tenant 属性的候选块。先按 `tenant=acme` 做扩展，再单独给回填传入不支持的过滤对象。',
    assertion: '图关系查询参数不含块专属过滤，扩展正文中仅保留匹配成员，过滤类型不支持时回填为空。',
    result: '仅静态核对固定版本的检索实现与测试，未运行上游测试。',
    limit: '查询表达式由模拟后端验证，未测试真实多租户授权、外部图可见性或 Chroma/Milvus 服务版本差异。',
    command: '在 agent-core 对应提交执行 `pytest -q tests/unit_tests/core/retrieval/retriever/test_retriever_filters.py`。',
  },
  invariants: [
    '扩展越过正文块边界时，返回原文仍要带调用者提供的过滤条件。',
    '不能表达有效回填谓词的候选不会退回只按 ID 取正文。',
  ],
  engineeringChecklist: [
    '给图关系和正文设不同的元数据字段，对每条扩展链检查候选发现、过滤传参和最终正文。',
    '把原条件设为文档文本匹配，核对仅回填按元数据筛选之后还保留正文约束。',
  ],
};

export default teardown;
