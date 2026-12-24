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
  difficulty: '进阶',
  readMinutes: 2,
  oneLiner: '助手正在跑测试，你先说“只检查登录模块”，又排了一条“测试完再写说明”。两句话都来自用户，却不适合在同一个时刻进入上下文。',
  keyFindings: ['步骤中插话和回合后的追问读取时机不同，准备阶段的第二次轮询也有条件。', '内层循环尚有工具或插话时，外层不会提前取出排队的追问。'],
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
  ],
  invariants: ['单条投递模式下补查队列不能让同一步多取一条插话。'],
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
  ],
  engineeringChecklist: ['在准备上下文期间插入消息，分别让第一次轮询有值和无值。', '同时排入追问和插话，按轮次记录模型实际接收的顺序。'],
  relatedLessonIds: ['agent-loop-protocol', 'tools-and-mcp', 'full-nano-codex'],
  relatedArticleIds: ['anthropic-building-effective-agents', 'openai-unrolling-codex'],
  verification: {
    input: '准备过程中又收到一条插话，同时队列里还有一个后续任务。',
    assertion: '第一次已取到插话就不会在同一步重复取；追问在内层循环结束后才进入下一次处理。',
    result: '已在固定版本 17641b30 核对 getSteeringMessages、getFollowUpMessages。',
    limit: '本次未运行上游测试。只分析该循环的消息顺序，不承诺用户插话能立即终止正在执行的外部工具。',
  },
};

export default teardown;
