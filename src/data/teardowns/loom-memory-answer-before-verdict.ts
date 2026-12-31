import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'loom-memory-answer-before-verdict',
  repo: 'ClickHouse/loom',
  repoUrl: 'https://github.com/ClickHouse/loom',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '3f8c07427ffb763d532cc288911483a0e0e4d275',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '写记忆已经返回，什么能读，什么只能等？',
  subtitle: '分清当前行、检索结果和真正可重放的回执',
  domain: '记忆系统',
  mechanisms: ['记忆更新', '幂等与去重', '身份绑定'],
  scenarios: ['记忆过期或串用', '限制操作权限'],
  difficulty: '专家',
  readMinutes: 5,
  oneLiner: '调用者收到了 `memory.set` 的 pending 响应，下一步可能要按键回读、做向量检索，或者在服务切到 PostgreSQL 后用同一幂等键重试。这三次读核对的是不同对象。',
  keyFindings: [
    '符合条件的新 ClickHouse key 可以先保存文本并响应，索引和冲突处理另行完成。',
    '切换权威存储时，幂等回执需要保留 body 之外的授权检查、namespace 及已服务文档。',
    '`e3c315e8` 把内容请求的有效受众加入幂等请求标识，别名解析人与读取收窄状态影响能否返回旧回执。',
  ],
  sourceFiles: [
    {
      id: 'eligibility',
      path: 'server/memory/app/set_after_answer.py',
      symbol: 'answers_before_verdict',
      lines: [98, 118],
      role: '按新键、配置、调用方式和资源上限筛选早响应入口',
    },
    {
      id: 'first',
      path: 'server/memory/app/set_after_answer.py',
      symbol: 'insert_then_judge',
      lines: [121, 173],
      role: '先写 pending 行再调度后处理',
    },
    {
      id: 'later',
      path: 'server/memory/app/set_after_answer.py',
      symbol: 'judge_after_answer',
      lines: [202, 251],
      role: '后台嵌入、文档发布、冲突判定和失败时的补偿',
    },
    {
      id: 'read-test',
      path: 'tests/integration/test_memory_set_after_answer.py',
      symbol: 'test_a_new_key_answers_pending_and_reads_back_at_once',
      lines: [64, 77],
      role: '回执和按键读的标识、版本及正文一致',
    },
    {
      id: 'verdict-test',
      path: 'tests/integration/test_memory_set_after_answer.py',
      symbol: 'test_wait_for_verdict_answers_the_verdict',
      lines: [107, 158],
      role: '比较稍后被标冲突与等待后直接返回冲突',
    },
    {
      id: 'migrate',
      path: 'server/cli/authority_switch.py',
      symbol: '_copy_idempotency',
      lines: [491, 576],
      role: '筛选未到期回执并将授权、namespace 和已读文档写入 PostgreSQL',
      commitSha: '7c0b9b22ee9b0f8502b817f5998853b0a9bca4ec',
    },
    {
      id: 'replay-test',
      path: 'tests/integration/test_authority_switch_pg.py',
      symbol: 'test_the_switch_copies_every_column_of_a_stored_answer',
      lines: [45, 175],
      role: '回执经 seal 后读回，逐项核对返回和服务证据',
      commitSha: '7c0b9b22ee9b0f8502b817f5998853b0a9bca4ec',
    },
    {
      id: 'audience-hash',
      path: 'server/core/idempotency.py',
      symbol: 'request_hash',
      lines: [268, 314],
      role: '将有效受众纳入幂等请求标识',
      commitSha: 'e3c315e8e7fcca8861ebfb3d0826a97f36f3fc12',
    },
    {
      id: 'audience-logical',
      path: 'tests/unit/test_idempotency_transport.py',
      symbol: 'test_the_audience_a_call_reads_for_is_part_of_the_hash',
      lines: [433, 458],
      role: '受众输入形态对照',
      commitSha: 'e3c315e8e7fcca8861ebfb3d0826a97f36f3fc12',
    },
    {
      id: 'audience-replay',
      path: 'tests/unit/test_idempotency_transport.py',
      symbol: 'test_a_keyed_call_sent_again_for_a_person_audience_that_resolves_or_narrows_otherwise_is_a_conflict',
      lines: [540, 624],
      role: '同键受众改变冲突',
      commitSha: 'e3c315e8e7fcca8861ebfb3d0826a97f36f3fc12',
    },
  ],
  sections: [
    {
      heading: '能按键读到，仍可能没有向量和最终状态',
      body: [
        '插入一条短篇、未标记且无写前置条件的全新 semantic 记忆，在 ClickHouse 权威路径可先存 `pending` 行，再把后处理排进程内步骤。回执带有 ID、版本和内容摘要，`memory.get` 能立即据此读回活动正文。回归等待搜索可用后断言这些字段一致，但没有断言第一次 search 一定没找到：后台可能已经跑得够快。',
        '后台先做向量和搜索文档，再跑近邻冲突判定。下一条相近且不同 key 的记忆起初也可回答 pending，随后两个条目指向对方，读回状态为 conflicted。若调用方传 `wait_for_verdict=true`，成功回执直接带 conflict 和 peer。既有 key、标签 shadow、请求前置条件或 PostgreSQL 权威都不走这一早回分支。',
      ],
      evidence: ['eligibility', 'first', 'later', 'read-test', 'verdict-test'],
    },
    {
      heading: '迁移回执时，重放回答仍需原来的证据',
      body: [
        '另一个固定提交验证存储切换后的幂等重放。在 ClickHouse 注入 `memory.set` 的已完成回执，body 为 `{id: m-1, version: 1}`，它还记录在 `ops` 查 reader、在 `notes` 查 writer，并保存 `docs` 的 `s3://a`、`s3://b`。只迁移 body 会丢失原操作读过哪里与需要哪些 authorization checks。迁移器读取未过期回执，在 PostgreSQL 写成 done；不能编码的回执可跳过，后续请求可能重新执行。',
        '集成夹具将旧回执复制并按新后端的引导步骤封存，再直接调用 `_done_hit` 打开，比较正文、角色检查元数据、主 namespace、已服务 namespace 和两条 `ItemRef`。没有正文或关联条目的 204 则读回空属性。该用例观察的是已存回执的解封结果，没有发起 HTTP 重试或跨库恢复后台步骤。',
      ],
      evidence: ['migrate', 'replay-test'],
    },
    {
      heading: '重用同一个幂等键，拿到答案的还是同一个人吗？',
      body: [
        '旧回执能完整搬到新存储，还要看这次能否把内容交给请求者。`e3c315e8` 处理了一个具体例子。第一次按个人地址返回答案，第二次带上完全相同的请求和幂等键，那个地址却已经指向另一个人。此时即使旧答案仍在，也不能原样重放。',
        '请求散列在内容调用上纳入有效受众。个人受众还记录原写法、解析人的身份和是否收窄。夹具在相同 scope key 下断言 `(conflict, hit, in_progress) = (True, None, False)`，恢复首次上下文才能命中原正文；同群组受众从 header 改为等价字段仍是同一请求。',
      ],
      evidence: ['audience-hash', 'audience-logical', 'audience-replay'],
    },
  ],
  verification: {
    input: '用新短文本触发 pending，再提交相近的第二条；独立迁移一条带角色检查和两份文档引用的未过期回执。 另在 `e3c315e8` 的幂等门禁夹具中用同 key 与同请求体变更解析受众。',
    assertion: '按键立即读回相同版本；冲突状态在后续发布；迁移前后的重放保留 response 和附件证据。 解析身份或收窄变动产生冲突，复原受众后命中，等价来源保持一致。',
    result: '仅静态核对固定提交的源码与测试断言，未本地执行。核对了首次回读、等待判定和已经迁移的回执断言。 新增仅静态读传输与门禁夹具，未执行真实 HTTP/MCP。',
    limit: '未运行存储和向量后端，未复测实时双写、PG 故障切换或迁移进行中的挂起步骤。 未测试真实别名目录更新与权威存储切换同时发生。',
  },
  invariants: ['写响应中的 pending 表示某些后处理仍可能未完成。', '迁移时只有能由目标存储表示的未过期回执可供继续重放。'],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: 'e3c315e8',
      url: 'https://github.com/ClickHouse/loom/commit/e3c315e8e7fcca8861ebfb3d0826a97f36f3fc12',
      change: '`e3c315e8` 把内容请求的有效受众加入幂等请求标识，别名解析人与读取收窄状态影响能否返回旧回执。',
    },
  ],
  engineeringChecklist: [
    '分别记录写回执、立即 get 及等待后的搜索和 conflict 列表，用同一 ID/版本串起三时点。', '迁移回执用授权检查和已服务文档做差异检查，至少带一条不含正文的回执作对照。',
    '保留请求体和 key，分别变更受众来源、地址绑定的人和收窄状态，再回到首次上下文，检查冲突及命中。',
  ],
};

export default teardown;
