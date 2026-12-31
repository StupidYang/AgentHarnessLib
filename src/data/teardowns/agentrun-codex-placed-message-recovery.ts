import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentrun-codex-placed-message-recovery',
  repo: "Parcha-ai/agentrun",
  repoUrl: "https://github.com/Parcha-ai/agentrun",
  language: "TypeScript",
  subsystem: "runtime-protocol",
  commitSha: "7666ef317bfae7702bfbffbe4305aba2ca48b418",
  analyzedDate: "2026.12",
  sortOrder: 20261229,
  title: "Codex 历史有同样一句话，AgentRun 还能判断欠发吗？",
  subtitle: "先对 client ID，再对照无名 rollout 行相对 placement 的位置",
  domain: '会话与持久化',
  mechanisms: ['事件重放', '幂等与去重', '身份绑定'],
  scenarios: ['历史重复或丢失', '运行中断后继续'],
  difficulty: "专家",
  readMinutes: 6,
  oneLiner: "用户两轮都写 `go on`。第二轮已在宿主日志标作放置后崩溃，Codex 历史里只看到一句没写 ID 的 `go on`。直接按文字去重，会把本来尚未发的第二轮吞掉。AgentRun 用本地 placement 与 rollout 行的相对位置限制这种推断。",
  keyFindings: [
    "先用 rollout 里的 `client_id` 排除已投递项，同时识别恢复轮 ID 中携带的原消息 ID。",
    "对无 ID 的行同时核对日志位置和待投递前缀的拼接文本，早于本次 placement 的同文行不能结清新提交。",
    "已投递 steer 可以补发给宿主 `message_taken` 通知而不再交模型，真正欠发的提交才进恢复请求。"
  ],
  sourceFiles: [
    {
      id: "owing",
      path: "packages/run-adapters-codex/src/harness.ts",
      symbol: "owedSubmissions",
      lines: [
        2355,
        2375
      ],
      role: "优先已命名 ID，然后核无名文本与日志交界"
    },
    {
      id: "flow",
      path: "packages/run-adapters-codex/src/harness.ts",
      symbol: "sayTaken",
      lines: [
        2114,
        2165
      ],
      role: "已投递项目补宿主回执，欠发项目才进入带身份的恢复轮"
    },
    {
      id: "again",
      path: "packages/run-adapters-codex/test/steer.test.mjs",
      symbol: "inThread",
      lines: [
        344,
        371
      ],
      role: "消息已写但命名行丢失，再次切断终态后仍只出现一次"
    },
    {
      id: "same-text",
      path: "packages/run-adapters-codex/test/steer.test.mjs",
      symbol: "placeSubmissions",
      lines: [
        373,
        391
      ],
      role: "早期同文不影响第二条已放置但还欠发的消息"
    }
  ],
  sections: [
    {
      heading: "让两条事实保持各自的证明力",
      body: [
        "`placed` 表示宿主已经为某条命令记录了放置，有时崩溃还没把它送给 Codex。若 rollout 直接写了该条 `client_id`，或者某个恢复轮的 ID 已携带它，这条命令从欠发列表去掉。对于 ID 缺失的用户行，先取它在宿主复制的 rollout 日志中的位置，和欲匹配的提交在 effect 顺序中的 placement 比较，再按恢复轮的格式比较 `owed` 前缀。从这条提交位置往后才可能是它的记录。"
      ],
      evidence: [
        "owing",
        "flow"
      ]
    },
    {
      heading: "两次崩溃和两次同文，预期正好相反",
      body: [
        "第一组回归让 `check the totals` 写进 Codex 线程副本，故障恰好在命名行之前。下一 runner 刚恢复又在提交轮次终态时丢失，之后再恢复，线程里仍只有一份 `check the totals`。第二组让旧轮留下一个未命名 `go on`，手工放置第二条同文消息但从未发给 Codex。恢复后线程里必须出现两份 `go on`。",
        "恢复对已存在的 steer 补宿主的 `message_taken`，用于结清宿主命令行。真欠发内容走带原 ID 的恢复 turn。实际代码可以拿一条未命名的聚合行匹配头部多个欠发提交，避免只拿单条文本逐个找同值。"
      ],
      evidence: [
        "again",
        "same-text",
        "flow"
      ]
    }
  ],
  verification: {
    input: "分别截断在 rollout 用户行已写但 ID 未写、第二 runner 已恢复但结束未记；另造先前轮的无名同文和只放置未发送的新命令。",
    assertion: "第一组线程只有一条 `check the totals`，第二组线程有两条 `go on`，宿主回执与模型实际投递分别对应。",
    limit: "结论依赖 Codex rollout 和宿主日志的顺序对应，未覆盖不具备该协议的提供方或受破坏的日志。",
    command: "上游 Codex adapter 已构建且准备测试环境后运行 `node --test packages/run-adapters-codex/test/steer.test.mjs`。",
    result: "仅静态核对固定提交的源码与测试，未本地执行。"
  },
  invariants: [
    "日志明确命名的提交不进入欠发列表。",
    "无名用户行必须同时满足 placement 时序及欠发消息组合文本相同。"
  ],
  engineeringChecklist: [
    "将同一句提示放到上一轮与当前轮各一次，检查当前尚未发送的副本确实进入恢复。",
    "分别让崩溃发生在文本行、命名行和轮结束之间，比较宿主 `message_taken` 与线程中的实际用户行次数。",
    "模拟恢复轮带多个原消息 ID，核对之后恢复这些命令都能逐条结清。"
  ]
};

export default teardown;
