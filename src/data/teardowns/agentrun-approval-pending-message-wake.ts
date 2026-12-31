import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-approval-pending-message-wake',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "8ba8fbb9a9af73ebde1f68e90b17d42422bccabc",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "审批还悬着时，如何接收用户消息又不重复唤醒？",
  subtitle: "AgentRun 区分消息排队、审批推进与断线恢复后迟到的回答",
  domain: '权限与审批',
  mechanisms: ['人工审批', '队列调度', '幂等与去重'],
  scenarios: ['审批后继续执行', '消息投递失败'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "工具等批准时，用户又发一条普通消息。同一条消息如果每次都把暂停的 run 唤起来，系统会不断打开又重新停车。若顺序交付先等待消息投递完成，排在后面的批准还可能永远到不了。",
  keyFindings: [
    "等待审批时入队与实际投给模型独立；暂停声明 `messagesWait` 让当前等待消息不持续触发同一轮。",
    "CLI 的 `askOpen` 分支放开消息放置的等待，避免它与队列后面的审批互等。",
    "问人答复在接管时迟到的场景，切轮前等待 placement 及首批命令到达，以可观察的模型消息次数核验。"
  ],
  sourceFiles: [
    {
      id: "park",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "messagesWait",
      lines: [
        4690,
        4698
      ],
      role: "审批等待时返回 messagesWait，消息仍保留待取"
    },
    {
      id: "steer",
      path: "packages/serve/src/runner/loop/turn-messages.ts",
      symbol: "askOpen",
      lines: [
        113,
        137
      ],
      role: "CLI 等审批时不让 placement promise 堵住命令队列"
    },
    {
      id: "approvals",
      path: "packages/serve/test/message-at-approval.test.mjs",
      symbol: "restPlay",
      lines: [
        147,
        203
      ],
      role: "审批同意、拒绝、停止及取消分流，分别核工具、消息和记账"
    },
    {
      id: "attached",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "session!.stopped",
      lines: [
        4053,
        4072
      ],
      role: "附着终端停止后有界等待 Pi 空闲，否则落回审批 park",
      commitSha: "641714e65bc7fc62dad37404078d07ab45f08261"
    },
    {
      id: "attached-test",
      path: "packages/serve/test/question-beside-a-tool.test.mjs",
      symbol: "session.interrupt",
      lines: [
        730,
        747
      ],
      role: "附着终端停止及已排队用户输入",
      commitSha: "641714e65bc7fc62dad37404078d07ab45f08261"
    },
    {
      id: "placement",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "settlePlacing",
      lines: [
        1415,
        1445
      ],
      role: "有限等待 placement 及接管时第一批命令",
      commitSha: "b7f8f498899a9f98c984701c0a30c627cd22a888"
    },
    {
      id: "person-wait",
      path: "packages/serve/src/runner/loop/person-wait.ts",
      symbol: "cutAtQuestion",
      lines: [
        201,
        241
      ],
      role: "问题旁仍有工具时，在切断前等待 rows/steers 后再决定",
      commitSha: "b7f8f498899a9f98c984701c0a30c627cd22a888"
    },
    {
      id: "late-test",
      path: "packages/serve/test/question-beside-a-tool.test.mjs",
      symbol: "sent.length",
      lines: [
        437,
        464
      ],
      role: "旧 runner 丢失且人类回答晚到，每个 ID 只进入一次",
      commitSha: "b7f8f498899a9f98c984701c0a30c627cd22a888"
    }
  ],
  sections: [
    {
      heading: "允许审批穿过正在放置的消息",
      body: [
        "CLI 的消息使用 `steerId` 放置到当前会话，先订阅模型接收事件再尝试送入。如果当前工具还等审批，会话本身可能等这个批准才能继续。如果递送循环在普通消息时等待整个异步放置，队列里排在之后的批准也不能递送。因此 `askOpen` 时先保留放置的 promise，继续交下一条命令，仍以模型接收和写入记录确认消息实际入场。",
        "停车分支用 `messagesWait` 让已保留的普通消息等待能改变运行状态的动作。审批前夹具只有一次模型请求，工具仍未执行。批准后工具执行一次。拒绝或 Stop 的对照中工具执行零次，普通消息随后进入模型。Cancel 后运行停止，模型请求数仍为一，普通消息只留 `named` 记录。"
      ],
      evidence: [
        "park",
        "steer",
        "approvals"
      ]
    },
    {
      heading: "终端停止后，等待这个审批的那一轮要收尾",
      body: [
        "后续固定版本增加 Pi 已附着终端的场景。终端中断且没有 runner 自身停止或失租时，先有限等待底层 harness 结束该轮，再写停止并撤销审批。若等待超过上限，回到原有停放路径。夹具覆盖下一条消息已在 Pi 队列等情况，检查已开始的读调用只发生一次、等批准的写调用仍未执行，下一轮文字只收到一次。"
      ],
      evidence: [
        "attached",
        "attached-test"
      ]
    },
    {
      heading: "真正的回答迟到时，切轮前先等待放置结果",
      body: [
        "另一固定提交处理的 `ask_person` 是模型向用户提问，不是工具审批。还有并列工具运行时，旧 runner 丢失，新 runner 会尝试恢复开着的 turn。`settlePlacing` 在有限时间内等待当前放置和接管时第一批行，直到投递、停止、失租或超时。切轮前再看模型是否已接收已有 steer，若还有未读消息则恢复当前 turn。",
        "回归故意让旧 runner 先发问题并运行一项工具，再把用户回答的交付时刻推迟到接管后。另一个变体使用两个命令 ID 发送同文，检查新模型请求总共见到两份文本，原并列工具累计只调用一次。"
      ],
      evidence: [
        "placement",
        "person-wait",
        "late-test"
      ]
    }
  ],
  verification: {
    input: "在未决审批前后插入普通消息。并列问人与写工具时切换旧 runner，故意晚交同文、不同命令 ID 的回答。",
    assertion: "审批决定前没有新模型请求或被审批的工具执行，批准时只运行一次，拒绝或停止后按各自语义接收；迟到两条回答各进入一次。",
    limit: "多证据固定提交分别核对，使用假工具和模型。未本地运行实际 CLI/供应商或测试进程间网络故障。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "已排队、模型收到、命令结清与工具获批是不同的状态事实。",
    "等待消息放置有上限并受 Stop 或失租终止；消息的重复性按 ID 而非文字判断。"
  ],
  engineeringChecklist: [
    "将普通消息先于批准排队，核当前等待期间 claim 次数、模型请求数和工具次数。",
    "使用两个 ID 发送相同回答，冻结接管一侧的首批命令递送后再释放，区分丢消息和重复投递。",
    "用 attached terminal 中断已停放审批，对照等待结束和超时退化后下一轮可见状态。"
  ]
};

export default teardown;
