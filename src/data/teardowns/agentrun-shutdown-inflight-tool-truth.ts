import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-shutdown-inflight-tool-truth',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "73a6c8782267a9ea7ce75cf46db9f1f93d81f236",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "部署停机截断工具后，下一代 Runner 可以告诉模型什么？",
  subtitle: "保留已经成功的答案，对只读中断回报无结果，写调用保留执行不明",
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "服务部署叫停正在运行的 Pi 工具，进程尚能写日志。这是最容易把中断异常写成工具最终结果的时刻。AgentRun 要根据实际完成状态和工具种类，决定此时写出哪一份回执。",
  keyFindings: [
    "普通写调用因 runner 停机被截断时不写正常工具结果，之后以未知效果恢复；恰好成功的调用可以留住原结果。",
    "直接只读调用结束为中断且无结果，避免后继运行自动再付一次成本。",
    "嵌套脚本的外层报中断，但内部调用可能已经发生；后续测试分别检查请求派发和记账一次。"
  ],
  sourceFiles: [
    {
      id: "cut",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "cutByStop",
      lines: [
        2833,
        2843
      ],
      role: "选择 Pi 普通读取和写调用被停机时的输出方式"
    },
    {
      id: "answer",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "answerOfCut",
      lines: [
        2873,
        2890
      ],
      role: "区分成功/拒绝、错误结果和抛异常"
    },
    {
      id: "test",
      path: "packages/serve/test/adapter-pi-shutdown-cut.test.mjs",
      symbol: "assert.equal(ran, 1)",
      lines: [
        22,
        61
      ],
      role: "四种停止时结果上的差别与两代 runner 的运行计数"
    },
    {
      id: "nest",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "CALLS_CUT_BY_STOP",
      lines: [
        2914,
        2924
      ],
      role: "嵌套脚本需要外层中断说明，内部效果可能已生效",
      commitSha: "8341f2c481751866dde8206d5b5b44d09b62e848"
    },
    {
      id: "price",
      path: "packages/serve/test/adapter-paid-call-booking.test.mjs",
      symbol: "paidRequestsOf",
      lines: [
        133,
        177
      ],
      role: "对照直接和内部付费工具的派发、计账和模型输入",
      commitSha: "8341f2c481751866dde8206d5b5b44d09b62e848"
    }
  ],
  sections: [
    {
      heading: "进程还活着，错误回执也可能撒谎",
      body: [
        "夹具让 `work` 开始，runner 收到停止后延迟释放机器，日志仍可写。普通顶层写调用若抛出取消异常或返回一般工具错误，运行循环保留未结状态，恢复后给出可能部分执行的说明。成功返回的 `42 rows written` 照常保留。源码也保留工具明确拒绝时的回执，内核故障则沿原异常路径退出。",
        "直接只读调用的中断结果则写明没有结果，如果需要可另发一次调用。夹具让第二代 runner 正常结束，四种情况都要求 `ran=1`。这个计数检查的是恢复流程没有自动重做该调用。"
      ],
      evidence: [
        "cut",
        "answer",
        "test"
      ]
    },
    {
      heading: "脚本外层与内部效果分开对账",
      body: [
        "在后一个固定版本中，外层脚本或批量工具被截断时，返回中断工具错误，并提示内部已经开始的调用可能生效。收到这样的回执时，模型要先查内层调用事实。夹具让直接或脚本内工具发一个模拟计费请求，恰在发送后停机。后继请求的文字分别呈现无结果、可能生效或内部调用可能生效，两代只有一次派发和一条付费请求记录。",
        "核对账本和核对工具结果应各取证据。两代 runner 记账一次不能证明嵌套工具从未在外部产生副作用。"
      ],
      evidence: [
        "nest",
        "price"
      ]
    }
  ],
  verification: {
    input: "两代 Pi runner；第一代执行中的工具分别抛异常、返回失败、同时成功或为直接只读。另将假收费调用置于直接路径和嵌套脚本。",
    assertion: "共有一次执行，下一代只收到与场景匹配的工具回执；付费对照只观察到一次调用及一笔正费用。",
    limit: "使用假模型、假费用和 runner fixture，未测生产部署、真实供应商账单或外部写入幂等。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "停机与成功并发时保留实际成功结果；无结果的写调用不伪造业务失败或未执行。",
    "外层脚本是否中断不决定内层调用是否已生效。"
  ],
  engineeringChecklist: [
    "延迟释放会话，分别制造工具成功、失败和直接读中断，检查后继模型实际看到的回执。",
    "把一个付费工具置于脚本内，比较脚本中断回执、子调用计数及收费记录。"
  ]
};

export default teardown;
