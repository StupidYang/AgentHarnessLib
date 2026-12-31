import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openclaw-mcp-notification-stream-recovery',
  repo: 'openclaw/openclaw',
  repoUrl: 'https://github.com/openclaw/openclaw',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '26bd92560470ad44623a58629df8905a3d3ac923',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: 'OpenClaw 两种断连恢复为何都只执行一次工具',
  subtitle: 'MCP 等接下来的调用重新建链，模型续读现有工具结果',
  domain: 'MCP与外部协议',
  mechanisms: ['断线重连', '断点恢复', '幂等与去重'],
  scenarios: ['流式输出不完整', '工具回执丢失'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner: 'MCP 通知断开和模型读取断开都可能打断一轮任务。已经发出的工具调用与已经记下的工具结果决定接下来能够安全恢复到哪一步。',
  keyFindings: [
    'MCP 列表恢复期间，新调用等到活跃连接后才发出，已发出的旧调用单独失败。',
    '模型传输只保留可信断线分类和可显示提示，重开模型请求复用已记录工具结果。',
  ],
  sourceFiles: [
    {
      id: 'close',
      path: 'src/agents/agent-bundle-mcp-runtime.ts',
      symbol: 'client.onclose',
      lines: [499, 517],
      role: '通知连接闭合后安排目录恢复',
    },
    {
      id: 'wait',
      path: 'src/agents/agent-bundle-mcp-runtime.ts',
      symbol: 'getActiveSession',
      lines: [748, 773],
      role: '新工具调用可取消地等待恢复',
    },
    {
      id: 'mcp-test',
      path: 'src/agents/agent-bundle-mcp-runtime.test.ts',
      symbol: 'notification GET expires',
      lines: [2328, 2368],
      role: '调用与目录请求两种恢复触发均无旧调用重放',
    },
    {
      id: 'verdict',
      commitSha: '9648645745920bec931809c649d40eeb3f06d26a',
      path: 'src/agents/failover/provider-message-verdict.ts',
      symbol: 'decideDroppedConnection',
      lines: [25, 53],
      role: '对断线分类并排除身份与节流歧义',
    },
    {
      id: 'carry',
      commitSha: '9648645745920bec931809c649d40eeb3f06d26a',
      path: 'packages/ai/src/utils/provider-failure.ts',
      symbol: 'recordProviderMessageVerdict',
      lines: [288, 318],
      role: '绑定清理后的消息及可信判断',
    },
    {
      id: 'reject',
      commitSha: '9648645745920bec931809c649d40eeb3f06d26a',
      path: 'src/llm/ai-transport-host.test.ts',
      symbol: 'recognizes only a dropped connection',
      lines: [197, 259],
      role: '断线提示、身份错误、限流与取消的对照',
    },
    {
      id: 'model-test',
      commitSha: '9648645745920bec931809c649d40eeb3f06d26a',
      path: 'src/gateway/gateway-silent-model-recovery.e2e.test.ts',
      symbol: 'continues from the recorded tool result',
      lines: [845, 865],
      role: '模型续请求继续带回工具结果且外部效果只出现一次',
    },
  ],
  sections: [
    {
      heading: 'MCP 通知连接关闭时，先稳住下一次调用',
      body: [
        '26bd9256 的用例先让 HTTP MCP server 收到一次 probe，再关闭通知流。在途调用以 closed 结束，先前的目录条目可附上断线诊断。后续 discovery 或调用都能发起恢复；下一次 call 等正在进行的目录刷新，然后取得已连接的下一代会话。',
        '测试故意扣住新目录回复，到这一步服务端仍只看到 lab-1 的 interrupted。放行之后只增加 lab-2 的 next。旧工具入口是否执行过无完整回执，所以这条链路只恢复新请求。',
      ],
      evidence: [
        'close',
        'wait',
        'mcp-test',
      ],
    },
    {
      heading: '模型连接断掉时，继续使用已收妥的工具结果',
      body: [
        '96486457 的模型传输在敏感字段清理前识别明确的断线，向下游保存与清理后消息绑定的窄判断和安全提示。401、证书错误、限流证据及调用者取消走各自原有处理。测试的模拟输出不含认证样本。',
        'Gateway 回归让模型在工具效果已产生后断线，再继续请求原模型。后续请求带已记录的 tool_result，效果仍只有一次，最终答复只有一条。可以重开的是模型流，证据来自本地已记录的工具结果。',
      ],
      evidence: [
        'verdict',
        'carry',
        'reject',
        'model-test',
      ],
    },
  ],
  verification: {
    input: '发送 MCP 工具调用后让通知流消失，并让另一条模型链路在完成工具之后断开。',
    assertion: 'MCP 旧请求失败，新请求等目录恢复；模型恢复后沿用结果，工具效果一次，敏感样本不进入可见输出。',
    result: '静态核对目录恢复、断线分类、消息传递和测试断言。',
    limit: '未执行上游测试，也未验证外部 MCP 工具是否对已发出的请求实现了幂等。',
  },
  invariants: [
    '恢复时以已登记的工具结果及服务端收到的请求为观察点。',
  ],
  engineeringChecklist: [
    '模拟工具已收到、模型已收到结果这两个不同断点。',
    '断线测试应能数服务端调用与可观察业务效果。',
  ],
  evolutionLog: [
    {
      date: '2026.12.31',
      ref: '96486457',
      url: 'https://github.com/openclaw/openclaw/commit/9648645745920bec931809c649d40eeb3f06d26a',
      change: '模型连接断开时跨脱敏保留窄故障判断，复用工具结果继续当前回合。',
    },
  ],
};

export default teardown;
