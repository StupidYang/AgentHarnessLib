import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-sparse-agent-checkpoints',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e657f874abd8400193fc239226b35b0962d6a67a',
  analyzedDate: '2026.12',
  sortOrder: 20261218,
  title: 'DeepAgents 最新检查点没有代理名，如何找回线程归属？',
  subtitle: '用根检查点和工具子图记录复现一次归属丢失',
  domain: '会话与持久化',
  mechanisms: ['检查点', '检索排序'],
  scenarios: ['历史重复或丢失'],
  difficulty: '入门',
  readMinutes: 3,
  oneLiner: '工具子图刚写下一条检查点，线程列表却可能突然失去代理名。问题出在先取最新记录，还是先筛选字段。',
  keyFindings: ['查询先过滤 agent_name 为空的行，再按 checkpoint_id 倒序取一行。', '元数据中的空字符串和缺少字段对 SQL 过滤的影响不同。'],
  sourceFiles: [
    {
      id: 'ref-1',
      path: 'libs/code/tests/unit_tests/test_sessions.py',
      symbol: 'test_get_thread_agent_skips_checkpoints_without_agent',
      lines: [420, 436],
      role: '同一线程插入三条元数据不同的检查点',
    },
    {
      id: 'ref-2',
      path: 'libs/code/deepagents_code/sessions.py',
      symbol: 'get_thread_agent',
      lines: [1890, 1914],
      role: 'SQLite 过滤条件、排序与读取',
    },
  ],
  diagramTitle: '三条记录中哪条决定线程归属？',
  diagramCaption: '按 checkpoint_id 倒序展示。先过滤 NULL，再取第一条。',
  diagramSvg: `<svg viewBox="0 0 820 208" width="820" height="208" role="img" aria-label="三条记录中哪条决定线程归属？">
<rect x="1" y="1" width="818" height="206" rx="12" fill="var(--bg-elevated)" stroke="var(--border)" />
<text x="26" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">检查点</text>
<text x="299" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">agent_name</text>
<text x="551" y="31" font-size="15" font-weight="650" fill="var(--text-secondary)">查询结果</text>
<path d="M16 48H804" stroke="var(--border)" />
<text x="26" y="79" font-size="15" font-weight="500" fill="var(--text)">c_sub</text>
<text x="299" y="79" font-size="15" font-weight="500" fill="var(--text)">缺失</text>
<text x="551" y="79" font-size="15" font-weight="650" fill="var(--accent)">跳过</text>
<path d="M16 96H804" stroke="var(--border)" />
<text x="26" y="127" font-size="15" font-weight="500" fill="var(--text)">b_root</text>
<text x="299" y="127" font-size="15" font-weight="500" fill="var(--text)">agent1</text>
<text x="551" y="127" font-size="15" font-weight="650" fill="var(--accent)">命中并返回</text>
<path d="M16 144H804" stroke="var(--border)" />
<text x="26" y="175" font-size="15" font-weight="500" fill="var(--text)">a_first</text>
<text x="299" y="175" font-size="15" font-weight="500" fill="var(--text)">缺失</text>
<text x="551" y="175" font-size="15" font-weight="650" fill="var(--accent)">不再需要检查</text>
</svg>`,
  sections: [
    {
      heading: '用三条记录复现',
      body: [
        '测试把三条记录写入线程 `mixed`。`a_first` 只有来源，`b_root` 写着 `agent_name=agent1`，较新的 `c_sub` 属于工具子图，只记了线程 ID。直接查询最后一行会得到空值。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '让数据库找到最近一次明确的归属',
      body: [
        '`get_thread_agent` 把线程条件和 `json_extract` 的非空过滤写进同一个 WHERE 子句。随后按 `checkpoint_id DESC` 排序，限制一条。这里没有把整条历史读回 Python 遍历。',
        '没有符合条件的行才返回 None。SQL 过滤的是 NULL，空字符串仍可能通过。',
      ],
      evidence: ['ref-2'],
    },
  ],
  verification: {
    input: 'mixed 线程按 ID 先后拥有 a_first、b_root 和 c_sub，只有中间一行带代理名。',
    assertion: '结果为 agent1，最新子图行没有遮蔽根记录。',
    result: '已在固定版本 e657f874 核对 test_get_thread_agent_skips_checkpoints_without_agent、get_thread_agent。',
    limit: '本次未运行上游测试。这个查询依赖检查点 ID 的排序约定，不按墙钟时间挑选。',
  },
  invariants: ['最近一次声明代理名的记录可能早于最新一次写入。'],
  evolutionLog: [
    {
      date: '2026.12.18',
      ref: 'e657f87',
      url: 'https://github.com/langchain-ai/deepagents/commit/e657f874abd8400193fc239226b35b0962d6a67a',
      change: '在 `deepagents_code/sessions.py` 中使 `get_thread_agent()` 跳过稀疏检查点回溯最近有效 `agent` 字段。',
    },
    {
      date: '2026.12.24',
      ref: '审校 e657f874',
      url: 'https://github.com/langchain-ai/deepagents/commit/e657f874abd8400193fc239226b35b0962d6a67a',
      change: '查询先过滤 agent_name 为空的行，再按 checkpoint_id 倒序取一行。',
    },
  ],
  engineeringChecklist: ['向同一线程追加缺少 agent_name 的工具子图记录。', '确认返回 agent1，再用全为空值的线程对照 None。'],
  relatedLessonIds: ['memory-and-long-running', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-harness-long-running-apps'],
};

export default teardown;
