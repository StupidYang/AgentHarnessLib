import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'pi-minimal-harness',
  repo: 'badlogic/pi-mono',
  repoUrl: 'https://github.com/badlogic/pi-mono',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '17641b3082a01a55ce03cc9b3096b8aa70a0928a',
  analyzedDate: '2026.12',
  sortOrder: 20261204,
  title: 'Pi 的两层循环如何安排插话和下一条任务？',
  subtitle: '把用户插话放在准备阶段，把下一条任务放在自然结束点',
  domain: '执行循环',
  mechanisms: ['队列调度', '终止条件', '权限继承'],
  scenarios: ['用户中途打断', '限制操作权限'],
  difficulty: '进阶',
  readMinutes: 4,
  oneLiner: '助手正在跑测试，你先说“只检查登录模块”，又排了一条“测试完再写说明”。两句话都来自用户，却不适合在同一个时刻进入上下文。',
  keyFindings: [
    '步骤中插话和回合后的追问读取时机不同，准备阶段的第二次轮询也有条件。',
    '内层循环尚有工具或插话时，外层不会提前取出排队的追问。',
    '将后续任务委派给 Pi Roam 子代理时，空白名单收回模型和脚本工具，one-shot 仍可经专用 reply 交付。',
  ],
  sourceFiles: [
    {
      path: 'packages/agent/src/agent-loop.ts',
      symbol: 'getSteeringMessages',
      role: '准备前后按条件读取插话',
      id: 'ref-1',
      lines: [184, 221],
    },
    {
      path: 'packages/agent/src/agent-loop.ts',
      symbol: 'getFollowUpMessages',
      role: '内层结束后才读取后续任务和显式继续信号',
      id: 'ref-2',
      lines: [303, 329],
    },
    {
      id: "roam-allowed",
      path: "apps/roam/plugins/harness/tool-allowlist.ts",
      symbol: "allowedTools",
      lines: [
        27,
        59
      ],
      role: "筛选模型入口、命名空间和脚本工具，保留已安装的 reply",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
    {
      id: "roam-default",
      path: "apps/roam/plugins/harness/tool-allowlist.ts",
      symbol: "everythingBut",
      lines: [
        62,
        77
      ],
      role: "无白名单时仍排除仅主会话可用的工具",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
    {
      id: "roam-reply",
      path: "apps/roam/plugins/harness/reply.ts",
      symbol: "replyExtension",
      lines: [
        55,
        80
      ],
      role: "以子会话自己的 schema 暴露结构化 reply，并在成功后请求结束该轮",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
    {
      id: "roam-empty-test",
      path: "apps/roam/plugins/subagents/test/worker.test.ts",
      symbol: "agent.callable",
      lines: [
        708,
        721
      ],
      role: "显式空列表使模型工具和脚本可调用项同时为空，普通答复仍报告一次",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
    {
      id: "roam-reply-test",
      path: "apps/roam/plugins/subagents/test/worker.test.ts",
      symbol: "offered",
      lines: [
        723,
        748
      ],
      role: "one-shot 只显示 reply，启动方拿到符合 schema 的答复",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
    {
      id: "roam-namespaces-test",
      path: "apps/roam/plugins/subagents/test/worker.test.ts",
      symbol: "toolsOf",
      lines: [
        770,
        816
      ],
      role: "按名称授予 Code Mode 或命名空间，并在更新为空后核返回配置",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
    {
      id: "roam-null-test",
      path: "apps/roam/plugins/subagents/test/worker.test.ts",
      symbol: "toolreader",
      lines: [
        1733,
        1751
      ],
      role: "省略白名单仍能使用脚本列工具，返回 null 而不是空数组",
      commitSha: "f884c010e5d6deff0b7d74a49c4e56c98fe10a0c"
    },
  ],
  sections: [
    {
      heading: '准备上下文时收到插话怎么办？',
      body: [
        '进入循环前先取插话，内层在还有工具调用或待处理消息时继续。上下文准备可能耗时很长，比如刚好发生压缩，因此准备结束后还有一次读取机会。',
        '这次读取只在先前没有拿到消息时进行。否则单条投递模式可能在同一步取走两条插话。',
      ],
      evidence: ['ref-1'],
    },
    {
      heading: '追问什么时候才会进来？',
      body: [
        '内层处理工具和插话，等到原本可以结束时才取 follow-up。若队列不空，追问会变成下一次内层的待处理消息。',
        '没有自然输入时才检查是否显式要求继续。所有条件都不满足，外层结束并发出 `agent_end`。',
      ],
      evidence: ['ref-2'],
    },
    {
      heading: "把下一条任务交给子代理，它能调用哪些工具？",
      body: [
        "主代理在下一轮可以把“写登录测试说明”交给一个只需整理文字的子代理。前面的循环决定这条追问何时入场。后续版本的 Pi Roam 还要决定委派出去以后，子代理的模型和脚本各能调什么。省略 `tools` 保存为 `null`，筛选保留已安装且非主会话专属的工具。传 `tools: []` 时，普通 worker 的模型工具表和脚本可调用表都为空，文本回答仍由运行结果向主代理报告一次。",
        "若改为 one-shot 并提供结构化结果的 schema，同一个 `tools: []` 仍保留这个子会话自己安装的 `reply`。测试断言模型工具表只有 `reply`，父代理的启动调用返回内容包含 `kind: bug`。Durable 用派发时提供的 schema 校验参数，成功后将值写入结果的 details，afterTools 再请求终止这一轮。",
        "点名 `codemode` 会保留脚本入口及有限的消息工具。授予命名空间可开放其脚本成员，直接模型工具需要单独点名。回归还覆盖陌生 selector，实际返回与保存都是空，以及有命名空间权限的子代理更新为 `[]` 后列表显示为空。若错误地把空列表归一化为 null，原本只整理文字的子代理就会恢复默认工具。"
      ],
      evidence: [
        "roam-allowed",
        "roam-default",
        "roam-reply",
        "roam-empty-test",
        "roam-reply-test",
        "roam-namespaces-test",
        "roam-null-test"
      ]
    },
  ],
  invariants: [
    '单条投递模式下补查队列不能让同一步多取一条插话。',
    'Pi Roam 只有 null 才继承已安装的非主会话专属工具；普通子代理显式空列表没有模型和脚本工具。',
    'one-shot 已安装的 reply 保留给本子会话，提交成功时按本轮 schema 回传。',
  ],
  evolutionLog: [
    {
      date: '2026.12.04',
      ref: '17641b3',
      url: 'https://github.com/badlogic/pi-mono/commit/17641b3082a01a55ce03cc9b3096b8aa70a0928a',
      change: '首次建立 Pi (`pi-mono`) 极简内核与扩展系统源码拆解：覆盖双层循环、双队列、动态工具增量声明与 ExtensionRunner 钩子架构。',
    },
    {
      date: '2026.12.09',
      ref: '4d1a0f0 / 49e0b00',
      url: 'https://github.com/earendil-works/pi/commit/4d1a0f0fa4e9ecec85faea66b16ece3cda8914f9',
      change: '【T-09-E1 演进】Code Mode 收窄为固定精简描述（`inlineBudget` 默认 `0`，MCP 默认 `exposure: "codemode"`），仅列出命名空间摘要并由脚本经 `api()` 按需展开，区分前缀保持与实际缓存命中；新增 `pi.appendUsage()` 追加不进入上下文的 `UsageEntry`，将扩展子任务用量计入会话与按模型账本（非服务商账单）。',
    },
    {
      date: '2026.12.24',
      ref: '审校 17641b30',
      url: 'https://github.com/badlogic/pi-mono/commit/17641b3082a01a55ce03cc9b3096b8aa70a0928a',
      change: '步骤中插话和回合后的追问读取时机不同，准备阶段的第二次轮询也有条件。',
    },
    {
      date: "2026.12.29",
      ref: "f884c010",
      url: "https://github.com/earendil-works/pi/commit/f884c010e5d6deff0b7d74a49c4e56c98fe10a0c",
      change: "补入后续 Pi Roam 委派的工具筛选。显式空列表同时收回模型和脚本工具，普通答复仍上报，one-shot 保留结构化 reply。"
    },
  ],
  engineeringChecklist: [
    '在准备上下文期间插入消息，分别让第一次轮询有值和无值。',
    '同时排入追问和插话，按轮次记录模型实际接收的顺序。',
    '同一个仅写说明的任务分别省略 tools、传空列表以及指定脚本命名空间，核模型工具和脚本 callable 各暴露什么。',
    '给空白名单普通子代理和 one-shot 分别设置文本与结构化回答，核父代理收到结果，并检查 one-shot 的工具列表仅有 reply。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp', 'full-nano-codex'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'openai-unrolling-codex'],
  verification: {
    input: "基准版本在准备上下文时收到插话，队列另有追问。Pi Roam 固定版本另对照未传 `tools`、`tools: []`、指定 Code Mode/命名空间，以及空白名单的 one-shot。",
    assertion: "基准循环中，初次已取到插话则同一步不补取，追问到内层结束才进来。Roam 夹具检查省略时列表报告 `null`；普通空列表的模型工具和脚本可调用项均为空但文本答复到达；one-shot 仅有 `reply` 且父代理收到结构化值。",
    result: "静态核对 17641b30 的循环，以及 f884c010 的 Roam 筛选、reply 实现和回归断言，未运行上游测试。",
    limit: "基准循环只分析消息读取顺序。Roam 测试覆盖工具暴露及答复回传，不覆盖所有后端的隔离或外部授权。"
  },
};

export default teardown;
