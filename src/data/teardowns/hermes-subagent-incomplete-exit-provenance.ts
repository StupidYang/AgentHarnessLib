import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-subagent-incomplete-exit-provenance',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "subagent",
  commitSha: "23dc1a9fb042b2579230965c3fb8c285a55a5d27",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "子 Agent 交了半份报告，父级该如何判断它的结束状态？",
  subtitle: "把返回正文、真实终止原因和 JSON 校验分开",
  domain: '多智能体协作',
  mechanisms: ['任务交接', '终止条件', '结果校验'],
  scenarios: ['子任务协作异常', '判断任务是否完成'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "子 Agent 检查了七个模块中的三个，写出一段报告，随后碰到重启限制。Hermes 可以把现有成果发给父级，同时标记任务尚未完成和能否继续。",
  keyFindings: [
    "有可用报告时可以返回 completed 条目，但 exit_reason 仍为 incomplete。",
    "真正达到迭代预算才标记截断，显式错误文本不会被当作完成报告。",
    "拒答中即便包含合法 JSON，也会拒绝 schema 认证并停止自动格式重试。"
  ],
  sourceFiles: [
    {
      id: "reason",
      path: "agent/subagents/child_run.py",
      symbol: "_unfailed_exit_reason",
      lines: [
        804,
        833
      ],
      role: "保留真实停机原因和简短可见说明"
    },
    {
      id: "status",
      path: "agent/subagents/child_run.py",
      symbol: "_build_result_entry",
      lines: [
        836,
        907
      ],
      role: "按错误、完成与可用报告计算父级输出"
    },
    {
      id: "exit",
      path: "tests/agent/subagents/test_delegate_incomplete_exit_reason.py",
      symbol: "test_restart_limit_is_not_reported_as_the_iteration_budget",
      lines: [
        34,
        98
      ],
      role: "局部正文、空正文、真实预算、显式错误和完整输出的对照"
    },
    {
      id: "schema",
      commitSha: "e1b3c87c764e536883d6bc346d0e781fdf77499d",
      path: "agent/subagents/child_run.py",
      symbol: "_validate_child_output_schema",
      lines: [
        648,
        690
      ],
      role: "仅对有业务答案的校验失败执行一次格式重试"
    },
    {
      id: "refusal",
      commitSha: "e1b3c87c764e536883d6bc346d0e781fdf77499d",
      path: "tests/tools/test_delegate_output_schema.py",
      symbol: "test_json_quoted_in_a_refusal_is_not_a_validated_answer",
      lines: [
        281,
        292
      ],
      role: "拒答引用合法 JSON 但仍失败、未重试"
    }
  ],
  sections: [
    {
      heading: "先看看子 Agent 交回了什么",
      body: [
        "重启限制夹具的结果是 `completed=false`、`failed=false` 和 `failure_reason=loop_error`。有报告的子任务在父级条目里标 `completed/incomplete`，并分类为可恢复。没有可用报告，同一个原因得到 `failed/incomplete`。只有退出原因确实属于 `max_iterations_reached` 或 `budget_exhausted`，才把该轮视为预算耗尽并标截断。缺少退出原因的旧结果保留历史兼容读法。"
      ],
      evidence: [
        "reason",
        "status",
        "exit"
      ]
    },
    {
      heading: "为何不能把 JSON 提取成功当业务成功",
      body: [
        "在另一个固定版本，真实终止状态参与是否存在答案的判断。内容过滤拒答引用了 `{\"city\":\"Berlin\"}`，文本提取有可能找到符合约定的对象，运行器仍把 `schema_valid` 改为 false，并返回校验信息。夹具只调用子任务一次，说明不会为了修格式重跑被拒绝的请求。作为对照，具有真实有效回复但未完整退出的旧夹具仍保持原 JSON 文本，不拼接提示破坏解析。"
      ],
      evidence: [
        "schema",
        "refusal",
        "exit"
      ]
    }
  ],
  verification: {
    input: "同一重启限制下分别有、没有部分输出，另建真实预算耗尽与引用合法 JSON 的拒答。",
    assertion: "父级同时能读到可用报告与 incomplete；无正文及拒答保持失败，拒答只一次调用。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "不同提交各测一类结果结构，未测真实内容过滤器或子任务继续后是否完成。"
  },
  invariants: [
    "父级条目状态与底层执行结束原因要分别传递。",
    "有内容可供解析不表示模型给出可接受的答案。"
  ],
  engineeringChecklist: [
    "分别断言 status、exit_reason、truncated 与 failure_reason。",
    "构造拒答正文中的合法 JSON，检查模型调用次数和 schema 错误。",
    "确认真实部分答复必要时仍能提供给父级。"
  ]
};

export default article;
