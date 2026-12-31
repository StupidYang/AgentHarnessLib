import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-memory-publication-stale-index',
  repo: "bytedance/deer-flow",
  repoUrl: "https://github.com/bytedance/deer-flow",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "0cc52e2fc2019e5aea9022e6b8400a84b88ea402",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "事实删掉后，DeerFlow 为什么还能搜到旧内容？",
  subtitle: "索引发布校验自己的快照，读取竞争时回退到事实文件",
  domain: '记忆系统',
  mechanisms: ['索引构建', '版本校验', '并发控制'],
  scenarios: ['记忆过期或串用', '检索结果不准'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "两个 memory pod 共享事实文件，各自维护检索索引。一个 pod 删除或更新事实，另一个 pod 的索引任务还握着旧快照；要保证晚到的发布最终不会让旧内容重新可检索。",
  keyFindings: [
    "读写双方都验证索引发布依据。",
    "争用窗口内可以直接检索事实本体。",
    "未发布影响按查询 scope 计算。"
  ],
  sourceFiles: [
    {
      id: "publish",
      path: "backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/storage.py",
      symbol: "_apply_retrieval_notifications",
      lines: [
        1040,
        1136
      ],
      role: "通知计数、代数与签名发布条件",
      commitSha: "0cc52e2fc2019e5aea9022e6b8400a84b88ea402"
    },
    {
      id: "search",
      path: "backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/storage.py",
      symbol: "search_facts",
      lines: [
        2111,
        2166
      ],
      role: "比较查询前后版本，待发布时回源",
      commitSha: "0cc52e2fc2019e5aea9022e6b8400a84b88ea402"
    },
    {
      id: "race-publish",
      path: "backend/tests/test_memory_retrieval_publication.py",
      symbol: "both scheduling gates must fire",
      lines: [
        90,
        177
      ],
      role: "旧快照、落盘变更与搜索交错",
      commitSha: "0cc52e2fc2019e5aea9022e6b8400a84b88ea402"
    },
    {
      id: "pending-search",
      path: "backend/tests/test_memory_retrieval_publication.py",
      symbol: "test_search_during_an_unpublished_delta_uses_canonical_facts",
      lines: [
        181,
        244
      ],
      role: "两种未发布窗口与隔离 scope",
      commitSha: "0cc52e2fc2019e5aea9022e6b8400a84b88ea402"
    }
  ],
  sections: [
    {
      heading: "索引更新需要证明接的是当前版本",
      body: [
        "记忆事实以磁盘文件为准，索引用于加速。索引变更开始和结束时推进各作用域的代数，中间还增加待发布通知计数。应用增量只有在上一修订准确对应索引已同步版本、其间发布并未改变代数时，才允许确认新签名；不能证明则丢掉签名，下一次重新核对。",
        "搜索线程也验证这份证据。发现本次请求的 scope 有未发布通知，就读事实本体。索引查询结束之后，还要在发布锁和缓存锁下确认全局和各 scope 代数未变化、也没有新通知，再把结果交出去。"
      ],
      evidence: [
        "publish",
        "search"
      ]
    },
    {
      heading: "旧发布迟到和查询正在执行分别验收",
      body: [
        "固定测试用两个事件门安排旧快照先采样、变更落盘、索引全量重建与查询交错。删除后 beta 无结果；若改名，gamma 只返回同一条事实 ID。其他 alpha 事实继续检索。",
        "另一个测试停在索引适配器写前、写后但签名尚未发布的时刻。两个窗口都应返回当前事实。测试只在第二个窗口安装索引搜索 spy，并确认这一窗口的实际索引搜索次数为零。让另一用户或 Agent 的 scope 有待发布通知，原 scope 的查询仍返回它自己的应有结果。"
      ],
      evidence: [
        "race-publish",
        "pending-search"
      ]
    }
  ],
  verification: {
    input: "两个同根目录 pod；卡住旧增量或索引发布，再删除或更新事实并查询。",
    assertion: "旧词不返回，更新后新词返回正确 ID，索引已写而签名仍未发布时，索引搜索零调用。",
    result: "静态核对固定提交的源码和测试断言，未运行上游测试。",
    limit: "这里的事实本体回退和版本栅栏来自同一固定实现。测试未覆盖跨主机共享盘时延或检索相关性。"
  },
  invariants: [
    "未证实对应当前事实的索引结果不能返回。",
    "晚到的索引增量不能被记为新状态。"
  ],
  engineeringChecklist: [
    "夹住索引变更前与签名发布前，比较索引调用和事实查询返回。",
    "变更某个 scope 后同时查另外一个 scope，核对行为及隔离性。"
  ]
} satisfies SourceTeardown;
