import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'vercel-world-drive-fence',
  repo: "vercel-labs/durable-harness",
  repoUrl: "https://github.com/vercel-labs/durable-harness",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "24a8871c99dc98ab318c770cf0ef6ea83af1e7f1",
  analyzedDate: "2026.12",
  sortOrder: 20261231,
  title: "两个 Durable Harness 驱动都看到了旧进度，哪个还能写？",
  subtitle: "按决策所见的 World 计数授予写入权，再由 epoch 过滤迟到日志。",
  domain: '会话与持久化',
  mechanisms: ['版本校验', '事件重放', '并发控制'],
  scenarios: ['并发写入冲突', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 7,
  oneLiner: "两个执行者从同一个事件位置接管会话。它们都能开工，但只有第一个被 World 接受的内部写入才拿到本次驱动令牌。后续即使有人写进日志，读者还要判断事件属于哪一代。",
  keyFindings: [
    "第一个 in-band 写入成功后才得到驱动令牌，明确拒绝会使过期驱动后续写入失效。",
    "未知回执会清掉当前计数，令牌仍可见但标为 unfenced；读侧仍按 epoch 判有效。",
    "重启的队列路由解决谁消费唤醒，不替代日志写保护。"
  ],
  sourceFiles: [
    {
      id: "arm",
      path: "packages/harness-world/src/session-log.ts",
      symbol: "arm(drv",
      lines: [
        162,
        178
      ],
      role: "固定决策采用的原始计数"
    },
    {
      id: "accepted",
      path: "packages/harness-world/src/session-log.ts",
      symbol: "expectedSeqInBand",
      lines: [
        424,
        472
      ],
      role: "内部写入携带期望计数，获胜接受才记录令牌"
    },
    {
      id: "bad-write",
      path: "packages/harness-world/src/session-log.ts",
      symbol: "LogSuperseded",
      lines: [
        586,
        619
      ],
      role: "区分已知不同计数拒绝和回执未知"
    },
    {
      id: "race",
      path: "packages/harness-world/src/drive-fence.test.ts",
      symbol: "LogSuperseded",
      lines: [
        113,
        195
      ],
      role: "同计数、接手和断线未知三条实证"
    },
    {
      id: "epoch",
      path: "packages/harness-world/src/fold.ts",
      symbol: "state.fenced.add",
      lines: [
        273,
        330
      ],
      role: "按 epoch 和链拒绝迟到记录，接管事实推进代次"
    },
    {
      id: "projection",
      path: "packages/harness-world/src/fold.test.ts",
      symbol: "state.fenced",
      lines: [
        47,
        86
      ],
      role: "旧代次事件留在日志但无效；首个终态生效"
    },
    {
      id: "retry-fold",
      path: "packages/harness-world/src/fold.test.ts",
      symbol: "accepts a retry as a new step only when it names the released record",
      lines: [89, 104],
      role: "旧步骤已释放时，对照无效替代、合法替代与原结果迟到"
    },
    {
      id: "routes",
      path: "packages/durable-harness/src/world.ts",
      symbol: "shareWithWorkflowSdk",
      lines: [
        59,
        118
      ],
      role: "本地隔离恢复入口并向 SDK 的 World 注册 Harness 前缀"
    },
    {
      id: "queue-test",
      path: "packages/durable-harness/test/queue.test.ts",
      symbol: "viaWorkflow",
      lines: [
        159,
        205
      ],
      role: "重新排队已中断会话，并确认没有进入 Workflow 路由"
    }
  ],
  sections: [
    {
      heading: "先比较写入时用的那份视图",
      body: [
        "A、B 都在计数 k 时读到同一个会话。arm 只记录决策视图；A 准入成功后拿到 `{count:k,fenced:true}`，B 按同一预期写就收到 `LogSuperseded`。A 再写不换令牌。B 刷新并建立新驱动后，能用更高计数成功，A 仍留旧令牌用于识别，但会失去写入资格。",
        "断线报错的含义不同。驱动不知道某次内部写入是否生效，清掉当前可用于 fencing 的计数，保留旧 token 但标 `fenced:false`。模拟 socket hang up 后测试观察下一写仍会发出，走非 in-band 路径。用户输入的 hook 本来也走独立入口，不拿驱动计数挡住新消息。"
      ],
      evidence: [
        "arm",
        "accepted",
        "bad-write",
        "race"
      ]
    },
    {
      heading: "读侧再看一遍，旧进程迟到也不能动新轮",
      body: [
        "读侧测试将接管和陈旧写入直接放进原始日志。handoff 的 intent 生效后 epoch 加一，旧 epoch 的另一项模型调用即使带有完成事件，也被折叠为无效。新代次同 key 的调用才是当前结果。对同一个运行 step 重复写两份终态时，只有先到的一条走出 `running`，迟到完成不能盖掉中断。",
        "在同一代次放入合法替代作为对照。m1 先以 step_retrying 让出 model:0，引用不存在步骤的 m2 被忽略；m3 的 retryOf 指回 m1 后才接续该位置。原事件里两次完成都在，读出的结果只剩 m3 的 fresh。"
      ],
      evidence: [
        "epoch",
        "projection",
        "retry-fold"
      ]
    },
    {
      heading: "队列前缀选处理方，事件计数选写入者",
      body: [
        "共享本地数据目录时，两套 World 可能都看到需要恢复的会话。Harness 自建本地 World 禁用通用 recovery，先注册本身前缀，再按 Harness 会话重排。若 Workflow SDK 自己的 World 也发了 Harness 唤醒，会通过该前缀委托给相同 Harness 消费逻辑。夹具要求 Workflow 的错误路由没有收到这个会话，恢复结果为 `coexist:hi`。同一会话的多路唤醒仍需要前两层处理写入和投影归属。"
      ],
      evidence: [
        "routes",
        "queue-test"
      ]
    }
  ],
  verification: {
    input: "两独立 SessionLog 共享同一 World，交错接受、接管和 socket 报错；直接构造旧 epoch 日志；用共用目录的两套 World 模拟重启。",
    assertion: "同计数赢家取得 token；未知写入后失去 fencing；旧 epoch 在投影无效，正确引用已释放步骤的同代重试生效；会话只交到正确前缀消费路由。",
    limit: "仅核上游本地 World 与事件注入夹具，未运行真实远端网络/平台队列与存储。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "旧 epoch 的迟到事件即使存在原始日志，也不能成为当前运行状态。",
    "已接受的原始令牌与当前仍有 fencing 能力是两个字段。"
  ],
  engineeringChecklist: [
    "同一计数给两驱动做写入，分别看操作结果、令牌和折叠状态。",
    "断开写入回执后分别验证明确拒绝和结果未知，不能从旧 token 推断仍可写。",
    "在共用 World 重新启动两套 SDK，包含不同前缀的任务并记录最终处理路径。"
  ]
};

export default teardown;
