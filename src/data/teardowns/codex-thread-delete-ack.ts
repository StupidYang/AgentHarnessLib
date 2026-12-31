import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-thread-delete-ack',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "Rust",
  subsystem: "runtime-protocol",
  commitSha: "254fb6369c0ee81c68cdcf0c996116e7156410a4",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Codex 线程删除怎样等待后端回执",
  subtitle: "在同一个删除操作内先核对归属，再清理本地根与子线程",
  domain: '会话与持久化',
  mechanisms: ['超时控制', '身份绑定', '资源回收'],
  scenarios: ['工具回执丢失', '排查运行异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "用户删除一组线程，后端迟迟没有确认。适用后端回执的删除会保留 rollout 文件及索引，下一次重试才清理。",
  keyFindings: [
    "后端优先删除启用时，先做本地预检，整个回执阶段只占一个五秒期限。",
    "后端批次只报告当前用户与账号所拥有的线程。成功后本地仍按原预检列表清理，根线程最后删除。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "codex-rs/app-server/src/request_processors/thread_delete.rs",
      symbol: "thread_delete_response",
      lines: [
        70,
        176
      ],
      role: "启用后端优先删除时在独占许可内限时等待回执，再开始本地清理"
    },
    {
      id: "e-1-2",
      path: "codex-rs/app-server/src/request_processors/thread_delete.rs",
      symbol: "record_local_delete_requests",
      lines: [
        179,
        224
      ],
      role: "按当前账号归属选择后端批次"
    },
    {
      id: "e-2-1",
      path: "codex-rs/app-server/tests/suite/v2/thread_delete.rs",
      symbol: "thread_delete_requires_backend_acknowledgment_only_when_enabled",
      lines: [
        195,
        218
      ],
      role: "模拟未获回执，对照启用与关闭"
    },
    {
      id: "receipt-batch",
      path: "codex-rs/app-server/src/request_processors/thread_delete.rs",
      symbol: "record_local_thread_delete_requests",
      lines: [226, 264],
      role: "凭证刷新后重新核对账号，再提交后端批次",
    },
    {
      id: "receipt-timing-test",
      path: "codex-rs/app-server/tests/suite/v2/thread_delete.rs",
      symbol: "thread_delete_shares_one_deadline_across_signed_receipts",
      lines: [222, 281],
      role: "第一轮确认延迟六秒，第二轮立刻确认，并验证两份请求的线程清单",
    },
    {
      id: "receipt-retry-state-test",
      path: "codex-rs/app-server/tests/suite/v2/thread_delete.rs",
      symbol: "RECEIPT_ERROR",
      lines: [291, 337],
      role: "超时保留原文件与索引，重试删除原子树并逐条验证通知次序",
    }
  ],
  sections: [
    {
      heading: "回执阶段在物理清理之前",
      body: [
        "本地线程存储先预检根和后代。功能启用后，在持有线程列表的独占许可期间，给整个回执阶段五秒；回执报错或超时会早于任何线程清理准备返回。收据函数从 SQLite 读取创建者，缺索引则读取 rollout 元数据，也能读归档。只有用户与账号均匹配的线程纳入后端批次。没有适用认证或没有匹配线程时，这一步会跳过；刷新凭证后账号若变化则报错。",
        "回执完成后仍按原预检列表清理本地子树，按子线程逆序、根最后的顺序删除。因而归属过滤改变后端收到的清单，本地清理仍作用于请求的整棵树。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "receipt-batch"
      ]
    },
    {
      heading: "同样本地数据两种 feature 分支",
      body: [
        "离线夹具给同一线程准备 rollout 与 SQLite 条目，启用功能时得到回执错误，两份资料都保留；关闭功能时同一删除动作清掉两份资料。",
        "另一夹具给父线程配五个子线程，包含只有 rollout 元数据的同账号线程和另一个用户的线程。第一次后端 204 晚六秒，测试确认本地文件、索引状态没有变化；立即确认的重试清掉整个子树，按顺序收到删除通知。两次后端请求均只带同账号归属清单。"
      ],
      evidence: [
        "e-2-1",
        "receipt-timing-test",
        "receipt-retry-state-test"
      ]
    }
  ],
  verification: {
    input: "对照离线的 feature 开关，并用六秒延迟与即时响应处理同一棵混合归属的线程树。",
    assertion: "失败时原本地资料保留；成功重试后本地整树清理，后台两次都只收到同账号线程。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "未访问真实后端。测试没有证明跨后端和本地的分布式事务。"
  },
  invariants: [
    "回执阶段返回错误时，不能进入本地清理准备。",
    "回执批次按当前账号选择，本地删除顺序仍由预检后的线程树决定。"
  ],
  engineeringChecklist: [
    "模拟网络回执失败并核对 rollout 路径及 SQLite 条目都还在。",
    "对照 feature 关闭时同一删除请求的本地效果，检验回执阶段的等待上限。"
  ]
};

export default article;
