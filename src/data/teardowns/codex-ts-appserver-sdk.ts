import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'codex-ts-appserver-sdk',
  repo: "openai/codex",
  repoUrl: "https://github.com/openai/codex",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "6fbe3c6bbe3a83d69f65a4f026701c356d375f2b",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "Codex TypeScript SDK 转接到 App Server，一轮结束后留下什么？",
  subtitle: "事件顺序、宿主工具 RPC 身份、跨轮进程与恢复授权",
  domain: 'MCP与外部协议',
  mechanisms: ['协议适配', '调用配对', '身份绑定'],
  scenarios: ['工具回执丢失', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 10,
  oneLiner: "第一轮的 Code Mode 把宿主查出的值存进单元状态，下一轮要读出它。SDK 需要先把协议消息翻译为公开事件，把反向工具请求交给当轮回调，再决定 App Server 进程可否留给下一轮。",
  keyFindings: [
    "按协议回复同步更新线程状态，公开流先见 thread.started，再见缓存的启动警告。",
    "并行工具回复按请求 RPC ID 对应，恢复时按显式工具授予决定要不要发新 prompt。",
    "跨轮保留进程需要匹配同一 thread 与当前 generation；缺失用量和报告零各有结果。"
  ],
  sourceFiles: [
    {
      id: "start-adapter",
      path: "sdk/typescript/src/appServer.ts",
      commitSha: "be9cc5f43a790b08b6fcc6cb6b96c09ca18fcb21",
      symbol: "startTurn",
      lines: [
        234,
        254
      ],
      role: "线程确认、公开事件与写出 turn/start 的顺序"
    },
    {
      id: "startup-test",
      path: "sdk/typescript/tests/appServer.test.ts",
      commitSha: "be9cc5f43a790b08b6fcc6cb6b96c09ca18fcb21",
      symbol: "delivers startup warnings",
      lines: [
        84,
        101
      ],
      role: "假 child 验证 SDK 事件顺序"
    },
    {
      id: "callback-router",
      path: "sdk/typescript/src/appServer.ts",
      commitSha: "52baeae2e1fde193e0f879f33ba5c5e39d385686",
      symbol: "dispatchTool",
      lines: [
        271,
        292
      ],
      role: "活动 turn 校验、回调去重及按请求 ID 回包"
    },
    {
      id: "reverse-replies",
      path: "sdk/typescript/tests/appServer.test.ts",
      commitSha: "52baeae2e1fde193e0f879f33ba5c5e39d385686",
      symbol: "routes concurrent tool replies by request ID",
      lines: [
        479,
        523
      ],
      role: "等待启动回执、反序回包与迟到调用断言"
    },
    {
      id: "connection-cells",
      path: "sdk/typescript/src/appServer.ts",
      symbol: "AppServerCells",
      lines: [
        251,
        260
      ],
      role: "共享连接的单元状态"
    },
    {
      id: "keep-or-close",
      path: "sdk/typescript/src/appServer.ts",
      symbol: "release",
      lines: [
        318,
        373
      ],
      role: "同连接存续、idle 确认和跨 generation 拒绝"
    },
    {
      id: "state-fixture",
      path: "sdk/typescript/tests/appServerTools.test.ts",
      symbol: "keeps Code Mode state across turns",
      lines: [
        40,
        116
      ],
      role: "随机值经宿主工具写入，在下一轮返回"
    },
    {
      id: "cancel-fixture",
      path: "sdk/typescript/tests/appServerTools.test.ts",
      symbol: "signals an outstanding callback",
      lines: [
        241,
        265
      ],
      role: "回调取消及模型请求次数断言"
    },
    {
      id: "event-usage",
      path: "sdk/typescript/src/appServerEvents.ts",
      symbol: "missingUsage",
      lines: [
        166,
        184
      ],
      role: "完成事件标注空占位用量"
    },
    {
      id: "null-or-zero",
      path: "sdk/typescript/tests/run.test.ts",
      symbol: "distinguishes missing usage",
      lines: [
        131,
        155
      ],
      role: "SDK run 返回 null 和显式零的对照"
    },
    {
      id: "grant-check",
      path: "sdk/typescript/src/appServer.ts",
      commitSha: "fbf7d781f43bb9753df3ea7713efb1c5b10f6741",
      symbol: "dynamicToolRegistrations",
      lines: [
        649,
        696
      ],
      role: "授予检查和复用连接再注册条件"
    },
    {
      id: "refresh-reply",
      path: "sdk/typescript/src/appServer.ts",
      commitSha: "fbf7d781f43bb9753df3ea7713efb1c5b10f6741",
      symbol: "dynamicToolRegistrations",
      lines: [759, 777],
      role: "校验缓存连接重新注册回包中的线程身份和授权列表"
    },
    {
      id: "denied-fixture",
      path: "sdk/typescript/tests/appServer.test.ts",
      commitSha: "fbf7d781f43bb9753df3ea7713efb1c5b10f6741",
      symbol: "withholds the prompt when the requested tool",
      lines: [
        2203,
        2213
      ],
      role: "三个明确授权失败，均不发送 prompt"
    },
    {
      id: "updated-callback",
      path: "sdk/typescript/tests/appServerTools.test.ts",
      commitSha: "fbf7d781f43bb9753df3ea7713efb1c5b10f6741",
      symbol: "dynamicToolRegistrations",
      lines: [
        334,
        348
      ],
      role: "当前工具定义及旧服务器兼容断言"
    }
  ],
  sections: [
    {
      heading: "一个 stdout chunk 可以同时跨过两个阶段",
      body: [
        "App Server 初始线程回复可能与下一条通知粘在同一次 stdout 输出。`be9cc5f` 的 SDK 同步从回复确定线程 ID，使用 server 提供的有效参数建 `turn/start`，然后将公开 `thread.started`、启动期 warning 依序排到流中，再写本轮请求。测试让假服务在初始化时立刻报 warning，消费端仍先拿到 thread.started，最后正常完成。",
        "在 `52baeae`，宿主工具可能在 turn/start 回复前到达。夹具先发旧 turn 的反向请求和本轮未确认的请求，确认开始后旧调用被拒。两个有效 lookup 再反序结束，回包 ID 依次为 2、1，各自内容正确；结束事件后同一 chunk 的迟到工具没有执行。回调去重用 callId，而面向 server 的回复沿原 RPC ID。"
      ],
      evidence: [
        "start-adapter",
        "startup-test",
        "callback-router",
        "reverse-replies"
      ]
    },
    {
      heading: "跨轮状态有一个明确归属",
      body: [
        "`6fbe3c6` 为同一连接创建单元适配器，并跟踪是否进入 Code Mode、连接是否仍打开、线程与 session generation 是否匹配。中断时，保留条件成立的连接会等待中断确认和 idle；确认不足就关闭，成功归还给相同 session 后才可复用。正常两轮的回归让宿主生成随机值，Code Mode 第一轮 store，第二轮 load。同一值出现在下一请求的工具结果。独立的取消测试检查当时正在执行的回调收到 abort 且模型只发一轮。",
        "用量字段也经过适配。完成通知时，内部仍用空用量占位的对象带 missing 标记。普通 run 的接口在假代理对照中返回 `null`；服务端明确回报多个零值时返回填零的对象。这组断言和 Code Mode 状态的回归独立。"
      ],
      evidence: [
        "connection-cells",
        "keep-or-close",
        "state-fixture",
        "cancel-fixture",
        "event-usage",
        "null-or-zero"
      ]
    },
    {
      heading: "恢复先确认工具目录仍然有效",
      body: [
        "在 `fbf7d78`，thread/resume 如果明确返回授予列表，提供的每个工具必须有同名、全局命名空间、当前 thread 未禁用的记录。新连接的授权不满足时先拒绝。已经报告过授予但记录不足的缓存连接可发出重新注册请求，回复必须指向原线程并提供授予数组。旧服务器在初次恢复时未报告该字段，可走兼容路径。",
        "假服务注入空列表、不同命名空间和不可用三种授权结果，每次读取首个事件就报错，且服务器请求记录中没有 `turn/start`。另一个测试恢复后换用本轮回调，真实调用被投到 V2 的回调，不带本轮回调继续时输出 Tool failed。"
      ],
      evidence: [
        "grant-check",
        "refresh-reply",
        "denied-fixture",
        "updated-callback"
      ]
    }
  ],
  verification: {
    input: "假 App Server 启动并告警、在开始回执前送工具、对两个有效请求反序回复；另外对照跨轮读取状态、用量缺失、服务器工具授权缺失。",
    assertion: "公开流顺序稳定；有效 RPC ID 对应各自结果；下一轮读到已保存随机值；无授权不发 prompt。",
    result: "仅静态核对固定版本源码与对应测试断言，未本地执行上游测试。",
    limit: "不同章节对应固定的不同提交。未运行上游 Jest，未验证第三方真实模型、服务器版本和账单。"
  },
  invariants: [
    "协议回调的活动 turn 身份与 RPC reply ID 分开。",
    "缓存进程的可复用资格受 thread 和 generation 约束。",
    "恢复时明确拒绝与旧版无法报告授权有不同分支。"
  ],
  engineeringChecklist: [
    "用于测试的假 stdout 把启动回复与第一条通知放在同一批输出，断言公开顺序。",
    "用一个被挂起的工具和一个同步工具交错返回，保存完整 RPC ID、turn ID 与调用次数。",
    "对恢复授权分别给空数组、同名异命名空间和字段缺失，断言 turn/start 是否出现。"
  ]
};

export default article;
