import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openclaw-cron-subagent-progress-lease',
  repo: "openclaw/openclaw",
  repoUrl: "https://github.com/openclaw/openclaw",
  language: "TypeScript",
  subsystem: "subagent",
  commitSha: "2f6f7667076f6116d68831d74e331e557849f535",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "定时任务十分钟没输出，怎样知道它仍在等子 Agent？",
  subtitle: "给已知等待阶段设置期限，并为返回后的模型合成重新开观察窗口",
  domain: '任务调度',
  mechanisms: ['超时控制', '锁与租约', '任务交接'],
  scenarios: ['判断任务是否完成', '子任务协作异常'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "定时任务已经把工作交给子 Agent。父级没有新输出，但运行器知道它正在等谁，还知道最多应等多久。OpenClaw 把这段时间登记为由运行器负责的等待，让卡死检查有可用的依据。",
  keyFindings: [
    "只在已观察到活跃或未结清的后代时登记等待。",
    "父级等待和最后一次合成都受同一个截止时间约束。",
    "测试分别让子任务在十分钟后返回，以及让等待超过任务期限。"
  ],
  sourceFiles: [
    {
      id: "wait",
      path: "src/cron/isolated-agent/subagent-followup.ts",
      symbol: "waitForDescendantSubagentSummary",
      lines: [
        89,
        180
      ],
      role: "建立带期限的等待登记，等待后代运行和完成状态结清"
    },
    {
      id: "close",
      path: "src/cron/isolated-agent/subagent-followup.ts",
      symbol: "watchdogWait",
      lines: [
        183,
        213
      ],
      role: "在剩余预算内等待父级合成，并在退出时释放等待"
    },
    {
      id: "quiet",
      path: "src/cron/isolated-agent/run.delivery-cancellation.test.ts",
      symbol: "startChildWait",
      lines: [
        100,
        179
      ],
      role: "推进假时钟检查安静任务成功与超时停滞"
    }
  ],
  sections: [
    {
      heading: "父级没有输出时，先问运行器在等什么",
      body: [
        "父级交出任务以后，下一次可见输出要等子任务。运行器先看活跃子任务和尚未完成交付的后代记录。两项都空，且之前未观测到等待时，直接返回已有回复。确认有等待后，运行器向 watchdog 登记 `runtime_owned`。登记只在截止时间以内、取消信号尚未触发时有效。"
      ],
      evidence: [
        "wait"
      ]
    },
    {
      heading: "再把等待的边界写出来",
      body: [
        "每次向 Gateway 询问子任务状态时，调用超时取自身上限和当前剩余时间中的较小者。活跃执行排空以后，还要确认子任务的完成状态都已结清。需要父级合成时，运行器只接受与等待前不同的最新回复，并把额外观察限制在原截止时间内。`finally` 关闭登记，释放后开启新的语义进度窗口。"
      ],
      evidence: [
        "wait",
        "close"
      ]
    },
    {
      heading: "用同一设置跑出两种结局",
      body: [
        "两组夹具把任务超时配置为二十分钟，都故意阻塞 `agent.wait`。第一组推进十分钟，记录还未结算；将子任务置为成功并提供 `Child report` 后，任务返回这段摘要，操作变为 `completed`。第二组在二十分钟的采样点仍未结算，再推进七分钟才观察到 `run_stalled`。二十七分钟是该用例的观测点，无法据此推出 watchdog 精确在第几秒判定。"
      ],
      evidence: [
        "quiet"
      ]
    }
  ],
  verification: {
    input: "带活跃后代的安静 cron，模拟 Gateway 等待和假时钟推进。",
    assertion: "十分钟后操作仍在线，子任务返回后摘要为 Child report。二十七分钟仍悬挂则出现 run_stalled。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "夹具关闭外部交付，未验证通知实际发出或多节点任务切换。"
  },
  invariants: [
    "运行器拥有的等待只在任务截止时间和取消条件以内有效。",
    "已观察到后代并不等于后代已有可交付结果。"
  ],
  engineeringChecklist: [
    "在父级静默处记录正在等待的子运行身份与截止时间。",
    "让子任务在 stall 阈值之后、任务期限之前完成一次，核对父级仍能结算。",
    "保留超期无后代结果的用例，确保合法等待不会无限豁免。"
  ]
};

export default article;
