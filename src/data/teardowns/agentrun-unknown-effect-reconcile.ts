import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-unknown-effect-reconcile',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "7299358f268cfd7486bbd8dfc8a2c217a12a0843",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "写工具断线后，AgentRun 凭什么补记结果？",
  subtitle: "从外部派发前的准入屏障，到按原调用 ID 对账和记录未知成本",
  domain: '会话与持久化',
  mechanisms: ['断点恢复', '检查点', '结果校验'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 9,
  oneLiner: "创建单据的连接断开。新进程只见一条没有结果的准入记录，原调用可能尚未送出，也可能已经成功。AgentRun 保留这种不确定性，等宿主用原 ID 交回核实过的结果，或把仍然无法核实的决策交给人工复查。",
  keyFindings: [
    "宿主的 `afterAdmit` 位于准入提交与实际派发之间。屏障失败可以留下准入而不发送请求。",
    "宿主可按原 ID 补记结果，再由驱动核对声明产物。回调空返时原操作仍待对账，回调抛错时本次打开失败。",
    "同一驱动下，已问但未落下答案的 Judge 转人工复查，费用记为未知且只入账一次。"
  ],
  sourceFiles: [
    {
      id: "barrier",
      path: "packages/dsl/src/recovery/driver.ts",
      symbol: "afterAdmit",
      lines: [
        1195,
        1236
      ],
      role: "准入提交、屏障、停止检查与派发的顺序"
    },
    {
      id: "barrier-test",
      path: "packages/dsl/test/recovery-admit-barrier.test.mjs",
      symbol: "logged",
      lines: [
        16,
        45
      ],
      role: "用内存日志断言屏障前后顺序"
    },
    {
      id: "reconcile",
      path: "packages/dsl/src/recovery/driver.ts",
      symbol: "options.reconcile",
      lines: [
        592,
        617
      ],
      role: "打开未知调用的对账窗口，根据 ID 落结果和产物摘要"
    },
    {
      id: "resume-effect",
      path: "packages/dsl/src/recovery/driver.ts",
      symbol: "FROZEN_EFFECT_UNKNOWN",
      lines: [
        1165,
        1181
      ],
      role: "区分可撤回只读请求、未完成调用及可消费收据"
    },
    {
      id: "once",
      path: "packages/dsl/test/recovery-reconcile.test.mjs",
      symbol: "counter.calls",
      lines: [
        23,
        81
      ],
      role: "同一调用补记、漏补、回调抛错、陌生 ID 及晚到"
    },
    {
      id: "artifacts",
      path: "packages/dsl/test/recovery-reconcile.test.mjs",
      symbol: "FROZEN_ARTIFACT_INVALID",
      lines: [
        83,
        104
      ],
      role: "缺少文件拒绝补记，已补记的产物发生变化后拒绝恢复"
    },
    {
      id: "judge",
      path: "packages/dsl/src/recovery/with-recovery.ts",
      symbol: "admitDecision",
      lines: [
        63,
        115
      ],
      role: "决策持久后才调用 Judge，已请求未回执转中断并入账"
    },
    {
      id: "decision-commit",
      path: "packages/dsl/src/recovery/driver.ts",
      symbol: "decisionEnded",
      lines: [
        1072,
        1083
      ],
      role: "同一次提交更新决定状态和费用"
    },
    {
      id: "judge-test",
      path: "packages/dsl/test/recovery-decision-intent.test.mjs",
      symbol: "unpricedQuestionCount",
      lines: [
        56,
        120
      ],
      role: "已答未提交、已回答有收据和第三次打开的对照断言"
    }
  ],
  sections: [
    {
      heading: "第一条记录证明准入，发送还要过屏障",
      body: [
        "把创建单据换成一个假写工具。`journal.admit` 同时提交调用记录与驱动状态；驱动等宿主配置的 `afterAdmit` 完成，再检查取消和截止时间，最后把同一 ID 交给工具。屏障抛错后，准入可能已经存在，假工具却从未发送。",
        "内存 journal 测试记录三个事件 `admit`、`sync`、`sent`，屏障通过时三者依次发生，抛错时清单仅有 `admit`。这里的 `sync` 是实验标记，不能据此推算磁盘何时完成刷写。"
      ],
      evidence: [
        "barrier",
        "barrier-test"
      ]
    },
    {
      heading: "第二次打开，先对账再向前走",
      body: [
        "假 adapter 在收到已经发起的 `registry_lookup({id:7})` 后递增计数并抛异常。测试用同一个内存 store 重开驱动，generation 从 1 走到 2。宿主收到原 ID、`unknown` 状态和调用意图，主动补交 `{found:'kept'}` 后工作流完成，adapter 调用累计仍为 1。空回调让恢复报 `FROZEN_EFFECT_UNKNOWN`，回调异常会成为 `RECOVERY_RECONCILE_FAILED` 的原因。补记不接受本轮未知列表之外的 ID，也不接受回调结束后的调用。",
        "若节点声明产出 `out.txt`，补记先从原 ID 找到声明并计算实际文件的摘要。缺文件会拒绝补记。写入 `bytes` 后可以补记，再改为 `changed`，重开就会报 `FROZEN_ARTIFACT_INVALID`。普通对账回调交来的是它自己的业务断言，驱动检查调用身份和本地产物，外部成功与否仍由宿主向业务服务核实。",
        "遇到未完成的写操作先停住，可以留出按原 ID 核实结果的机会。显式只读且 journal 支持 `retract` 时，驱动另有撤回旧准入再重新执行的路径。"
      ],
      evidence: [
        "reconcile",
        "resume-effect",
        "once",
        "artifacts"
      ]
    },
    {
      heading: "Judge 结果无法补交时，保留未知费用",
      body: [
        "同一驱动也先提交 Judge 的请求，再实际发问。假 Judge 返回答案后让存储拒绝后续提交，重开时记录还停在 `requested`。包装器将其标为 `interrupted`，在同一次本地提交中加一个未知费用计数，并进入 `decision_interrupted` 复查。第三次打开仍需复查，但不会累加已记录的未知费用。该夹具通过存储拒绝写入模拟中断，没有终止测试进程。",
        "对照用例把答案和收据先提交，再令节点提交失败。重开仍只调用过 Judge 一次，但这次工作流完成，保留原来的 `0.003` 费用。单一数值总额遮不住那条未定价的请求，状态上要保留 `unpricedQuestionCount`。"
      ],
      evidence: [
        "judge",
        "decision-commit",
        "judge-test"
      ]
    }
  ],
  verification: {
    input: "用同一内存 store 重开，分别设置工具发送前屏障抛错、假工具派发后抛错、对账缺失或返回不同 ID，及 Judge 回答后拒绝保存。",
    assertion: "写操作有回执才继续，恢复累计调用仍为 1；缺失和错误补记各按故障阶段拒绝；Judge 复查状态与 `unpricedQuestionCount=1` 在再次打开后保持。",
    limit: "内存日志和假服务测试只刻画调用顺序及状态。未覆盖实际进程终止、真实刷盘、服务端业务状态与真实模型账单。",
    command: "在已构建 DSL 包的上游根目录运行 `node --test packages/dsl/test/recovery-admit-barrier.test.mjs packages/dsl/test/recovery-reconcile.test.mjs packages/dsl/test/recovery-decision-intent.test.mjs`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "现有未完成写调用碰到相同 ID 时保持未知，禁止未经对账进入新的派发。",
    "补记范围受本次打开的未知 ID 集合和回调寿命约束；声明产物在补记及恢复时都检查。",
    "决策从 `requested` 进入 `interrupted` 与未知费用同时提交，重开同一决策不再入账。"
  ],
  engineeringChecklist: [
    "分别在屏障之前和外部请求之后中断，交叉验证本地事件链、实际外部请求数和可查询的业务事实。",
    "对声明产物的任务测试缺文件与补记后被改写两种情况。",
    "在现有已知费用之外制造一个未落结果的判定，报告中保留未知项数量并核对重复打开不加计。"
  ]
};

export default teardown;
