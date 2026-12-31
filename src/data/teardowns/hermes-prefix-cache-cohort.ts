import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'hermes-prefix-cache-cohort',
  repo: "NousResearch/hermes-agent",
  repoUrl: "https://github.com/NousResearch/hermes-agent",
  language: "Python",
  subsystem: "subagent",
  commitSha: "d3f80125cc49b4c3739fb551051548c811364341",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "七个子任务并行启动，谁值得等一次缓存预热？",
  subtitle: "让共享前缀的子任务等待自己的首个响应",
  domain: '成本与预算',
  mechanisms: ['缓存复用', '队列调度', '超时控制'],
  scenarios: ['任务排队与阻塞', '控制调用成本'],
  difficulty: "进阶",
  readMinutes: 4,
  oneLiner: "一批委派交给七个子 Agent，其中三项同用模型 A、两项同用模型 B、一项用不同 profile，另一项关闭缓存。Hermes 让潜在同组读者稍等，同时避免整个批次被某一组拖住。",
  keyFindings: [
    "分组键同时包含请求路由、profile 与凭据范围、临时系统提示和工具名。",
    "先提交各组领跑者，再安排跟随者等待自己的组。",
    "首个响应、领跑者退出和等待期限均可打开等待，停止请求可以中止尚未开始的成员。"
  ],
  sourceFiles: [
    {
      id: "key",
      path: "agent/subagents/prefix_gate.py",
      symbol: "_cohort_key",
      lines: [
        29,
        54
      ],
      role: "计算路由与前缀分组身份"
    },
    {
      id: "schedule",
      path: "agent/subagents/prefix_gate.py",
      symbol: "submission_order",
      lines: [
        72,
        104
      ],
      role: "选择各组领跑者并先排入线程池"
    },
    {
      id: "wait",
      path: "agent/subagents/prefix_gate.py",
      symbol: "_wait",
      lines: [
        104,
        127
      ],
      role: "释放或停止单组等待"
    },
    {
      id: "split",
      path: "tests/agent/subagents/test_delegate_prefix_cache_gate.py",
      symbol: "test_each_cache_sharing_cohort_waits_only_for_its_own_leader",
      lines: [
        158,
        191
      ],
      role: "各组独立释放和不同 profile 的对照"
    },
    {
      id: "fallback",
      path: "tests/agent/subagents/test_delegate_prefix_cache_gate.py",
      symbol: "test_a_non_streamed_first_response_or_a_failed_leader_releases_siblings_before_the_cap",
      lines: [
        102,
        126
      ],
      role: "非流式响应和首次失败均可结束等待"
    },
    {
      id: "cap",
      path: "tests/agent/subagents/test_delegate_prefix_cache_gate.py",
      symbol: "test_gate_is_off_by_default_bounded_by_the_cap_and_a_stopped_sibling_never_starts",
      lines: [
        52,
        63
      ],
      role: "禁用、达到等待上限与 Stop 的对照"
    }
  ],
  sections: [
    {
      heading: "七个任务里，哪些可以直接开始？",
      body: [
        "模型 A 和 B 使用不同路线，各自产生第一位领跑者。同是 A，但另一个 profile 的任务单独成组，因为分组还比较配置目录和凭据摘要。临时系统提示和排序后的工具名也参与比较。配置没有开启 prompt caching 的成员不进等待。线程池容量有限时，所有领跑者在跟随者前提交，避免等待者先占满线程。",
        "在这七项里，`A1`、`B1`、另一 profile 的 A 占前三个提交位。不缓存的任务也不用等。只有 `A2`、`A3` 和 `B2` 会等同组的首个响应。若每项都换成不同分组，`for_children` 找不到跟随者，直接返回 `None`，连等待对象都不建。"
      ],
      evidence: [
        "key",
        "schedule", "split"
      ]
    },
    {
      heading: "用假时钟分开释放 A 与 B",
      body: [
        "测试固定等待时钟，先让模型 B 的领跑者报告开始接收流。在这之后 B 的跟随者启动，而 A 的两个跟随者仍未启动。为 A 更新 API 调用计数后，A 的等待者才启动。另一组让领跑者首次请求在任何分块前抛异常，退出标志也会释放跟随者。无响应时仅等到配置时限，期间收到 Stop 的成员可直接跳过。"
      ],
      evidence: [
        "wait",
        "split",
        "fallback",
        "cap"
      ]
    }
  ],
  verification: {
    input: "模型 A/B 两组、另一 profile 与未启用缓存的任务，分别触发首块、非流式结果、首调失败和停止。",
    assertion: "不同组只随自己的首响应解除等待；失败可提前释放；已有停止标记的等待者不运行。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "组键表示本地预热判断，工具名一致未证明请求载荷字节相同，未测供应商缓存命中。"
  },
  invariants: [
    "预热等待只约束同一分组内的跟随任务。",
    "领跑者退出时总会释放同组等待。"
  ],
  engineeringChecklist: [
    "限制线程池容量并记录领跑者和跟随者提交顺序。",
    "冻结等待时钟，在两个领跑者不同时间发首块时比较实际启动集合。",
    "人工记录供应商读缓存值，和本地等待关系分开归因。"
  ]
};

export default article;
