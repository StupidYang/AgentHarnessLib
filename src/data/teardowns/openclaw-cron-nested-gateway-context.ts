import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'openclaw-cron-nested-gateway-context',
  repo: "openclaw/openclaw",
  repoUrl: "https://github.com/openclaw/openclaw",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "5b873363aa6e00bb6ed9b425c9a25db0f1dc9038",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "聊天回调启动自动化时，任务该继承哪些 Gateway 上下文？",
  subtitle: "保留服务的运行资源，结束单个请求授予的权限",
  domain: '权限与审批',
  mechanisms: ['身份绑定', '数据隔离', '上下文注入'],
  scenarios: ['限制操作权限', '环境启动或退出'],
  difficulty: "进阶",
  readMinutes: 6,
  oneLiner: "人在聊天中有资格回答当前回合提出的问题，定时任务恰好由该聊天回调启动。OpenClaw 在运行定时回调时先剥离当时的请求身份，再恢复创建调度器时所属服务的执行资源。",
  keyFindings: [
    "调度器创建时捕获所属服务的进程 broker、安装上下文和只读工作范围。",
    "调用回调时清掉聊天的工具调用者、问答授权和会话 transcript 写上下文。",
    "没有捕获 broker 的任务进入另一个 Gateway 回调时，仍然没有 broker。"
  ],
  sourceFiles: [
    {
      id: "resolver",
      path: "src/gateway/scheduled-run-gateway-context.ts",
      symbol: "fenceScheduledGatewayContextResolver",
      lines: [
        21,
        40
      ],
      role: "从 Gateway resolver 取调度专用上下文"
    },
    {
      id: "runner",
      path: "src/gateway/scheduled-run-gateway-context.ts",
      symbol: "createScheduledGatewayRunner",
      lines: [
        42,
        74
      ],
      role: "重新建立后台服务上下文并清理请求绑定"
    },
    {
      id: "question",
      path: "src/gateway/scheduled-run-gateway-context.test.ts",
      symbol: "captureAgentQuestionAnswerAuthority",
      lines: [
        23,
        41
      ],
      role: "核对父聊天的问答授权在后台回调内外的不同值"
    },
    {
      id: "broker",
      path: "src/gateway/scheduled-run-gateway-context.test.ts",
      symbol: "getSpawnBroker",
      lines: [
        61,
        95
      ],
      role: "用两个 broker 和一个未绑定 runner 核对资源归属"
    }
  ],
  sections: [
    {
      heading: "同一个调用栈里有两类东西",
      body: [
        "在聊天回调里执行的代码可以从异步上下文取得工具调用者、问题所属会话和写 transcript 的权限。自动化的回调如果原样继承，会把临时请求状态带入另一个任务。另一方面，Gateway 的进程 broker 和服务安装根目录决定任务应向哪个服务申请资源，回调迁移时仍需要它们。"
      ],
      evidence: [
        "runner"
      ]
    },
    {
      heading: "创建时捕获，执行时恢复",
      body: [
        "`createScheduledGatewayRunner` 在创建时抓取服务资源，进回调时先清掉原请求工具身份和会话写入范围，在恢复进程与安装上下文后运行任务。若有调度 resolver，插件运行时使用它并显式关闭 `inheritRequestScope`。没有 resolver 时也执行请求清理。这里的作用范围是指定的上下文键，调用方另外建立的异步状态可以继续存在。"
      ],
      evidence: [
        "resolver",
        "runner",
        "broker"
      ]
    },
    {
      heading: "把两个 Gateway 放进同一个测试",
      body: [
        "测试在第二个 broker 的聊天上下文里调用第一个 Gateway 创建的 runner。回调看到第一个 broker、读不到聊天工具身份，仍能读到测试另设的异步变量。退出后第二个 broker 和聊天身份恢复。未绑定的 runner 得到空 broker。第一个 broker 关闭后，即便外层第二个可用，启动进程也报不可用。另一用例确认后台任务看不到父聊天的问答授权。"
      ],
      evidence: [
        "question",
        "broker"
      ]
    }
  ],
  verification: {
    input: "两个假 Gateway broker、一个没绑定 broker 的任务 runner、带问答授权的聊天回调。",
    assertion: "任务读取创建时的 broker，工具及问答身份为空，外层退出状态恢复，已关闭 broker 不借用另一个。",
    result: "仅静态核对固定版本源码与上游测试断言，未本地执行上游测试。",
    limit: "固定夹具覆盖上下文归属，未打真实 MCP 首轮请求。broker 对照在 Windows 的上游测试声明跳过。"
  },
  invariants: [
    "回调调用处的 Gateway 资源不会补给未绑定的任务。",
    "后台回调获得服务上下文，聊天问答授权随当前请求限定。"
  ],
  engineeringChecklist: [
    "在 A 服务创建自动化，再从 B 服务触发，记录首个工具调用真正使用的调用者和 broker。",
    "让 A 的 broker 关闭而 B 保持在线，确认后台任务的失败明确归因于 A。",
    "执行前后都采样父聊天的授权，检查任务只在自身作用域内改写。"
  ]
};

export default article;
