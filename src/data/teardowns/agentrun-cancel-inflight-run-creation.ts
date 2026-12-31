import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-cancel-inflight-run-creation',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "JavaScript",
  subsystem: "runtime-protocol",
  commitSha: "5e934ba797571be4f74da1d99f9608402895f4b2",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "创建 run 尚未回包时按 Ctrl-C，谁来取消稍后出现的运行？",
  subtitle: "AgentRun CLI 先接管启动期信号，收到自己的新 run ID 才请求撤销",
  domain: '任务调度',
  mechanisms: ['取消传播', '身份绑定', '补偿清理'],
  scenarios: ['用户中途打断', '环境启动或退出'],
  difficulty: "专家",
  readMinutes: 5,
  oneLiner: "终端开始创建一个 run，服务端已经受理，回复却在路上。若 Ctrl-C 立刻关掉 CLI，本地退出了，远端运行可能继续。AgentRun 将取消责任放进创建阶段，在有限时间内等到可用的结果。",
  keyFindings: [
    "启动信号在创建 POST 之前监听，收到信号后最多等配置的 `cancelMs` 答复。",
    "返回可校验的新 run ID 才提交一次取消。原有 run 无此撤销责任；断开、超时或 5xx 保留创建未知。",
    "回归模拟延迟 201 回复，检查一个取消请求、原信号退出码、零探测与未启动 Codex。"
  ],
  sourceFiles: [
    {
      id: "signals",
      path: "packages/agentrun/lib/pane.mjs",
      symbol: "startingSignals",
      lines: [
        731,
        755
      ],
      role: "启动期接受终止信号，先清理再按信号退出并拦 TUI"
    },
    {
      id: "creation",
      path: "packages/agentrun/lib/pane.mjs",
      symbol: "startPane",
      lines: [
        768,
        820
      ],
      role: "记录未完成 POST，停止中有限等待，确认所有权后撤销"
    },
    {
      id: "existing",
      path: "packages/agentrun/lib/pane.mjs",
      symbol: "existing = made.answer",
      lines: [
        830,
        842
      ],
      role: "服务端返回复用运行时释放启动撤销责任"
    },
    {
      id: "test-existing",
      path: "packages/agentrun/test/codex.test.mjs",
      symbol: "--run",
      lines: [
        2352,
        2377
      ],
      role: "新建和显式加入已有 run 的取消区别"
    },
    {
      id: "test-late",
      path: "packages/agentrun/test/codex.test.mjs",
      symbol: "seen.cancels",
      lines: [
        2379,
        2403
      ],
      role: "延迟回应时断言一次取消和未启动终端"
    }
  ],
  sections: [
    {
      heading: "Ctrl-C 到达时，POST 可能早于它送出",
      body: [
        "`startPane` 先准备信号处理器，发 POST 时保存在途 promise。信号处理启动后，创建流程即便拿到正常回复也不再进入启动终端的分支，由 `undo` 等待同一个 promise。若在超时前拿到 `run-7` 且当前请求新建了它，复制该 ID 后调用用 promise 记忆的 `ownRun`，随后按 `128 + signal` 退出。",
        "本地假 HTTP 先接收到创建，测试才发 SIGINT 或 SIGTERM，然后释放 201 响应。检查取消端点只访问一次、没有开始 probe，也没有启动假 Codex 写出的标志文件。"
      ],
      evidence: [
        "signals",
        "creation",
        "test-late"
      ]
    },
    {
      heading: "等待结束后，还可能没有事实可撤销",
      body: [
        "已知加入的旧运行不会因终端没附着而被取消，显式 `--run` 的夹具对此做了对照。若 POST 超时、连接丢失或服务端 5xx，代码报告可能已经创建，不尝试用猜出的 ID 执行取消。第二次终止信号可以让进程直接结束这一等待，后续语义同样需要服务端状态来收敛。",
        "这个案例的边界和已有 run 上的 Stop 不同。此时客户端首先要拿到上游分配的身份并确认所有权，才能决定是否提出取消请求。"
      ],
      evidence: [
        "creation",
        "existing",
        "test-existing"
      ]
    }
  ],
  verification: {
    input: "让假 HTTP 收到创建 POST 后挂起 201，分别给 CLI 进程或进程组发 SIGTERM / SIGINT 后放开响应。再使用 `--run` 对照。",
    assertion: "迟到的新 ID 只请求取消一次，无探测、无 TUI、退出码对应信号；显式旧 run 没有取消请求。",
    limit: "只核客户端进入取消请求的条件和假 HTTP 到达次数。客户端无法证明超时创建是否落地，也未测远端取消完成。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "只有当前命令拥有且未附着的新 run 进入启动撤销路径。",
    "信号处理与主创建流程共享同一在途请求，一旦停止便阻止继续启动终端。"
  ],
  engineeringChecklist: [
    "把 Ctrl-C 放在 HTTP 已收到请求但还未返回 ID 的窗口，统计创建与取消的真实请求次数。",
    "用 `existing` 响应和显式已有 run 做反例，确认不会取消正在使用的其他会话。",
    "丢弃 201 回复后检查客户端报告不确定状态，而不是把网络异常写成没有创建。"
  ]
};

export default teardown;
