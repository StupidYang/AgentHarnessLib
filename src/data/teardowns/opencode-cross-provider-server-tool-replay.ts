import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-cross-provider-server-tool-replay',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript',
  subsystem: 'runtime-protocol',
  commitSha: '7e7f2e7815af3b7a254d3ae9aad15d2e2b52cc8f',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '把历史交给 Claude 时，上一家已经执行的工具如何保留？',
  subtitle: '执行归属满足配对边界，结果类型决定能否保持原文本',
  domain: '模型路由',
  mechanisms: ['协议适配', '事件重放', '调用配对'],
  scenarios: ['模型选择与切换', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 8,
  oneLiner: '一个 Agent 从其他模型切到 Claude。历史里既有供应方已经执行的 read，也有 Agent 本地的 ping 和返回 pong。把所有工具都转成 Claude 的本地 tool_use 会改变历史语义，直接把供应方工具块原样送给 Claude 又依赖新模型理解这些原生类型。',
  keyFindings: [
    '接受 AI SDK 的历史结果时，成功字符串进 text，普通对象进 json，错误单独标记。',
    '向 Anthropic 组装请求时，已知 server 工具按原生块发；未知已执行工具的非空结果转成 assistant 文本，调用块省略。',
    '本地工具仍通过 tool_use 和紧随的 tool_result 保持原 ID 配对。',
  ],
  sourceFiles: [
    {
      id: 'incoming-shape',
      path: 'packages/core/src/aisdk.ts',
      symbol: 'ToolResultValue.make',
      lines: [740, 753],
      role: '按真实结果值分类并标记供应方已执行',
      commitSha: '4c163bcbf846e4d87aa36758853ad3d8c9e544aa',
    },
    {
      id: 'incoming-test',
      path: 'packages/core/test/aisdk.test.ts',
      symbol: 'keeps provider-executed AI SDK string results as text',
      lines: [894, 924],
      role: '比较含换行字符串与结构化结果',
      commitSha: '4c163bcbf846e4d87aa36758853ad3d8c9e544aa',
    },
    {
      id: 'native-tool-result',
      path: 'packages/ai/src/protocols/anthropic-messages.ts',
      symbol: 'lowerServerToolResult',
      lines: [530, 577],
      role: '按名称分流，保留原生 payload 或降为非空文本',
    },
    {
      id: 'assistant-projection',
      path: 'packages/ai/src/protocols/anthropic-messages.ts',
      symbol: 'lowerServerToolCall',
      lines: [874, 895],
      role: '按执行归属装配助手消息，跳过空消息',
    },
    {
      id: 'native-replay-test',
      path: 'packages/ai/test/provider/anthropic-messages.test.ts',
      symbol: 'round-trips provider-executed assistant content',
      lines: [2793, 2841],
      role: '原生 web_search call/result 一起投影并保持匹配 ID',
    },
    {
      id: 'foreign-replay-test',
      path: 'packages/ai/test/provider/anthropic-messages.test.ts',
      symbol: 'degrades unknown provider-executed tool calls',
      lines: [2843, 2965],
      role: '异构历史降级、空助手消息省略及本地工具成对保留',
    },
  ],
  sections: [
    {
      heading: '先保留字符串和对象的不同含义',
      body: [
        '在较早的 4c163bcb 版本，AI SDK adapter 收到 provider 已执行工具的 a 换行 b。代码检查 isError，再判断值是不是字符串，分别建 error、text 或 json 表示。fixture 同时送 a 换行 b 和 {hits:1}，收集规范化 StreamEvent 后精确检查前一个为 text、后一个为 json。',
        '收到 text 表示的下游可以直接保留已有换行，只有 json 表示才需要继续做结构化转换。此处夹具检查的是 AI SDK 的内部工具结果事件。下一节的请求体来自另一个版本，分别观察两处表示边界。',
      ],
      evidence: [
        'incoming-shape',
        'incoming-test',
      ],
    },
    {
      heading: '切换目标模型以后，未知原生块降级为文本',
      body: [
        '在 7e7f2e78 版本的 Anthropic compiler，先看工具有没有被 provider 执行。对于 web_search、code_execution 和 web_fetch 这些已识别名称，发送 server_tool_use 与对应的 server result block，优先沿用目标协议在 native metadata 里保存的回放内容。没有该 metadata 时使用规范化结果里的 value。测试里原 ID 的点转下划线后，两端仍相同。线上服务是否接纳实际回放内容另需验证。',
        '对于未知已执行工具，call 从请求省略，result 若有非空表示则转为普通 assistant 文本。夹具中 read 得 hello、未知结构化结果得 {} 字样、失败 bash 得 exit 1。仅含未知 call 和空白结果的助手消息整个省略。与此同时本地 ping 保留 tool_use，紧跟的用户消息保留配对 tool_result 和 pong。原生 server tools 和本地工具分别处在各自协议位置。',
      ],
      evidence: [
        'native-tool-result',
        'assistant-projection',
        'native-replay-test',
        'foreign-replay-test',
      ],
    },
  ],
  verification: {
    input: '旧版 adapter 输入已执行的 text 或 object；新版 compiler 输入已知 server 工具、未知已执行结果及一组本地 ping/pong。',
    assertion: '内部事件字符串保持 text，对象为 json；请求体原生类型可识别时出专用块，未知内容降为文本，本地 call/result ID 对齐。',
    result: '仅静态核对两个固定版本的 TypeScript 实现与测试断言，未运行上游协议用例。',
    limit: '仅观测规范事件与请求体，未让线上 Claude 接受这些历史，也未覆盖 Rust encoder。',
  },
  invariants: [
    'providerExecuted 用来决定历史回放的位置和类型，不能从输出是字符串或对象推断执行归属。',
    '同一已识别原生工具的 call/result 共享清洗后的 ID。未知 server 结果降级不会生成需要本地执行的工具记录。',
  ],
  engineeringChecklist: [
    '在同一历史中同时放未知已执行结果和本地调用，逐个断言协议块的位置和内容。',
    '用含真实换行与含引号的成功字符串检查内部类型与出站文本。',
    '将已识别 server 工具与同名但不同 payload 的来源分别测试。',
  ],
};

export default article;
