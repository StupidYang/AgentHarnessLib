import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-stop-past-blocked-message',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "e4e8b908d187c9f91106cbedf87659a75f5f5668",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "前一条消息卡着时，Stop 怎样越队列又停对回合？",
  subtitle: "Runner 为卡住的命令开旁路，HTTP 入口按最新消息确认停止对象",
  domain: '任务调度',
  mechanisms: ['队列调度', '超时控制', '版本校验'],
  scenarios: ['任务排队与阻塞', '用户中途打断'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "第一条 steer 已交给运行循环但一直不答。第二条 steer 和 Stop 随后到达。AgentRun 给正常消息一段完成窗口，超时才允许 Stop 旁路进入，同时在更早的 API 层核对命令要结束的是哪一轮。",
  keyFindings: [
    "同一 runner 的普通命令优先按顺序送达。早先命令迟迟未答时，从旁路送出 Stop 或 Cancel，并把该行标为已越过。",
    "醒来的新回合只有在来源是该 run 的 wake、消息仍最新时才受原停止请求影响。",
    "指定 `last_message_id` 的请求仍按它做前置检查，不能因旁路推测更新停止对象。"
  ],
  sourceFiles: [
    {
      id: "beside",
      path: "packages/serve/src/runner/runner.ts",
      symbol: "stopBeside",
      lines: [
        1376,
        1395
      ],
      role: "等待中的递送达到阈值才旁查停止并标记行"
    },
    {
      id: "fifo",
      path: "packages/serve/src/runner/runner.ts",
      symbol: "held.passed",
      lines: [
        1401,
        1468
      ],
      role: "普通轮询保留游标次序并跳过已经旁路的行"
    },
    {
      id: "poll",
      path: "packages/serve/src/runner/runner.ts",
      symbol: "deliverAll",
      lines: [
        1485,
        1505
      ],
      role: "轮询正在递送的 run 时切到旁路"
    },
    {
      id: "fifo-test",
      path: "packages/serve/test/runner-stop-past-message.test.mjs",
      symbol: "run.seen",
      lines: [
        41,
        63
      ],
      role: "首请求迟迟不答和两条可及时答的顺序对照"
    },
    {
      id: "wake",
      path: "packages/serve/src/routes/run-commands.ts",
      symbol: "endWoken",
      lines: [
        80,
        123
      ],
      role: "停后结束定时 wake，按来源与最新消息重试停止",
      commitSha: "a06d62ebcc28b0f38f8e10f21cc807e87d21d203"
    },
    {
      id: "cancel",
      path: "packages/serve/src/routes/run-commands.ts",
      symbol: "async function cancelRun",
      lines: [
        169,
        181
      ],
      role: "取消也使用同一醒来竞态处理",
      commitSha: "a06d62ebcc28b0f38f8e10f21cc807e87d21d203"
    },
    {
      id: "wake-test",
      path: "packages/serve/test/run-stop-wake-race.test.mjs",
      symbol: "m-wake",
      lines: [
        56,
        92
      ],
      role: "对照自唤醒、人类消息和 412 冲突",
      commitSha: "a06d62ebcc28b0f38f8e10f21cc807e87d21d203"
    }
  ],
  sections: [
    {
      heading: "先给普通命令完成的机会",
      body: [
        "第一次递送把 `first` 交给循环，并记录正在等它的行号和过去多久。轮询仍能看到后来进来的行。它发现递送已经等足阈值，才找未取的终止命令并通过 `stopLoop` 交付，同时将 ID 放进 `passed`。原来尚未回答的命令以后结束，正常路径也会跳过已交付的终止行。",
        "夹具让 `first` 长时间等待，再写 `second` 与两次 Stop 或 Cancel，看到的只有 `first` 和第一次终止命令。如果每条消息 700 ms 后就响应，观察到 `first`、`second`、Stop 原序。保留电脑的停止还有专用允许列表，使归还电脑等所有者命令仍可通过。"
      ],
      evidence: [
        "beside",
        "fifo",
        "poll",
        "fifo-test"
      ]
    },
    {
      heading: "先确定是不是同一个回合",
      body: [
        "另一固定提交测试 API 两次读之间的竞态：读到 run 已休眠，停止已配置的唤醒时一条自设 wake 恰好开了新轮。若新轮最新消息是该 wake，可以把 Stop 补交给它。若用户随后说了话、最新命令来自其他触发器，或者在写入时用户刚刚抢先，自动补交不应停止这个新轮。",
        "API 将识别出的 wake 消息 ID 带进最终写入作为前置条件。调用者已经给了 `last_message_id` 时保留原值，出现更晚消息就按 412 拒绝，而该次停止已取消的 wake 保持取消。命令记住幂等键，重复请求可以复用已有命令结果。这里检查的是可接受的停止目标，上一节检查的是向当前循环递送的速度与顺序。"
      ],
      evidence: [
        "wake",
        "cancel",
        "wake-test"
      ]
    }
  ],
  verification: {
    input: "假 runner 中先挂住或延迟首条 steer，再追加后续 steer 和两条停止命令；假 API store 在结束 wake 时写入自唤醒或用户消息。",
    assertion: "长阻塞只收到首条消息和首条终止命令，短阻塞保持顺序；自唤醒能停，用户新轮保留，指定旧 `last_message_id` 报 412。",
    limit: "两段按各自提交独立静态核验。未结合真实网络、进程故障、账单或外部工具撤销执行。",
    command: "上游 serve 包已构建后，在各证据提交分别运行 `node --test packages/serve/test/runner-stop-past-message.test.mjs` 与 `node --test packages/serve/test/run-stop-wake-race.test.mjs`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "普通顺序只在前项长期阻塞或出错时由允许的停止与电脑控制工作穿越。",
    "自唤醒竞态的第二次停止尝试同时检查来源和最后消息，不能覆盖后来人类打开的回合。"
  ],
  engineeringChecklist: [
    "让被挂住消息分别在阈值前与 Stop 送达后结束，核普通顺序与终止 ID 去重。",
    "在取到自唤醒证据后、真正写停止命令前插入人类消息，检查没有停止新轮。",
    "重复带相同幂等键的请求，并以新 `last_message_id` 对照旧前置条件。"
  ]
};

export default teardown;
