import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openai-agents-approval-effective-arguments',
  repo: "openai/openai-agents-python",
  repoUrl: "https://github.com/openai/openai-agents-python",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "b6c10cae94e7f898c64b27e3418960606491012a",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Agents SDK 怎样确认审批所见的参数与恢复目标",
  subtitle: "函数的有效参数预览与 Hosted MCP 的绑定校验",
  domain: '权限与审批',
  mechanisms: ['参数校验', '人工审批', '身份绑定'],
  scenarios: ['审批后继续执行', '限制操作权限'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "模型请求 pay，只填收件人。审批人还要能看到函数将采用的默认 dry_run。恢复另一种待审批调用时，保存的决定则需要重新找到原 Hosted MCP server。",
  keyFindings: [
    "`PreparedFunctionArguments.preview` 给验证后的参数做脱离引用的可读投影，保留原 JSON 作为排队调用。",
    "无法确定预览所用的工具时保留空缺。恢复 Hosted MCP 时，只有未完成的请求仍需匹配原服务器。"
  ],
  sourceFiles: [
    {
      id: "e-1-1",
      path: "src/agents/_function_tool_arguments.py",
      symbol: "PreparedFunctionArguments",
      lines: [
        20,
        53
      ],
      role: "复制已验证的参数用于预览，并核对工具、调用函数和原始参数是否仍相同"
    },
    {
      id: "e-1-2",
      path: "tests/test_function_tool_approval_arguments.py",
      symbol: "test_approval_previews_default_without_changing_the_queued_call",
      lines: [
        58,
        84
      ],
      role: "断言审批能看到 dry_run 默认值，快照仅存原调用，获批后按有效值执行"
    },
    {
      id: "e-1-3",
      path: "tests/test_function_tool_approval_arguments.py",
      symbol: "test_streamed_approval_previews_python_names_and_detaches_nested_values",
      lines: [
        87,
        113
      ],
      role: "改动流式审批预览的列表，核对实际参数仍使用规范化的小写文件名"
    },
    {
      id: "e-2-1",
      path: "src/agents/run_state.py",
      commitSha: "8d6b3618f1620d71b77ff612833da445468f124d",
      symbol: "_MISSING_HOSTED_MCP_SERVER",
      lines: [
        5826,
        5844
      ],
      role: "验证已结记录后，遇到未完成且无法绑定原服务器的审批项时报错"
    },
    {
      id: "e-2-2",
      path: "tests/test_run_state.py",
      commitSha: "8d6b3618f1620d71b77ff612833da445468f124d",
      symbol: "test_pending_hosted_mcp_requires_matching_server_on_restore",
      lines: [
        11779,
        11828
      ],
      role: "断言缺失或更换原标签都无法恢复，原服务器可继续原审批 ID"
    },
    {
      id: "preview-uncertain",
      path: "tests/test_function_tool_approval_arguments.py",
      symbol: "test_approval_preview_does_not_guess_from_a_dynamic_catalog",
      lines: [116, 161],
      role: "动态目录和命名空间的反例，区分不可得与真实空对象",
    },
    {
      id: "completed-hosted-server",
      path: "tests/test_run_state.py",
      commitSha: "8d6b3618f1620d71b77ff612833da445468f124d",
      symbol: "test_completed_hosted_mcp_approval_does_not_require_server_on_restore",
      lines: [11854, 11881],
      role: "已完成第一笔决定后移除第一台服务器，只绑定尚待审批的第二笔",
    }
  ],
  sections: [
    {
      heading: "从校验后参数生成预览",
      body: [
        "给 pay 传入 {to: A}，或者传未被识别为 Python 参数名的 dryRun，审批仍展示实际会使用的 dry_run=false。原 JSON 留在调用里，快照不保存派生预览，恢复时重建，批准前调用计数仍为零。绑定检查以工具对象、调用函数和原始参数为准。",
        "流式回归从 files 别名及 Report.csv 得到 paths 和小写文件名。审批界面改写预览里那份列表以后，工具最终只收到 report.csv。动态目录里另有同名 pay、但默认值不同的静态配置时，预览返回 None。无法获得预览和值确实为空的无参调用，有不同表示。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "e-1-3",
        "preview-uncertain"
      ]
    },
    {
      heading: "托管 MCP 恢复时重新解析目标",
      body: [
        "另一提交从保存状态恢复 Hosted MCP。运行仍可重试时，先验证已完成记录，再检查最后响应里尚待审批的项是否仍有工具绑定。移除原 server_label 或换成其他标签都会在恢复入口报错，模型调用数保持一；换回原配置，接受与拒绝都能产生原审批 ID 的响应。",
        "反例是一轮里有 first 和 second 两个审批。先拒绝且把 first 推进为已完成后，即使移除了第一台 server，也可以恢复尚待处理的 second。最终请求仍携带 first 的拒绝和 second 的批准两份决定。仅把批准或拒绝写入快照、尚未执行结算的请求仍要校验服务器。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2",
        "completed-hosted-server"
      ]
    }
  ],
  verification: {
    input: "省略默认值、别名规范化，以及在恢复时换掉 Hosted MCP server。",
    assertion: "预览反映有效值，无法确认目标时为空，修改预览不改调用。待审批目标缺失时恢复报错，已经结算的决定仍可重放。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "函数与 Hosted MCP 来自独立提交，未执行真实外部工具。"
  },
  invariants: [
    "`PreparedFunctionArguments.preview` 给验证后的参数做脱离引用的可读投影，保留原 JSON 作为排队调用。",
    "另一提交在完成记录验证及旧版本重建之后，核查仍能重试的响应中是否有未绑定、也未完成的审批请求。"
  ],
  engineeringChecklist: [
    "把调用原 JSON 和审核预览同时断言，覆盖默认值、字段别名和被应用改过的预览副本。",
    "恢复未结 Hosted MCP 请求时分别用同标签、换标签和无原工具的配置。"
  ]
};

export default article;
