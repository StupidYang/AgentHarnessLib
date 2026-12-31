import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-deep-evidence-round-robin',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: '94c1a440fe48a89cd12f3f97ade570ce2f3220cf',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '原文证据分配按任务分支取，别让一条记忆吃完整页',
  subtitle: 'Loom 的原文复查、范围优先和多层预算',
  domain: '检索与RAG',
  mechanisms: ['预算分配', '检索排序', '上下文注入'],
  scenarios: ['检索结果不准', '上下文超长'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '多个高分记忆各有原文证据时，Loom 在生成答复前控制各自能入场的行数和实际提示词长度。',
  keyFindings: ['同一条记忆有范围明确的证据时，较宽时间窗口行先退出。', '剩余候选按记忆实例轮转进入行预算，文字、标签和边界一起占用实际输出预算。'],
  sourceFiles: [
    {
      id: 'read',
      path: 'server/memory/app/deep_evidence.py',
      symbol: 'fetch_raw_evidence',
      lines: [438, 528],
      role: '从可见记忆行读链接及证据',
    },
    {
      id: 'limit',
      path: 'server/memory/app/deep_evidence.py',
      symbol: '_bounded_turns',
      lines: [386, 435],
      role: '按渲染结构收取字符数',
    },
    {
      id: 'rows',
      path: 'tests/unit/test_memory_ask_deep_evidence.py',
      symbol: 'test_a_memory_of_more_links_than_the_row_cap_leaves_the_next_memory_its_rows',
      lines: [953, 1007],
      role: '多链接及窗口淘汰对照',
    },
    {
      id: 'char',
      path: 'tests/unit/test_memory_ask_deep_evidence.py',
      symbol: 'test_the_total_bound_counts_each_turn_as_the_block_holds_it',
      lines: [653, 731],
      role: '完整渲染字符限制测试',
    },
  ],
  sections: [
    {
      heading: '第一个高分记忆证据多，第二条仍要拿到核查额度',
      body: [
        '问答选到两条记忆，其中 A 链接到超过证据上限的若干行，排序在后的 B 只有几条关键支持。代码先按有效链接和可读范围回查证据，再按 `memory_id` 调用 `spread_in_order`。夹具验证 A 依次取得自己的候选，但 B 仍拿得到份额。用记忆实例去分配能把同键的不同记录各自预算保留。',
        '窗口证据是较宽的兜底。有任一精确范围证据的记忆，窗口行在算全局行数前退出。即使较精确的那行被留出，窗口也不会借机顶上，这体现了保留集合与证据粒度的独立约束。',
      ],
      evidence: ['read', 'rows'],
    },
    {
      heading: '实际入模的引文结构也消耗空间',
      body: [
        '每个证据行先算日期、角色、显示键和边界分隔符，剩余的空间才取原文字。若某记忆连一个字的余量也没有，只跳过它后面的该行；全局余量耗尽则终止整块。筛选用整条文本执行，最终入模才按字符预算截取。',
        '交给合成模型前再按观测时间排序，给“过程怎么变了”的问题还原读序。原文查询失败时可以回到之前的摘录答复。因此输出需要区分原文没有打开、内容打开但预算裁掉，以及原文查询失效。',
      ],
      evidence: ['read', 'limit', 'char'],
    },
  ],
  verification: {
    input: 'A 链接条数超过行预算，B 持有关键证据，同时让 A 出现精确范围和窗口兜底混合。',
    assertion: 'B 仍获原文份额，A 的窗口行不过行预算；输出字符数计入渲染边界。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核读行预算和窗口消退测试、渲染后的总长及单记忆上限。',
    limit: '未运行真实 ClickHouse、模型复查或吞吐基准。',
  },
  invariants: ['批准打开的行和可渲染的字符是两层预算。', '把区别记忆实体的键用于预算，展示键可以相同。'],
  engineeringChecklist: ['用一个大量链接的高排记忆挤压较短记忆，断言后者也有至少一个可用原文。', '把精确证据加入留出集合，核对宽窗口是否仍保持失效。', '限定字符数时量完整证据块与各条标题、分隔符。'],
};

export default teardown;
