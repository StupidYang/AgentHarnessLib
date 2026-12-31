import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'langgraph-postgres-delta-prune-ancestry',
  repo: "langchain-ai/langgraph",
  repoUrl: "https://github.com/langchain-ai/langgraph",
  language: "Python / SQL",
  subsystem: "memory",
  commitSha: "ffb4999e61140cef65a95daa65cea83888ec861f",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "只留最新 checkpoint，为什么 DeltaChannel 可能读不回来？",
  subtitle: "按重建路径保留各通道的种子和增量，裁剪与分段读并发时检查结果。",
  domain: '会话与持久化',
  mechanisms: ['检查点', '并发控制', '补偿清理'],
  scenarios: ['并发写入冲突', '历史重复或丢失'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "普通 checkpoint 有完整值，可以只留最新版本。DeltaChannel 的 head 有时只指向旧种子与其后的几条写入。直接删除全部老行，会留下一个表面存在却无法还原状态的 head。",
  keyFindings: [
    "prune 为每个命名空间找 head，对 DeltaChannel 沿父链保留必要种子和写入，然后重链。",
    "`0`、空串和 `False` 是可作为种子的值；该夹具的 `None` 和空 blob 不能结束祖先搜索。",
    "写入与 prune 并行时，新 checkpoint 不在裁剪快照里。分页读取缺祖先要换到单语句重新读。"
  ],
  sourceFiles: [
    {
      id: "ancestor",
      path: "libs/checkpoint-postgres/langgraph/checkpoint/postgres/base.py",
      symbol: "_delta_checkpoints",
      lines: [
        360,
        394
      ],
      role: "按各通道沿祖先查种子和增量，防止环"
    },
    {
      id: "prune",
      path: "libs/checkpoint-postgres/langgraph/checkpoint/postgres/base.py",
      symbol: "_keep_latest",
      lines: [
        397,
        446
      ],
      role: "用同一快照取 head、保留祖先、删无用项并重连"
    },
    {
      id: "read",
      path: "libs/checkpoint-postgres/langgraph/checkpoint/postgres/aio.py",
      symbol: "walk_cursor_by_ch",
      lines: [
        485,
        544
      ],
      role: "分页重建仍缺祖先时转到完整单语句读取"
    },
    {
      id: "retain",
      path: "libs/checkpoint-postgres/tests/test_prune.py",
      symbol: "test_keep_latest_keeps_what_the_head_reads_its_delta_channels_from",
      lines: [
        279,
        314
      ],
      role: "对比普通线程、delta 分支、保留关系和重建值"
    },
    {
      id: "value",
      path: "libs/checkpoint-postgres/tests/test_prune.py",
      symbol: "test_keep_latest_stops_at_a_plain_value_but_not_at_null_or_an_empty_blob",
      lines: [
        317,
        347
      ],
      role: "区别普通值、null 与空 blob"
    },
    {
      id: "race-read",
      path: "libs/checkpoint-postgres/tests/test_prune.py",
      symbol: "test_history_read_survives_a_prune_between_any_two_statements",
      lines: [
        469,
        513
      ],
      role: "在多个 SQL 读步骤间注入另连接裁剪"
    },
    {
      id: "race-new",
      path: "libs/checkpoint-postgres/tests/test_prune.py",
      symbol: "test_keep_latest_keeps_the_history_of_a_delta_checkpoint_saved_while_it_runs",
      lines: [
        681,
        709
      ],
      role: "并行新子节点仍可从 snapshot 和写入重建"
    }
  ],
  sections: [
    {
      heading: "保留的不是最近 N 行，而是还原当前值所需的行",
      body: [
        "清理器先取每个命名空间的 head，在 DeltaChannel 中沿父链寻找各通道最近已存的种子和到 head 的写入。可能 A 用近期的 snapshot，B 还要再找更早一行。选中的检查点连回保留链，其他行和无引用的 blob 才可删除。测试在普通线程与 delta 线程同跑一次 prune，普通只剩一行，delta 的链接和读取值等于清理前。",
        "夹具将种子换成 `[1]`、`0`、空串或假值 `False`，均可止于该已存普通值；换成 `None` 则必须继续保留更早的根。插入标记为 empty 的 blob 不改变这个结论。"
      ],
      evidence: [
        "ancestor",
        "prune",
        "retain",
        "value"
      ]
    },
    {
      heading: "两边都在动时，观察的是重建正确",
      body: [
        "清理使用 REPEATABLE READ 下的一份快照，后来的 checkpoint 即使 ID 逆序，也不应落入这次删除。给正在被清理的 delta 线程同时保存子节点，测试仍能从 `snapshot` 加 `m1,m3,new` 重建。",
        "读取侧大链按页查元数据，遇到另一个事务重连祖先后，原游标可能在后页找不到下一父节点。固定版发现有未完成的 walk，会切到不分页的单条 SQL 重新发现链。测试将页长变成 2，轮流在第 N 条读语句之前触发另连接的 prune，每次比较历史值。它检验选定并发交错，并未把整个两阶段读取说成一个全局事务。"
      ],
      evidence: [
        "prune",
        "read",
        "race-read",
        "race-new"
      ]
    }
  ],
  verification: {
    input: "普通线程、增量分支和初值变化，注入与 prune 并发的新 checkpoint 与跨查询历史读取。",
    assertion: "普通仅保留一个 head，delta 重建值和写入次序一致；已落新 checkpoint 不被这次清理删除。",
    limit: "仅静态核 Postgres saver SQL 和测试，未启动数据库，未测部署负载、真实死锁或第三方 saver。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "DeltaChannel 的保留集合由重建 head 所需种子和写入决定。",
    "并发保存不在裁剪快照中，分页读缺少所需祖先时必须重取完整链。"
  ],
  engineeringChecklist: [
    "对多个通道分别放入 snapshot、普通假值、null 和空 blob，核清理前后种子及写入列表。",
    "跨两个连接在每次分页查询前插入 prune，再比较最终值和保留链。"
  ]
};

export default teardown;
