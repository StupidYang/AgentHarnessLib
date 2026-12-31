import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-failed-turn-steer-redelivery',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "bdace1ceb4daf13029da7a1e5e5ae22fd2f08bbd",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "AgentRun 如何交还失败轮次中未送达的用户消息",
  subtitle: "用 adapter 的记录区分已送达、可以开下一轮和最终拒绝",
  domain: '会话与持久化',
  mechanisms: ['断点恢复', '身份绑定', '重试与退避'],
  scenarios: ['消息投递失败', '用户中途打断'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "用户在运行中补了一句指令，随后旧轮次被内容过滤终止。重发可能让同一条指令生效两次，放弃可能丢掉用户的话。AgentRun 查适配器对这条插话 `steer` 的记录再决定。",
  keyFindings: [
    '本轮失败时先查适配器是否确实丢失了输入。命令仍未被领取、没有 Stop 且确认丢失，才可以安排下一轮。',
    '同一句话出现在两份模型请求里，也可能只是第二份请求带上了历史。应单独核对交付标识和实际新建的回合。',
    '问题的答案用尽交付次数时，原问题可以继续等待。普通追问则保留原文和未交付标记。',
  ],
  sourceFiles: [
    {
      id: "steer",
      path: "packages/serve/src/runner/loop/turn-messages.ts",
      symbol: "cliSteerAnswered",
      lines: [
        239,
        259
      ],
      role: "仅在有命令 ID、运行未停止、输入未领取且适配器确认丢失时，才沿用原 ID 把 steer 送入下一轮。"
    },
    {
      id: "send",
      path: "packages/serve/src/runner/loop/turn-messages.ts",
      symbol: "sendAfterTurn",
      lines: [
        448,
        466
      ],
      role: "有 CLI 命令记录时先写入并刷盘发送意图，再用原发送 ID 或请求 ID 开启下一轮。"
    },
    {
      id: "reading",
      path: "packages/serve/test/taken-over-cli-run.test.mjs",
      symbol: "the model read before its turn failed",
      lines: [
        464,
        489
      ],
      role: "输入尚未被读取时，失败或接管后只在下一轮读到一次，而首次携带输入的请求失败时两个 CLI 会因落盘时点不同得到不同结果。"
    },
    {
      id: "pending",
      path: "packages/serve/src/runner/adapter-loop.ts",
      symbol: "askReopen",
      lines: [
        3820,
        3835
      ],
      role: "CLI 因等待回答而暂停且无在途轮次时，用重新开启的轮次接收答案。",
      commitSha: "2b3ecdab8b279cb8ba1f3e687ee782f263f8f74a"
    },
    {
      id: "retry",
      path: "packages/serve/test/waiting-message-pauses.test.mjs",
      symbol: "a message no claim can hand over",
      lines: [
        62,
        82
      ],
      role: "连续六次领取仍无法交付时，原命令记为 NEVER_DELIVERED，保留消息内容且不增加模型答复。",
      commitSha: "2b3ecdab8b279cb8ba1f3e687ee782f263f8f74a"
    },
    {
      id: "answer",
      path: "packages/serve/test/waiting-message-pauses.test.mjs",
      symbol: "the question still waits",
      lines: [
        204,
        229
      ],
      role: "上一条回答交付耗尽后仍保留原问题，之后的 Virginia 可以完成该轮而失败的 Oregon 不会进入模型答复。",
      commitSha: "2b3ecdab8b279cb8ba1f3e687ee782f263f8f74a"
    }
  ],
  sections: [
    {
      heading: "同一条消息可从 steer 改为下一轮开场",
      body: [
        "先用原 ID 向适配器查询这条插话的去向。只有命令记录存在、尚未记为取走、用户没有要求停止，并且 `lost(steerId)` 明确报丢失，才从本地 steer 队列取下，经 `sendAfterTurn` 开新一轮。保留 `commandId`、`requestId` 和发送 ID，CLI 在发送前先 flush 发送意图。"
      ],
      evidence: [
        "steer",
        "send"
      ]
    },
    {
      heading: "只移动失败注入点，结果就会变",
      body: [
        "把每次模型请求里这条插话的出现次数排成一列。内容过滤发生在旧轮读取前，测试得到 `[0, 1]`，接手 runner 也只让新轮读取一次。模型先读取后另一请求才失败，读取序列是 `[0, 1, 1]`，最后一个 `1` 来自后续请求携带的既有历史，run 最终失败而没有新轮。",
        "若恰在首次携带该 steer 的请求失败，Claude Code 与 Codex 不同。该测试中 Codex 发请求前已写入 thread，Claude Code 到答复后才写，只有后者走下一轮。"
      ],
      evidence: [
        "steer",
        "reading"
      ]
    },
    {
      heading: "如果多次 claim 都送不到，仍保留旧状态",
      body: [
        "独立版本测试连续六次交付失败，退避逐步增长。普通追问最终在原命令记录写下 `NEVER_DELIVERED`，保留用户文本和此前的结束状态。回答问题的同类失败保留 pending 问题，之后递交另一条答案仍能结束这一轮。",
        "parked 的 CLI 提问已经切断原轮时，答案作为接手 claim 的新轮输入。校验标准是原问题是否仍 pending 和获答的具体内容。"
      ],
      evidence: [
        "pending",
        "retry",
        "answer"
      ]
    }
  ],
  verification: {
    input: "在假 Claude 和 Codex 的不同模型请求处注入内容过滤及 runner 丢失，再用模拟时钟越过等待退避。",
    assertion: "检查各请求带的 steer、命令记录是否标为已取走、结束状态以及问题 pending。失败文本留存，下一条 Virginia 答案只进入自己的轮次。",
    limit: "静态核对源码与固定 fixture，未执行 CLI 或在真实 provider 使用内容过滤。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "输入是否纳入会话以适配器记录判断。",
    "更改投递路径时沿用入口身份。"
  ],
  engineeringChecklist: [
    "分别让失败发生在 adapter 写记录之前和之后，比较命令行与下一轮。",
    "故意在 sending 已 flush、尚未完成取走时中断 runner，再查同一输入 ID。",
    "耗尽一次问题回复的退避次数，检查相同问题仍可接受一个新答案。"
  ]
};

export default teardown;
