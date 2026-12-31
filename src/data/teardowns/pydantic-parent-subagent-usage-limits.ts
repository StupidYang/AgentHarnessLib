import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-parent-subagent-usage-limits',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "subagent",
  commitSha: "926bd7aa14d0ca397170186feddea947d40d26e1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 怎样给子代理扣除仍在执行的父任务预算",
  subtitle: "账面用量、在途预留和远端剩余额度",
  domain: '成本与预算',
  mechanisms: ['预算分配', '并发控制', '用量统计'],
  scenarios: ['控制调用成本', '子任务协作异常'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "工具调用还没写回父用量，父调用仍得占一个名额。",
  keyFindings: [
    "`ToolCallReservation` 以调用 ID 持有额度，结束时释放未结项。",
    "`_remaining_limits` 从父上限减去已花费和在途请求及工具。"
  ],
  sourceFiles: [
    {
      id: "parallel-inflight",
      path: "tests/harness/sub_agents/test_subagents.py",
      symbol: "test_parallel_children_count_each_others_requests_in_flight",
      lines: [1006, 1029],
      role: "两个子代理共同使用父额度，限制实际请求总数",
    },
    {
      id: "e-1-1",
      path: "pydantic_ai_slim/pydantic_ai/_usage_reservations.py",
      symbol: "ToolCallReservation",
      lines: [
        181,
        223
      ],
      role: "按工具调用 ID 预留在途名额，工具退出时释放尚未结算的额度"
    },
    {
      id: "e-1-2",
      path: "pydantic_ai_slim/pydantic_ai/_usage_reservations.py",
      symbol: "RequestReservation",
      lines: [
        226,
        257
      ],
      role: "在同一同步步骤校验并预留模型请求名额"
    },
    {
      id: "e-1-3",
      path: "tests/harness/sub_agents/test_subagents.py",
      symbol: "test_child_batch_that_does_not_fit_under_the_parent_tool_calls_limit_runs_no_call",
      lines: [
        1170,
        1195
      ],
      role: "父级剩余额度放不下整个子工具批次时断言零执行"
    },
    {
      id: "e-2-1",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/sub_agents/_toolset.py",
      commitSha: "517f5f9960fead0ececc89a3cf6d6c305e95a30b",
      symbol: "_remaining_limits",
      lines: [
        2773,
        2791
      ],
      role: "将父运行已用额度和在途预留折算为远端剩余额度"
    },
    {
      id: "e-2-2",
      path: "tests/harness/sub_agents/test_task_control.py",
      commitSha: "517f5f9960fead0ececc89a3cf6d6c305e95a30b",
      symbol: "test_a_remote_task_gets_what_is_left_of_the_limits_and_the_deadline",
      lines: [
        2192,
        2251
      ],
      role: "核对实际派发的请求额度、工具额度和继承截止点"
    }
  ],
  sections: [
    {
      heading: "本地预算包括已放行调用",
      body: [
        "`ToolCallReservation` 以调用 ID 持有额度，结束时释放未结项。请求的校验与预留之间没有 `await`。`reserving_all` 嵌套运行即使本身未设该上限，也参与在途计数。工具测试把子批次放到父额度末尾，余额不够整批时一个工具也没有执行。另一个上游测试给两个并行子代理各 50 次局部上限，父任务一共只能发 6 次且先用掉 1 次。两边都实际请求模型，却总共只送出 5 次。若只读已完成请求的统计，两个并行调用可能同时看见最后一个空位。"
      ],
      evidence: [
        "e-1-1",
        "e-1-2",
        "parallel-inflight",
        "e-1-3"
      ]
    },
    {
      heading: "远端运行从零计量",
      body: [
        "`_remaining_limits` 从父上限减去已花费和在途请求及工具。每请求输入上限原样透传。回归用继承用量的父运行和派发记录，验证远端收到 3 次请求、9 次工具限额，另带原单请求输入上限及截止点。"
      ],
      evidence: [
        "e-2-1",
        "e-2-2"
      ]
    }
  ],
  verification: {
    input: "父额度小于本地批次所需。另测试远端任务派发。",
    assertion: "超限的本地批次零调用，远端拿到扣过预留的配额。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "两者是不同入口。远端提交不是实时共享父用量。"
  },
  invariants: [
    "`ToolCallReservation` 以调用 ID 持有额度，结束时释放未结项。",
    "`_remaining_limits` 从父上限减去已花费和在途请求及工具。"
  ],
  engineeringChecklist: [
    "父运行还持有委派工具时发起子工具批次，验证在途额度占用。",
    "远端启动时检查请求、工具和每请求限额，再单独核对截止点。"
  ]
};

export default article;
