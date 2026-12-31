import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-namespace-erasure-cross-window-precedent',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'df8063c56886d3eddc86202d974f88f26ab905f1',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '删掉一个记忆空间，别让其他空间沿用引用它的答案',
  subtitle: 'Loom 的缓存先例与跨命名空间删除',
  domain: '记忆系统',
  mechanisms: ['数据隔离', '敏感信息处理', '结果校验'],
  scenarios: ['记忆过期或串用', '限制操作权限'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '一条已保存的回答可以在 A 空间生成，却引用 B 空间的记忆。删除 B 时，Loom 沿原回答的证据窗口找到这条派生物。',
  keyFindings: ['保存回答的命名空间和它读取的命名空间都进入删除判定。', '集成夹具覆盖跨命名空间失效、未受影响回答和组织级删除水位。'],
  sourceFiles: [
    {
      id: 'delete',
      path: 'server/erasure/store/steps_graph.py',
      symbol: 'delete_ask_precedents_by_namespace',
      lines: [632, 644],
      role: '按空间和引用窗口删除保存先例',
    },
    {
      id: 'saga',
      path: 'tests/integration/test_erasure_consolidated_quotes_live_ch.py',
      symbol: 'test_a_namespace_erasure_deletes_the_precedents_that_name_a_memory_row_of_the_namespace',
      lines: [257, 299],
      role: '经控制面验证跨窗口删除',
    },
  ],
  sections: [
    {
      heading: '先例保存在哪里，回答引用了哪里',
      body: [
        '组织里放三条已保存问答先例。一条源于空间 B，一条在空间 A 作答并同时查看 A 和 B，另一条在 A 作答且只查看 A。只用答复记录的 `namespace` 删除会留下第二条，系统仍可能返回曾读过 B 的答复。',
        '`delete_ask_precedents_by_namespace` 将其连同 `window_namespaces` 作为依赖边界交给 ClickHouse 删除。控制面夹具从 HTTP 发起删除 B，最后只读到第三条。该表没有用户维度或软删除列，底层分支使用 `ALTER DELETE`。',
      ],
      evidence: ['delete', 'saga'],
    },
    {
      heading: '操作回执要追到依赖对象的可见状态',
      body: [
        '夹具允许在某个步骤仍保留行时再次提交同一删除请求，等到回执 `completed` 后查询真实先例表。它还检查组织下 `namespace=\'*\'` 的 `erasure` 标记发生更新。两类断言分别覆盖依赖行消失和全组织可观察的删除水位。',
        '删除不能只靠正文关键词判断，B 的影响有可能只是作为来源理论上的一环。也不能把整个组织的先例都清掉，A 独立产生的那条是必要的反向用例。',
      ],
      evidence: ['delete', 'saga'],
    },
  ],
  verification: {
    input: '给先例表填入 B、A 的 A+B 窗口、A 的单独窗口，向控制面删除 B。',
    assertion: '最终只剩 A 自己的先例，组织范围删除水位比请求时间新。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对种入数据、重复投递、最终行和水位断言。',
    limit: '静态核对上游真实 ClickHouse 集成用例，未在本机发起 HTTP 或执行数据库删除。',
  },
  invariants: ['删除覆盖先例的归属和其保存的窗口依赖。'],
  engineeringChecklist: ['对同一 request ID 核查删除回执、读回行数和组织删除标记。', '给另一个空间准备有依赖与无依赖两个反例，观察最终保留项。'],
};

export default teardown;
