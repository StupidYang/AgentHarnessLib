import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-deferred-input-tool-receipt',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "a6f2473d2ba5a9dc262de76dda52608d6c401221",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "工具已出结果，end hook 却报错，恢复还会再调一次吗？",
  subtitle: "按已接纳响应、待发工具结果和待发用户输入恢复",
  domain: '会话与持久化',
  mechanisms: ['事件重放', '调用配对', '幂等与去重'],
  scenarios: ['运行中断后继续', '工具回执丢失'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "订票工具写出 `ticket` 后，结束回调抛错。此前被模型过滤器推迟的地址和工具执行时追加的「Email the ticket」都仍待发。恢复后的第一次模型请求要把票据和两条输入送到已接纳响应的后面。",
  keyFindings: [
    "服务端管理历史需要重建调用与本地未发送结果的归属。",
    "有已提交工具结果的状态可续跑，工具自身失败且缺结果的分支会拒绝继续。",
    "程序化工具审批恢复还需从分类用旧历史中摘除即将重放的那一份完成项。"
  ],
  sourceFiles: [
    {
      id: "tracker",
      path: "src/agents/run_internal/agent_runner_helpers.py",
      symbol: "hydrate_server_conversation_tracker",
      lines: [
        269,
        323
      ],
      role: "由已接纳响应与本地记录恢复跟踪器和未发送调用集合"
    },
    {
      id: "receipt-test",
      path: "tests/test_run_state_pending_input.py",
      symbol: "test_server_deferred_input_survives_tool_failure",
      lines: [
        994,
        1102
      ],
      role: "覆盖正常、流式、流式快照和无结果分支"
    },
    {
      id: "drop-copy",
      path: "src/agents/run_internal/turn_resolution.py",
      commitSha: "b97127127864ceb09fb3b13c8ea66ea5a3e6d3c8",
      symbol: "_history_before_replayed_completions",
      lines: [
        1649,
        1677
      ],
      role: "按提供方项 ID 与调用 ID 移除当前重放的一份完成项"
    },
    {
      id: "classify",
      path: "src/agents/run_internal/turn_resolution.py",
      commitSha: "b97127127864ceb09fb3b13c8ea66ea5a3e6d3c8",
      symbol: "classifier_context_items",
      lines: [
        2561,
        2572
      ],
      role: "在审批恢复的分类工作视图使用修正历史"
    },
    {
      id: "program-test",
      path: "tests/test_programmatic_tool_calling.py",
      commitSha: "b97127127864ceb09fb3b13c8ea66ea5a3e6d3c8",
      symbol: "test_resume_approval_after_another_program_completes",
      lines: [
        2363,
        2417
      ],
      role: "两份程序审批与三种检查点恢复测试"
    }
  ],
  sections: [
    {
      heading: "写回接纳的调用，保留结果与两条用户输入",
      body: [
        "模型请求的输入过滤器先略去最后一条内容。订票工具拿到调用、追加第二条输入并返回 `ticket`，回调故意报错。恢复代码从原始输入、已生成记录、模型响应和会话项重建服务端对话跟踪器。已接纳的 interruption 还补入 processed response 的新项，序列化后即可关联可能没有提供方 item ID 的调用。候选未发送调用 ID 来自最新模型响应和仍可枚举的工具，跟踪器另记服务端已拥有的项。",
        "测试恢复后的第三次模型调用沿用 `resp-book`，输入正好是 `book` 的工具结果加两条用户消息。已接受状态拒绝再添加临时输入；恢复成功后 pending 清空，生成历史、session 序列化和两种回放都只留一套 book 调用与结果。若订票函数自身先抛错，恢复报 `output was not committed`，模型次数停在两次。"
      ],
      evidence: [
        "tracker",
        "receipt-test"
      ]
    },
    {
      heading: "一个完成项同时出现在旧历史与待重放响应里",
      body: [
        "程序化工具的另一回归先为库存 A-1 审批，下一响应同时带 A 的完成输出与 B-2 的待审批调用。调用分类器要把这份响应重放一遍。重放的 completed `program_output` 与历史项用 `(item id, call_id)` 配对，从分类使用的历史中摘掉一份相同项，避免已完成程序出现两次；缺少这一对标识的项沿旧历史保留。",
        "测试分别恢复内存对象、JSON round trip 和去掉 response ownership 的旧快照，最终 A-1、B-2 各调用一次，模型回答 done，最后一次输入的 program_output 列表只含 A 的一个调用 ID。这段证据属于 `b971271` 的程序化工具分类，前一节属于 `a6f2473` 的 Responses 跟踪器恢复。"
      ],
      evidence: [
        "drop-copy",
        "classify",
        "program-test"
      ]
    }
  ],
  verification: {
    input: "固定版假模型执行两次工具，其中一次 end hook 报错；另用两个分批审批的程序化库存查询。",
    assertion: "前者恢复时发送未发送的工具结果与待输入，遇无提交结果则拒绝；后者各 SKU 执行一次并返回 done。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "函数调用计数来自夹具，未验证数据库的外部副作用或任意程序调用的跨进程一致性。"
  },
  invariants: [
    "恢复时须区分模型已接纳、工具已提交和回复已发往服务端三个节点。",
    "程序化完成项清理作用于分类用的历史，仅移除当前待重放完成的一个对应副本。"
  ],
  engineeringChecklist: [
    "在工具返回后与返回前各注入一次错误，保存状态再恢复，核对模型请求的 previous_response_id 与实际输入。",
    "把 A 已完成与 B 待批放进同一响应，分别核对最初旧历史与分类临时副本中的 A 完成项。"
  ]
};

export default article;
