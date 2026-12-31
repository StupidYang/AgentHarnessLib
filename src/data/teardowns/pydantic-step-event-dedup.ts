import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'pydantic-step-event-dedup',
  repo: "pydantic/pydantic-ai",
  repoUrl: "https://github.com/pydantic/pydantic-ai",
  language: "Python",
  subsystem: "runtime-protocol",
  commitSha: "9582d0c7dfecdf46cee40232874e0dfd65769d25",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "Pydantic AI 如何去重重放的并行工具事件",
  subtitle: "Prefect 重试改变回调顺序时，步骤、事件种类和调用 ID 仍能定位",
  domain: '可观测性',
  mechanisms: ['轨迹记录', '幂等与去重', '事件重放'],
  scenarios: ['历史重复或丢失', '运行中断后继续'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "同一流程重试时，缓存结果能改变并行工具完成的回调顺序。持久化事件使用工具自己的标识来匹配首轮记录。",
  keyFindings: [
    "工具事件键使用步骤、种类和 tool_call_id，省略随回调先后变化的序号。",
    "顺序执行的其他事件仍保留事件序号。",
    "同一步里的重复执行若沿用调用 ID，同类日志折叠成一条。"
  ],
  sourceFiles: [
    {
      id: "key",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/step_persistence/_capability.py",
      symbol: "_event_key",
      lines: [
        67,
        81
      ],
      role: "工具事件用步骤、种类及调用 ID 作为去重键"
    },
    {
      id: "record",
      path: "src/pydantic_ai_harness/pydantic_ai_harness/step_persistence/_capability.py",
      symbol: "_append_event",
      lines: [
        433,
        463
      ],
      role: "将计算出的幂等键随步骤事件交给事件存储"
    },
    {
      id: "retry",
      path: "tests/harness/step_persistence/test_prefect_step_persistence.py",
      symbol: "test_a_retried_flow_records_each_parallel_tool_event_once",
      lines: [
        23,
        77
      ],
      role: "改变并行工具完成顺序后重试，验证每个开始和结束事件只存一条"
    }
  ],
  sections: [
    {
      heading: "组合事件键进入存储",
      body: [
        "并行 `slow` 和 `fast` 在模型响应里的顺序固定，但结束回调取决于运行时。`_event_key` 为工具事件使用 `step_index:kind:tool_call_id`，把开始和结束区分开。调用 ID 后续步骤复用时又由步骤索引隔开。对不携带调用 ID 的事件使用事件序号，允许同一步中出现两条同类非工具事件。",
        "`_append_event` 把算好的键写到持久化记录。去重由存储对同一运行的幂等键执行。"
      ],
      evidence: [
        "key",
        "record"
      ]
    },
    {
      heading: "重试夹具观察四条工具日志",
      body: [
        "`slow` 先等待 `fast` 的信号，首轮快工具先完成。流程拿到代理输出后人为抛错，然后按 Prefect 的缓存恢复用例再运行一次。最终从内存步进存储查到一个 run，两次流程尝试，且按 `(kind, tool_call_id)` 分组只有四条工具事件。",
        "观察点是运行事件日志。即使工具底层重新执行，只要事件键一样，仍可能折叠成一条。"
      ],
      evidence: [
        "retry"
      ]
    }
  ],
  verification: {
    input: "两个有固定调用 ID 的并行工具和一次人为触发的 Prefect 重试。",
    assertion: "最终输出为 `done`，尝试两次，只登记一个运行，两次工具各保留一条开始与完成事件。",
    result: "仅静态核对固定提交的实现和上游测试断言，未本地执行上游测试。",
    limit: "未观察真实 provider 请求、真实工具副作用次数或内存存储之外的适配器。"
  },
  invariants: [
    "工具事件身份不依赖并行回调序号。",
    "去重作用域是一个运行。"
  ],
  engineeringChecklist: [
    "让重试回放顺序和首轮完成顺序不同。",
    "把日志幂等与外部调用幂等分别测试。"
  ]
};

export default article;
