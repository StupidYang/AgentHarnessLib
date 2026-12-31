import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-revision-pinned-page-context',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: '3f850f3d1b726395341682f061342a4bfe2da77b',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'Agno 召回的文档更新了，旧答案还能看到原段落吗？',
  subtitle: '将引用从可变 URL 绑定到召回时的版本与摘录。',
  domain: '检索与RAG',
  mechanisms: ['版本校验', '上下文注入'],
  scenarios: ['检索结果不准'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '一轮检索命中 /agent 的旧段落。文档重新发布为 Newer version 后，再拿已保存的召回结果补读整篇时，引用仍应表达旧版证据。',
  keyFindings: [
    '页面候选按路径和版本一起分组，搜索摘录直接保存。',
    '扩展全文带上原 revision，无法取得时继续展示原摘录。',
    '新检索仍能用新版全文，旧引用不会因此悄悄换正文。',
  ],
  sourceFiles: [
    {
      id: 'group',
      path: 'libs/agno/agno/knowledge/page/context.py',
      symbol: '_group',
      lines: [122, 136],
      role: '按路径及 revision 组装小节正文。',
    },
    {
      id: 'expand',
      path: 'libs/agno/agno/knowledge/page/context.py',
      symbol: 'aexpand',
      lines: [229, 285],
      role: '以原 revision 读全文，按预算及异常退回保存摘录。',
    },
    {
      id: 'format',
      path: 'libs/agno/agno/knowledge/page/context.py',
      symbol: 'unavailable',
      lines: [54, 84],
      role: '将未能扩展时的摘录展示为降级证据。',
    },
    {
      id: 'fixture',
      path: 'libs/agno/tests/integration/knowledge/test_page_storage.py',
      symbol: 'test_compact_context_retains_sections_across_republication',
      lines: [3843, 3870],
      role: '重发布之后比较旧搜索证据、新搜索证据和另一页。',
    },
  ],
  sections: [
    {
      heading: '引用地址没改，证据版本已经换了',
      body: [
        '第一次搜索保存排名结果，包括路径、版本与摘录。编排把同路径同版本的小节合成页面证据。再去读全文时，同一个 URL 也必须加上原 revision，否则原回答会被新内容解释。',
        '测试先发布两页，搜索 Agent，确认旧记录在此时可展开为全文。随后只改 `/agent` 并刷新索引，旧检索结果的版本和摘录仍在。',
      ],
      evidence: ['group', 'expand', 'fixture'],
    },
    {
      heading: '旧全文拿不到时，用召回过的摘录',
      body: [
        '重发后夹具禁止网络抓站。同步与异步两路展开都报告未能取得旧全文并保留原摘录，输出里不含 Newer version。同一组另一页未被刷新，仍能展开为全文。',
        '再发一条新搜索，返回的新 revision 不同，用它读到的全文包含 Newer version。回复引用需要保留原召回证据的可追溯性，而非只保存一个永远指向最新内容的 URL。',
      ],
      evidence: ['expand', 'format', 'fixture'],
    },
  ],
  verification: {
    input: '发布两页，保存 Agent 搜索结果，再只重发 /agent，禁止展开阶段去抓网站。',
    assertion: '旧结果保留旧 revision 与原摘录，未更新的另一页可展开，新结果有新 revision 并可读新版正文。',
    result: '仅静态核对固定版本实现与集成夹具断言，未执行。',
    limit: '未验证真实站点抓取、历史版本长期存储及内容检索质量。',
  },
  invariants: [
    '全文展开使用保存结果的 revision。',
    '单页展开失败不会让整组召回摘录消失。',
  ],
  engineeringChecklist: [
    '在存储里保留 URL 和 revision，重发页面后同时核旧回答引用与新查询输出。',
    '人为让其中一页的旧 revision 不可读，确认另一页仍可正常展开。',
  ],
};

export default teardown;
