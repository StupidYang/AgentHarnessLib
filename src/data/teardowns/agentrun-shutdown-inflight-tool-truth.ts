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
  subtitle: "区分工具结果、后台命令告警、被停回答和已审批调用的用户回执",
  domain: '工具调用',
  mechanisms: ['取消传播', '结果校验', '断点恢复'],
  scenarios: ['工具回执丢失', '环境启动或退出'],
  difficulty: "专家",
  readMinutes: 9,
  oneLiner: "服务部署叫停正在运行的 Pi 工具，进程尚能写日志。这是最容易把中断异常写成工具最终结果的时刻。AgentRun 要根据实际完成状态和工具种类，决定此时写出哪一份回执。",
  keyFindings: [
    "普通写调用因 runner 停机被截断时不写正常工具结果，之后以未知效果恢复；恰好成功的调用可以留住原结果。",
    "直接只读调用结束为中断且无结果，避免后继运行自动再付一次成本。",
    "嵌套脚本的外层报中断，但内部调用可能已经发生；后续测试分别检查请求派发和记账一次。",
    "晚到事实各有归属：后台命令通知交给原轮或尚未报告的下一轮，Pi 回答 note 依赖原回答入库，审批结果取真实中断标记。",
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
    },
    {
      id: "lost-bg-record",
      path: "packages/run-adapters/src/kernel/registry/background.ts",
      symbol: "backgroundLost",
      lines: [
        489,
        509
      ],
      role: "为旧机器上仍活跃的后台进程生成带启动身份的遗失结束记录",
      commitSha: "9c50ac7ca856ef40c0b9617b95b62d0ea7d70d68"
    },
    {
      id: "lost-bg-turn",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "backgroundLossSaid",
      lines: [
        3326,
        3339
      ],
      role: "把待告知结束原因附给原轮主会话可读工具结果",
      commitSha: "9c50ac7ca856ef40c0b9617b95b62d0ea7d70d68"
    },
    {
      id: "lost-bg-queue",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "allRead",
      lines: [
        4686,
        4692
      ],
      role: "结果交付后清掉对应已排队单独通知",
      commitSha: "9c50ac7ca856ef40c0b9617b95b62d0ea7d70d68"
    },
    {
      id: "lost-bg-test",
      path: "packages/serve/test/background-end-tells-agent.test.mjs",
      symbol: "const SAID",
      lines: [
        1501,
        1574
      ],
      role: "首次报告、巡检先排队、嵌套与提醒替代路径",
      commitSha: "9c50ac7ca856ef40c0b9617b95b62d0ea7d70d68"
    },
    {
      id: "stop-note-guard",
      path: "packages/serve/src/runner/loop/computer-notes.ts",
      symbol: "piStoppedAnswer",
      lines: [
        54,
        86
      ],
      role: "只读最后已持久的 aborted 回答，并按回答 ID 防重复",
      commitSha: "befdbc809711e450161c235329502fa5032f747a"
    },
    {
      id: "stop-note-takeover",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "tellPiStopped",
      lines: [
        3799,
        3819
      ],
      role: "接管先消费未取 Stop，再从当前轮范围取中断回答",
      commitSha: "befdbc809711e450161c235329502fa5032f747a"
    },
    {
      id: "stop-note-test",
      path: "packages/serve/test/stopped-answer-told.test.mjs",
      symbol: "answerNote",
      lines: [
        372,
        430
      ],
      role: "在 cut answer、note、run end 三点故障后验证回执去向",
      commitSha: "befdbc809711e450161c235329502fa5032f747a"
    },
    {
      id: "acp-shutdown",
      path: "packages/run-adapters-acp/src/harness.ts",
      symbol: "hostCloses",
      lines: [
        1661,
        1704
      ],
      role: "进程停机或代理主动返回取消时查宿主是否关闭，决定留开轮次还是提交中断",
      commitSha: "6bab32a30bcaca8238e18fa4980a65987186ee34"
    },
    {
      id: "acp-shutdown-test",
      path: "packages/run-adapters-acp/test/stop-signal.test.mjs",
      symbol: "hostCloses",
      lines: [
        140,
        169
      ],
      role: "两种宿主状态相同 interrupted 但存储和后续动作不同",
      commitSha: "6bab32a30bcaca8238e18fa4980a65987186ee34"
    },
    {
      id: "approved-view",
      path: "packages/serve/src/run-view.ts",
      symbol: "outcomeShows",
      lines: [
        979,
        1005
      ],
      role: "用 interrupted 区分审批后工具失败和回执已交模型的用语",
      commitSha: "f8088c9904ab0ddfd3f02830a7102d989b9dbc18"
    },
    {
      id: "approved-source",
      path: "packages/serve/src/run-view.ts",
      symbol: "result?.interrupted",
      lines: [
        1092,
        1102
      ],
      role: "从真实结果行的标记生成用户看到的派生说明",
      commitSha: "f8088c9904ab0ddfd3f02830a7102d989b9dbc18"
    },
    {
      id: "approved-view-test",
      path: "packages/serve/test/store-approval-rows.test.mjs",
      symbol: "const CUT",
      lines: [
        295,
        327
      ],
      role: "分别对底层 failed、null 的中断行核用户展开卡片",
      commitSha: "f8088c9904ab0ddfd3f02830a7102d989b9dbc18"
    },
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
    },
    {
      heading: "后台命令结束，原来这轮还可收到原因",
      evidence: [
        "lost-bg-record",
        "lost-bg-turn",
        "lost-bg-queue",
        "lost-bg-test"
      ],
      body: [
        "后台命令已经返回进程编号，随后它所在的电脑丢失。这个事实与前台命令超时后下一项的 `NOT_RUN` 不同。后台的损失先按进程号和启动时间入待告知表，能附到一个同轮主会话的正常工具文本时，保留该文本并附上丢失说明。即使巡检已经先排出一条下一轮通知，只要还没实际发送，也能改由当前回答交付，并在收尾删掉已经读到的通知。",
        "有 steer 通道的会话可发同轮文字，脚本内部、子代理、结构化结果和新的后台启动不会抢走这份说明。若原轮没有合适的工具结果，或带告警的轮次失败，夹具仍期望下一轮通知一次。"
      ]
    },
    {
      heading: "看到过流式文字，是否就能补写被停的回答？",
      evidence: [
        "stop-note-guard",
        "stop-note-takeover",
        "stop-note-test"
      ],
      body: [
        "用户主动按 Stop 时，Pi 先持久化被截断的 assistant，记录 `aborted`，再从原文生成会话 note，最后写 run 终态。接管若发现尚未消费的 Stop，先处理它，再从本轮范围查持久文本。回归在三个提交点前各拒绝一次。切断回答尚未入库时，下一用户输入不会夹带任何旧内容；已保留回答时，按对应条目 ID 恢复一次提示，人工后续消息才带着它送入模型。",
        "若 runner 只是失租、没有用户 Stop，则恢复普通模型请求，不产生“用户停止回答”的 note。这个判定只解释已保存的模型文本，不说明同时在跑的工具是否产生外部效果。"
      ]
    },
    {
      heading: "同样报告中断，存储与用户视图仍要各自表态",
      evidence: [
        "acp-shutdown",
        "acp-shutdown-test",
        "approved-view",
        "approved-source",
        "approved-view-test"
      ],
      body: [
        "ACP 的 agent 自己因信号返回 `cancelled`。宿主也要关停时，会话虽然向上报告 `interrupted`，却不追加 turn end，使下一 runner 恢复原轮。宿主继续活着时则写明中断，新消息另开一轮。用户主动 interrupt 走独立入口，甚至不查询 `hostCloses`。",
        "用户查看已经获准的工具时，审批成功只表示放行。时间线若有 `interrupted` 标记，展示优先说“已中断”，即使底层状态字段为 failed 或 null。测试检查卡片不得声称结果已发给模型，原始中断标记也只留在真实工具结果行。"
      ]
    },
  ],
  verification: {
    input: "基准 Pi 四种停机结果和嵌套假收费。后续对照后台电脑丢失、Pi 人工 Stop 前后失租、ACP agent 自取消与人看到的审批卡片。",
    assertion: "付费夹具的原调用与记账各一次。正常工具可在原轮追加后台丢失说明；仅已入库的被停回答得到一次 note；宿主关闭时 ACP 留 open turn；审批卡片保留中断语义。",
    result: "仅静态核对固定提交与上游测试，未在本地执行。",
    limit: "使用假模型、假 runner 或条件运行的适配器测试，未验证生产主机上的关停、副作用、远端账单或真实外部消息。"
  },
  invariants: [
    "停机与成功并发时保留实际成功结果；无结果的写调用不伪造业务失败或未执行。",
    "外层脚本是否中断不决定内层调用是否已生效。"
  ],
  engineeringChecklist: [
    "延迟释放会话，分别制造工具成功、失败和直接读中断，检查后继模型实际看到的回执。",
    "把一个付费工具置于脚本内，比较脚本中断回执、子调用计数及收费记录。",
    "将后台电脑丢失放在巡检观察与下一工具返回之间，分别核一次通知、保留工具原文，以及原轮失败的下一轮兜底。",
    "分别破坏 Pi 中断回答、会话 note 与 run end 的写入，核每个提交点之后可以补什么，以及无 Stop 丢失的对照。",
  ],
  evolutionLog: [
    {
      date: "2026.12.31",
      ref: "9c50ac7c",
      url: "https://github.com/Parcha-ai/agentrun/commit/9c50ac7ca856ef40c0b9617b95b62d0ea7d70d68",
      change: "后台命令随电脑失效时，可在原轮报告并清理未发的独立通知。"
    },
    {
      date: "2026.12.31",
      ref: "befdbc80",
      url: "https://github.com/Parcha-ai/agentrun/commit/befdbc809711e450161c235329502fa5032f747a",
      change: "Pi 停止文字先入会话，再按原回答 ID 写说明并由下一 claim 补齐。"
    },
    {
      date: "2026.12.31",
      ref: "6bab32a3",
      url: "https://github.com/Parcha-ai/agentrun/commit/6bab32a30bcaca8238e18fa4980a65987186ee34",
      change: "ACP 根据宿主是否关闭决定保留 open turn 或持久写 interrupted。"
    },
    {
      date: "2026.12.31",
      ref: "f8088c99",
      url: "https://github.com/Parcha-ai/agentrun/commit/f8088c9904ab0ddfd3f02830a7102d989b9dbc18",
      change: "批准后的中断优先以结果行的中断标记生成用户视图，不声明结果投递。"
    }
  ],
};

export default teardown;
