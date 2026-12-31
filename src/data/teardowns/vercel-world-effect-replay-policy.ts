import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'vercel-world-effect-replay-policy',
  repo: "vercel-labs/durable-harness",
  repoUrl: "https://github.com/vercel-labs/durable-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "24a8871c99dc98ab318c770cf0ef6ea83af1e7f1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "工具意图落了盘，恢复时该重新派发还是报告执行不明？",
  subtitle: "Durable Harness 按工具 replay 声明处理遗弃记录，部分进度保留在失败结果。",
  domain: '工具调用',
  mechanisms: ['断点恢复', '幂等与去重', '调用配对'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "日志里有写请求的工具意图和一条 started，进程在最终结果之前中断。恢复端无法判断外部服务是否已经写成。Durable Harness 给每个 effect 定义可重放策略，写入与探查可以在这个边界作不同决定。",
  keyFindings: [
    "接管方先取得运行代次，再处理旧进程遗留的意图。",
    "`safe` 将运行步骤转回可重试；`never` 留 interrupted 结果和部分进度。",
    "原模型步骤已完成时直接复用，之后仍可接新输入。"
  ],
  sourceFiles: [
    {
      id: "recovery-loop",
      path: "packages/harness-world/src/driver.ts",
      symbol: "resolveAbandoned",
      lines: [
        785,
        826
      ],
      role: "接管有效后处理遗弃工具，发现被抢占即停止"
    },
    {
      id: "policy",
      path: "packages/harness-world/src/driver.ts",
      symbol: "async function resolveAbandoned",
      lines: [
        1527,
        1570
      ],
      role: "可安全重放请求释放旧步骤，禁止重放保留 partial"
    },
    {
      id: "type",
      path: "packages/harness-world/src/types.ts",
      symbol: "ReplayPolicy",
      lines: [
        11,
        19
      ],
      role: "可重放判断由工具定义宣告"
    },
    {
      id: "kernel",
      path: "packages/harness-world/src/kernel.test.ts",
      symbol: "recovers a crashed invocation with the effect replay policy",
      lines: [
        99,
        142
      ],
      role: "中断不可重放工具，保留进度并继续新请求"
    },
    {
      id: "retry",
      path: "packages/harness-world/src/fold.test.ts",
      symbol: "retryOf",
      lines: [
        89,
        104
      ],
      role: "仅允许正确关联的重试替换旧记录"
    }
  ],
  sections: [
    {
      heading: "一条 started 不足以认定执行结果",
      body: [
        "演示中假工具读到 `HELLO`，写了 `{started:'HELLO'}` 进度后一直挂起。用同一数据目录开第二个 World，使已有 intent 成为遗弃记录。恢复先确认本代仍可写，再读工具的进度。`never` 记录 `step_failed`，带 `interrupted:true` 和进度，并说明可能部分执行。测试检查前一模型步骤仍是 attempt 1，之后新输入的工具另起并完成。"
      ],
      evidence: [
        "recovery-loop",
        "policy",
        "type",
        "kernel"
      ]
    },
    {
      heading: "可安全重放的前提由调用语义决定",
      body: [
        "可重放操作的 `step_retrying` 只把旧尝试释放给调度。真正补跑时要用新 step 明确 `retryOf` 原步骤。折叠用例中，写错原步骤 ID 的重试不生效，正确重试接受，旧结果再迟到也不影响它。",
        "给一个读取或有稳定业务幂等键的外部操作标为 `safe` 前，应确认两次请求产生同一业务操作。对于不可重放工具，先前 `started` 只是证据，部分日志不能替代供应商的最终收据或另行对账。"
      ],
      evidence: [
        "policy",
        "type",
        "retry"
      ]
    }
  ],
  verification: {
    input: "用固定本地 World 中断 `never` 假工具，并给折叠层输入一条合法、一条不合法的 `safe` 重试链。",
    assertion: "不可重放保留中断与部分结果，原已完成模型步骤不重跑；可重放的替代记录必须引用正确已释放步骤。",
    limit: "可重放对照仅核实现和折叠夹具，未独立运行真实只读工具恢复。禁止重放样本使用假工具，未覆盖真实外部副作用。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "禁止重放工具的中断处理不派发另一次相同效果。",
    "重试必须替换明确释放的步骤，原步骤的迟到结果不能结算新尝试。"
  ],
  engineeringChecklist: [
    "让工具写进度后挂起，核恢复日志保留的进度和实际外部调用计数。",
    "用成功读取或幂等写验证 retryOf，另故意改错误引用并送旧结果。",
    "检查 `never` 的业务对账来源，避免把 interrupted 当作明确失败未写入。"
  ]
};

export default teardown;
