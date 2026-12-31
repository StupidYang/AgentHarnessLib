import type { SourceTeardown } from '../../types';

export default {
  id: 'deerflow-compaction-reference-question-retention',
  repo: "bytedance/deer-flow",
  repoUrl: "https://github.com/bytedance/deer-flow",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "6f4774fcee0edeaa7d3a69dfd85de2088935cbd1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "上下文压缩之后，问题引用的资料还在吗？",
  subtitle: "保护用户请求的组成部分，按剩余历史重算后续增量",
  domain: '上下文工程',
  mechanisms: ['摘要压缩', '历史裁剪', '上下文注入'],
  scenarios: ['上下文超长', '历史重复或丢失'],
  difficulty: "进阶",
  readMinutes: 5,
  oneLiner: "用户先给参考资料，末尾才提出问题。内部提醒穿插后，若只保留最近一条人类消息，模型可能看到问题却找不到引用资料。即使保留的问题完整，投影的持久增量也要重新对齐剩余历史。",
  keyFindings: [
    "当前请求可含多条消息和显式参考资料。",
    "内部持久消息可以夹在请求组成部分之间。",
    "压缩后须用可见历史重算差量。"
  ],
  sourceFiles: [
    {
      id: "caller-input",
      path: "backend/packages/harness/deerflow/agents/middlewares/context_window.py",
      symbol: "user_request_indices",
      lines: [
        310,
        355
      ],
      role: "区分当前请求、资料和内部消息",
      commitSha: "6f4774fcee0edeaa7d3a69dfd85de2088935cbd1"
    },
    {
      id: "retention",
      path: "backend/tests/test_summarization_middleware.py",
      symbol: "test_compaction_keeps_reference_with_current_question",
      lines: [
        2305,
        2332
      ],
      role: "夹有内部提醒的当前问题和资料",
      commitSha: "6f4774fcee0edeaa7d3a69dfd85de2088935cbd1"
    },
    {
      id: "delta-projection",
      path: "backend/packages/harness/deerflow/agents/middlewares/durable_context_middleware.py",
      symbol: "visible_artifacts",
      lines: [
        1163,
        1194
      ],
      role: "按照本次实际消息顺序构建增量基线",
      commitSha: "5ea6d16786a70ee3bb2346790c7e0201fa47c28f"
    },
    {
      id: "delta-after-compaction",
      path: "backend/tests/test_durable_context_middleware.py",
      symbol: "test_compaction_dropping_an_update_recomputes_the_delta_from_surviving_messages",
      lines: [
        1868,
        1896
      ],
      role: "删掉 A+B 后恢复 B 与 C",
      commitSha: "5ea6d16786a70ee3bb2346790c7e0201fa47c28f"
    }
  ],
  sections: [
    {
      heading: "向左寻找同一请求的附件与正文",
      body: [
        "`_active_turn_start` 先找最新真实调用者输入；紧贴它的资料附件可以向左找回。内部持久更新和提醒没有新用户轮的含义，向前追同轮参考资料时可以越过；遇到上一轮真正输入便停止。然后在压缩分界把资料、问题和保留尾段组合起来，旧轮仍可进入摘要。",
        "回归夹具交替放入不同资料、提醒和问题，留下最近问题引用的资料与给定数量的工具尾部；上一轮资料与未保留的工具可以摘要。测试直接比较保留下来的消息对象及待摘要消息的顺序。"
      ],
      evidence: [
        "caller-input",
        "retention"
      ]
    },
    {
      heading: "重放事实只能从压缩后的可见消息推导",
      body: [
        "持久上下文将在出站时投影成制品列表。头部快照有 A，两个后续更新分别产生 A+B 和 A+B+C；如果压缩删除中间更新，只按旧全量视图算“新增 C”，模型就永远看不到 B。投影扫过本次实际保留的快照及消息，以看到的最近列表作为基线。",
        "测试删除 A+B 后，第一可见块仍有 A，第二块增量同时带 B 和 C，不再重复 A；把实际请求块还原后列表等于完整登记表。由于全量记录与增量投影视图分开，摘要删除中间记录只是改变了重新计算的基线。"
      ],
      evidence: [
        "delta-projection",
        "delta-after-compaction"
      ]
    }
  ],
  verification: {
    input: "在参考资料和问题间插入内部提醒；删除 A+B 的中间持久更新后准备出站请求。",
    assertion: "当前资料、问题和指定尾部原样保留；幸存基线 A 之后的更新同时带 B 与 C。",
    result: "静态核对固定提交的源码和测试断言，未运行上游测试。",
    limit: "资料保留和出站增量证明来自不同提交，未对模型实际理解能力做评测。"
  },
  invariants: [
    "压缩不拆开当前问题及其资料。",
    "缺失中间增量后，保留块依然可还原全量可见事实。"
  ],
  engineeringChecklist: [
    "为相邻两个用户轮分别放入资料和提醒，检查保留和摘要对象。",
    "删除中间制品更新，从实际 wire 消息重建列表并和完整表核对。"
  ]
} satisfies SourceTeardown;
