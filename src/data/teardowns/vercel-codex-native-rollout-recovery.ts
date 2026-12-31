import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'vercel-codex-native-rollout-recovery',
  repo: "vercel-labs/durable-harness",
  repoUrl: "https://github.com/vercel-labs/durable-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "24a8871c99dc98ab318c770cf0ef6ea83af1e7f1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "重启后补对话时，哪些工具回执和输入应该重新送？",
  subtitle: "Durable Harness 的 Codex rollout、Claude transcript 与 Pi 的输入领取边界。",
  domain: '会话与持久化',
  mechanisms: ['断点恢复', '事件重放', '幂等与去重'],
  scenarios: ['运行中断后继续', '工具回执丢失'],
  difficulty: "专家",
  readMinutes: 9,
  oneLiner: "命令已经向工作目录追加一行，进程却在提交结果前退出。重开需要重建模型对话，先给缺回执的调用补一条能确定的结果，再决定有哪些用户消息可能未达。运行适配器之间的历史格式不同，恢复条件也不同。",
  keyFindings: [
    "Codex 对悬空的调用按原 ID 注入结果、明确中断或未执行；只用持久客户端 ID 判仍欠哪些输入。",
    "Claude SDK 以用户 UUID 及 transcript 重建历史，有限时间可在原交付中重连。",
    "Codex 追问和 steer 不是同一入口，Pi 的 given 标记防驱动内重复领取。"
  ],
  sourceFiles: [
    {
      id: "codex-rebuild",
      path: "packages/harness-codex/src/harness.ts",
      symbol: "thread/inject_items",
      lines: [
        1089,
        1125
      ],
      role: "重开先补悬空 tool result、再判是否续跑和补用户输入"
    },
    {
      id: "codex-proof",
      path: "packages/harness-codex/src/harness.ts",
      symbol: "repairOutput",
      lines: [
        1255,
        1295
      ],
      role: "按客户端 ID 认领已送输入，按日志状态构造回执"
    },
    {
      id: "codex-test",
      path: "packages/harness-codex/test/restart.test.ts",
      symbol: "R1/R2",
      lines: [
        80,
        124
      ],
      role: "跨进程恢复测试历史内容、未重跑工具与同一原调用 ID"
    },
    {
      id: "effects",
      path: "packages/harness-codex/test/restart.test.ts",
      symbol: "R6",
      lines: [
        215,
        235
      ],
      role: "写动作已成功但结果未知时只保留一次写入"
    },
    {
      id: "claude-drive",
      path: "packages/harness-claude-code/src/harness.ts",
      symbol: "cliExited",
      lines: [
        709,
        769
      ],
      role: "派发前放置、发送稳定 UUID，以及进程退出有界重启"
    },
    {
      id: "claude-rebuild",
      path: "packages/harness-claude-code/src/harness.ts",
      symbol: "lostPrompts",
      lines: [
        839,
        863
      ],
      role: "从 transcript 推断缺的原输入，按继续成本键恢复"
    },
    {
      id: "claude-test",
      path: "packages/harness-claude-code/test/sandbox-restart.test.ts",
      symbol: "relay link lost",
      lines: [
        437,
        504
      ],
      role: "在模拟模型流断和 VM 两条链断开时继续原轮"
    },
    {
      id: "codex-steer",
      path: "packages/harness-codex/src/harness.ts",
      symbol: "expectedTurnId",
      lines: [
        1041,
        1068
      ],
      role: "运行中 steer 带原 ID，越过最后边界则转到 carry"
    },
    {
      id: "codex-steer-test",
      path: "packages/harness-codex/test/harness.test.ts",
      symbol: "steerId",
      lines: [
        243,
        296
      ],
      role: "Codex 三种消息路径比较，旧轮拒绝的 steer 用自身 ID 被接住"
    },
    {
      id: "pi-inbox",
      path: "packages/harness-pi/src/index.ts",
      symbol: "this.given",
      lines: [
        266,
        280
      ],
      role: "Pi 驱动内读同一 inbox 前先过滤已交付项",
      commitSha: "62a7ffc80a3ea20bb8bc8973ca4f5e0e840970dd"
    },
    {
      id: "pi-claim",
      path: "packages/harness-pi/src/index.ts",
      symbol: "this.handed.delete",
      lines: [
        397,
        411
      ],
      role: "模型取得消息后清 handed，given 仍保留",
      commitSha: "62a7ffc80a3ea20bb8bc8973ca4f5e0e840970dd"
    },
    {
      id: "pi-test",
      path: "packages/harness-pi/src/pi.test.ts",
      symbol: "joined.turnStart",
      lines: [
        290,
        319
      ],
      role: "在原工具调用期间安排两条消息并核同一 turn",
      commitSha: "62a7ffc80a3ea20bb8bc8973ca4f5e0e840970dd"
    }
  ],
  diagramTitle: '按各自原生历史恢复',
  diagramCaption: '两条流程分别对应 Codex 和 Claude，读取的历史与补送内容各按其原生协议识别。',
  diagramSvg: "<svg viewBox=\"0 0 820 182\" role=\"img\" aria-label=\"Codex 与 Claude 重启后分别怎样重建模型输入\"><g font-family=\"system-ui, sans-serif\" font-size=\"15\" fill=\"var(--text)\" text-anchor=\"middle\"><text x=\"46\" y=\"45\" font-weight=\"700\">Codex</text><rect x=\"94\" y=\"14\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"171\" y=\"44\">镜像 rollout</text><path d=\"M 252 38 h 15 m -5 -4 l 5 4 -5 4\" fill=\"none\" stroke=\"var(--text-secondary)\"/><rect x=\"270\" y=\"14\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"347\" y=\"44\">重建线程</text><path d=\"M 428 38 h 15 m -5 -4 l 5 4 -5 4\" fill=\"none\" stroke=\"var(--text-secondary)\"/><rect x=\"446\" y=\"14\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"523\" y=\"44\">补原调用结果</text><path d=\"M 604 38 h 15 m -5 -4 l 5 4 -5 4\" fill=\"none\" stroke=\"var(--text-secondary)\"/><rect x=\"622\" y=\"14\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"699\" y=\"44\">缺失输入随恢复说明送达</text><text x=\"46\" y=\"127\" font-weight=\"700\">Claude</text><rect x=\"94\" y=\"96\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"171\" y=\"126\">World 放置输入</text><path d=\"M 252 120 h 15 m -5 -4 l 5 4 -5 4\" fill=\"none\" stroke=\"var(--text-secondary)\"/><rect x=\"270\" y=\"96\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"347\" y=\"126\">按 UUID 查会话日志</text><path d=\"M 428 120 h 15 m -5 -4 l 5 4 -5 4\" fill=\"none\" stroke=\"var(--text-secondary)\"/><rect x=\"446\" y=\"96\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"523\" y=\"126\">准备恢复说明</text><path d=\"M 604 120 h 15 m -5 -4 l 5 4 -5 4\" fill=\"none\" stroke=\"var(--text-secondary)\"/><rect x=\"622\" y=\"96\" width=\"154\" height=\"48\" rx=\"7\" fill=\"var(--bg-elevated)\" stroke=\"var(--text-secondary)\"/><text x=\"699\" y=\"126\">重新连接原生会话</text></g></svg>",
  sections: [
    {
      heading: "先补工具回执，再看用户输入要不要补送",
      body: [
        "Codex 从镜像的 rollout 重建线程，获取已命名用户消息和悬空调用。先按调用 ID 注入 `function_call_output`。若日志已有业务结果就复用；没有 intent 时普通工具可以明确说未执行；仍处于运行或中断的写操作只能说可能生效。恢复备注只补日志中已放置、但 rollout 还没有登记客户端 ID 的输入。",
        "回归分别观察运行中的命令、已经产生效果的命令和两轮之间的断开。运行中断开时，测试保留一次 started，且没有生成 out.txt。另一条断点试验包括写了一行 `once` 已有副作用但没有结果，及两轮之间新进程继续问口令。这一支重开后文件仍是一行，工具显示中断。运行中断开的夹具另外断言原调用只补一次输出。轮间断点直接重新挂载同一历史，口令仍能读回。"
      ],
      evidence: [
        "codex-rebuild",
        "codex-proof",
        "codex-test",
        "effects"
      ]
    },
    {
      heading: "Claude 的会话日志使用 UUID 和恢复备注",
      body: [
        "Claude 出站输入先在 World 放置，然后以首个 submission 派生 UUID 送往 SDK。恢复前查送入历史的 UUID 能否找到上次输入，若有缺项则把原提示放入恢复备注而不是重复另开任务。进程或 VM relay 链中断时，根据剩余时间和重试上限可在当前交付里重接。夹具检查模拟模型仍读到原输入，协议格式完整，连接断开的例子没有制造新的失败交付。"
      ],
      evidence: [
        "claude-drive",
        "claude-rebuild",
        "claude-test"
      ]
    },
    {
      heading: "运行中的插话也有一个领取与持久化间隔",
      body: [
        "Codex 运行中 steer 带 `expectedTurnId` 发给旧轮，若旧轮刚结束导致拒绝，则用同一个 submission ID 另发 Codex turn，仍在同一个宿主回合结算。普通 prompt 和 follow-up 直接等这个宿主回合结束。成功 steer 的试验只有一个宿主回合。普通 prompt 与追问都排在各自新回合，合计三轮。旧轮拒绝的回退试验仍只结算一个宿主回合、一个持久客户端 ID 和一次外部工具效果。",
        "另一个固定版本中的 Pi 把中途普通输入及追问允许放到同宿主回合。它按 `handed` 跟踪等待模型领取的输入，并保持整个 drive 的 `given` 集合。即使模型已领取而日志还没提交，引擎轮询也不会把同 ID 再交进去。该缓存的作用域是当前 drive，和 Codex 按持久 rollout 恢复的边界不同。"
      ],
      evidence: [
        "codex-steer",
        "codex-steer-test",
        "pi-inbox",
        "pi-claim",
        "pi-test"
      ]
    }
  ],
  verification: {
    input: "分别截断命令执行中、命令写入后、两轮间、Claude 请求中；交错 Codex steer 与追问，并核 Pi 同一回合中的两个提交。",
    assertion: "已发生动作不再跑，悬空工具补回原 ID，模型恢复读到相应原提示；主动消息投递按各适配器轮次语义。",
    limit: "固定假模型、Fake Codex 和本地 sandbox/SDK 夹具；未运行上游测试，也未验证真实供应商及任意连接中的恰好一次。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "分别检查会话终态、客户端消息身份和实际工具效果。",
    "同一个 drive 里的去重集合不能用来证明另一进程已经消费请求。"
  ],
  engineeringChecklist: [
    "让工具只写一行后断开，查回执 ID、输出次数和恢复状态。",
    "分别在回合之间和回合里杀 adapter，比较哪种需要恢复备注与补工具回执。",
    "给同一句话不同提交 ID，把 steer 和 follow-up 放在轮结束前后，核 host turn 与 provider turn 各有几次。"
  ]
};

export default teardown;
