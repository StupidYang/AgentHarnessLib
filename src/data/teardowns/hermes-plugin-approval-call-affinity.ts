import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-plugin-approval-call-affinity',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "dd94285106d4a84580898fd4bd296ba6c6769747",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "两个工具同时等批准，一个“允许”应该交给谁？",
  subtitle: "跨 profile 授权范围、调用身份、命令启动期限的三个交接点",
  domain: '权限与审批',
  mechanisms: ['权限继承', '人工审批', '身份绑定'],
  scenarios: ['审批后继续执行', '限制操作权限'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "两个插件工具同时提问，第一个被允许，第二个被拒绝。Hermes 跟踪发起提问的原工具调用，并在写命令或借用旧授权之前，分别检查工具集合、批准规则和调用生命期。",
  keyFindings: [
    "profile 的工具白名单限制父级能交给子级的能力，显式空集仍为空。",
    "并发工具提问沿原 dispatch 接收答复，会话记住的授权由插件身份和单个规则共同限定。",
    "等待人的时间可从命令预算扣除，已经停止的调用不能凭迟到答复启动。"
  ],
  sourceFiles: [
    {
      id: "profile",
      commitSha: "87bc44d4a86af8f82bad90772d18d1fe6bb21fce",
      path: "agent/subagents/toolsets.py",
      symbol: "ProfileToolLimits",
      lines: [
        97,
        149
      ],
      role: "按照来源解析 profile 工具集交集和 MCP 拼写"
    },
    {
      id: "intersect",
      commitSha: "87bc44d4a86af8f82bad90772d18d1fe6bb21fce",
      path: "tests/tools/test_delegation_profile_route.py",
      symbol: "test_profile_child_gets_only_tools_both_the_parent_and_the_profile_have",
      lines: [
        596,
        626
      ],
      role: "对照默认范围、空集、来源重名与子 Agent 角色"
    },
    {
      id: "discovery",
      commitSha: "87bc44d4a86af8f82bad90772d18d1fe6bb21fce",
      path: "tests/tools/test_delegation_profile_route.py",
      symbol: "test_profile_child_reaches_no_disabled_tool_directly_or_through_tool_search",
      lines: [
        562,
        593
      ],
      role: "断言禁用工具不出现在发现入口或直接连接器调用"
    },
    {
      id: "dispatch",
      path: "tools/context.py",
      symbol: "_DispatchedCall",
      lines: [
        124,
        170
      ],
      role: "保存 dispatch 原线程和批准入口，并标记提前终止"
    },
    {
      id: "interrupt",
      path: "tools/context.py",
      symbol: "is_interrupted",
      lines: [
        202,
        209
      ],
      role: "询问和调度线程共用实际调用的中断状态"
    },
    {
      id: "concurrent",
      path: "tests/hermes_cli/test_plugin_request_approval.py",
      symbol: "test_the_dispatching_threads_prompt_answers_on_any_thread",
      lines: [
        127,
        165
      ],
      role: "两条并行提问一允一拒，自动回调不被使用"
    },
    {
      id: "grant",
      commitSha: "55a8e1bae117f29d7bcff5aac5186889b125ad98",
      path: "hermes_cli/plugin_choices.py",
      symbol: "request_approval",
      lines: [
        91,
        113
      ],
      role: "用限定插件和规则的 key 查已有 grant 和人类审批"
    },
    {
      id: "keys",
      commitSha: "55a8e1bae117f29d7bcff5aac5186889b125ad98",
      path: "tests/hermes_cli/test_plugin_request_approval.py",
      symbol: "test_a_grant_covers_one_rule_of_one_plugin",
      lines: [
        90,
        111
      ],
      role: "验证授权适用范围及与预调用规则的区隔"
    },
    {
      id: "spawn",
      commitSha: "efba96bb8e75b10381ff66411eca2fd9672953e0",
      path: "terminal_backends/environment.py",
      symbol: "refuse_after_dropped_question",
      lines: [
        785,
        815
      ],
      role: "申请后的进程启动入口检查被取消的提问"
    },
    {
      id: "budget",
      commitSha: "efba96bb8e75b10381ff66411eca2fd9672953e0",
      path: "terminal_backends/environment.py",
      symbol: "human_wait_seconds",
      lines: [
        818,
        858
      ],
      role: "扣除人工等待并在放弃命令时设置终止标记"
    },
    {
      id: "cutoff",
      commitSha: "efba96bb8e75b10381ff66411eca2fd9672953e0",
      path: "tests/hermes_cli/test_plugin_request_approval.py",
      symbol: "test_a_sandbox_question_outlives_the_command_timeout_but_not_the_call",
      lines: [
        91,
        145
      ],
      role: "核对慢批准与 Stop 后迟到批准两个结局"
    }
  ],
  sections: [
    {
      heading: "最先缩小的是子 Agent 可使用的能力",
      body: [
        "设父 Agent 可以访问一个名为 file 的 MCP 服务器，后来把任务派给另一个 profile。先核对能交给子 Agent 哪些工具，再讨论其中某个工具怎样请求批准。profile 声明工具列表时，子 Agent 取父范围与 profile 的交集。显式空表保持空，未声明列表可继承父级已授权范围。两边工具名会做组合展开，MCP 别名检查仍保留来源。父级只有 `mcp-file` 时，目标 profile 的 `file` 不会引入内置读、写工具。测试还从 tool search 和 connector 调用检查禁用工具不会绕回可调用范围。"
      ],
      evidence: [
        "profile",
        "intersect",
        "discovery"
      ]
    },
    {
      heading: "实际提问沿原调用返回",
      body: [
        "调用一开始绑定一个对象，保存发起线程、其审批回调及调用是否关闭。异步任务或承接提问的线程沿这份上下文找原回调，关掉调用或中断原线程都能结束等待。两条并发回归同时开放两个提示，输入 `once` 的调用结果为 true，输入 `deny` 的调用为 false。标成自动批准的回调即便会返回 `once`，也不被当作人。"
      ],
      evidence: [
        "dispatch",
        "interrupt",
        "concurrent"
      ]
    },
    {
      heading: "授权记忆也不能跑出原规则",
      body: [
        "选择会话授予时，需要能从插件身份和规则形成无歧义的授权键。插件 ID 以长度框定，规则可以含分隔符，另外有独立的运行中授权命名空间。回归先持久化同类的 pre-call 授权，运行中询问仍被拒绝，随后只对同插件同规则的再次提问放行。"
      ],
      evidence: [
        "grant",
        "keys"
      ]
    },
    {
      heading: "慢回复和失效回复需要分开",
      body: [
        "沙箱在准备启动进程阶段提问。命令计时扣除人工等待，夹具在一秒超时及两秒宽限都已过去后确认调用仍在等待，批准后退出码为 0，预期文件被创建。第二次询问期间发 Stop，调用返回 130，晚到的批准匹配零个问题，文件也没有生成。实现对命令放弃设置标志，并在进程启动边界检查已被放弃的问题。"
      ],
      evidence: [
        "spawn",
        "budget",
        "cutoff"
      ]
    }
  ],
  verification: {
    input: "跨 profile 工具空集及同名工具、同一会话两条并发请求、慢审批与 Stop 先到。",
    assertion: "只留下交集且禁用工具不能再发现；一允一拒归属准确；超出命令预算的批准仍可启动，Stop 后返回 130 且目标文件不存在。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "四组行为引自不同固定提交，只核源码和沙箱夹具，未运行真实审批渠道、远程 sandbox 或外部插件。"
  },
  invariants: [
    "工具可见范围、审批答复身份及命令是否仍可开始是独立判断。",
    "会话规则匹配单一插件身份和规则，超时或 Stop 也须重新检查当次调用能否继续。"
  ],
  engineeringChecklist: [
    "让两个调用并行提两个不同问题，并检查两条批准结果回到原 dispatch。",
    "分别配置未声明工具集、显式空工具集与 MCP／内置重名，检查最终提供给模型的工具 schema。",
    "模拟用户等待时间越过命令超时，然后分别返回批准和提前 Stop，检查进程是否创建。"
  ]
};

export default article;
