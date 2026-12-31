import type { SourceTeardown } from '../../types';

const article: SourceTeardown = {
  id: 'opencode-acp-ended-output',
  repo: 'anomalyco/opencode',
  repoUrl: 'https://github.com/anomalyco/opencode',
  language: 'TypeScript · Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'eeb0de15dc8201e7d43f8e9f853e6ca01969d718',
  analyzedDate: '2026.12',
  sortOrder: 20261229,
  title: '上一轮已输出 hel，为什么下一轮只追加 lo？',
  subtitle: 'ACP 转发后台子会话时，为最终快照保留已发送前缀',
  domain: 'MCP与外部协议',
  mechanisms: ['流式合并', '任务交接'],
  scenarios: ['流式输出不完整', '历史重复或丢失'],
  difficulty: '进阶',
  readMinutes: 7,
  oneLiner: '后台子任务先发出文本增量 hel 和推理增量 thi，用户随即切到下一条 prompt。这时子任务返回最终文本 hello 与最终推理 thi。再发两条完整内容会重复，忽略最终快照则只留下 hel。',
  keyFindings: [
    '翻译器按内容类型、消息 ID 和段序号保留已发送前缀，并把状态交接给下一次 prompt 的事件消费者。',
    '最终快照能扩展前缀时只转发未发送后缀。没有旧增量时转发完整内容，快照改写已发送的前缀时无法用追加更正。',
    '测试用独立的文本和推理事件检验跨 prompt 后段追加，Rust 也有同样的 wire 断言。',
  ],
  sourceFiles: [
    {
      id: 'ts-part-kind',
      path: 'packages/cli/src/acp/translate.ts',
      symbol: 'partKey',
      lines: [222, 244],
      role: '用类型、消息及序号区分输出片段',
    },
    {
      id: 'ts-ended',
      path: 'packages/cli/src/acp/translate.ts',
      symbol: 'streamed',
      lines: [350, 371],
      role: '累计实发前缀，只在 terminal snapshot 有纯后缀时增补',
    },
    {
      id: 'ts-carry',
      path: 'packages/cli/src/acp/turn.ts',
      symbol: 'inherit',
      lines: [631, 641],
      role: '前后台切换继承 streamed 状态',
    },
    {
      id: 'ts-cross-prompt',
      path: 'packages/cli/test/acp/turn.test.ts',
      symbol: 'does not duplicate background child text or reasoning across prompts',
      lines: [143, 183],
      role: '在两段 prompt 之间发送增量和终态，断言 ACP chunk 顺序',
    },
    {
      id: 'rust-ended',
      path: 'packages/cli-rs/crates/acp/src/translate.rs',
      symbol: 'strip_prefix',
      lines: [493, 547],
      role: '在 Rust 的独立翻译层比较并移除累计前缀',
    },
    {
      id: 'rust-carry',
      path: 'packages/cli-rs/crates/acp/src/turn.rs',
      symbol: 'streamed',
      lines: [976, 993],
      role: 'Rust prompt 状态交接继承已发送片段',
    },
    {
      id: 'rust-cross-prompt',
      path: 'packages/cli-rs/crates/acp/tests/acp/turn.rs',
      symbol: 'does_not_duplicate_background_child_text_or_reasoning_across_prompts',
      lines: [133, 182],
      role: '单独核对 Rust wire 输出',
    },
  ],
  sections: [
    {
      heading: '先决定哪个前缀属于哪个片段',
      body: [
        '同一个 assistantMessageID 下，文本和推理都可能是第 0 段。翻译器用内容类型、消息 ID 与段序号定位已发送的片段，收到增量时先积累已发送文本，再把这段增量交给 ACP。下一条 prompt 接管后台状态时沿用这张表，此前发出的 hel 仍用于补发计算。',
        '收到 ended 时找已发送前缀，若快照以它起始，就截掉这一段并发送剩余部分。hello 对 hel 产生 lo；thi 对 thi 没有新 chunk。首次只收到 ended 时，空前缀允许发全文。若供应方将已展示的 hel 改写为别的开头，追加协议没有撤回能力，实现直接不补发。这条规则也不承诺任意重复 ended 去重，结算时该 part 的累计前缀已被移除。',
      ],
      evidence: [
        'ts-part-kind',
        'ts-ended',
        'ts-carry',
      ],
    },
    {
      heading: '两次 prompt 的输出应是三块',
      body: [
        '在 TS 夹具中，prompt launch 建立后台子会话，结束后经后台订阅送 hel 和 thi。第二个 prompt chat 在处理期间收到终态 hello 与 thi。断言的子会话更新顺序只有文本 hel、思考 thi、文本 lo。这里保证的是 ACP 已发 chunk 的增量视图，最终文本存储与服务任务成功状态各有各的来源。',
        'Rust 翻译器用按内容类型、消息和序号的映射累积前缀，并在 ended 的分支用 strip_prefix 判断新增后缀。其事件测试重复同样的交错并逐项检查相同三块。两套测试都显式开启 child-session 更新能力。',
      ],
      evidence: [
        'ts-cross-prompt',
        'rust-ended',
        'rust-carry',
        'rust-cross-prompt',
      ],
    },
  ],
  verification: {
    input: '具有 child updates 能力的 ACP 客户端，两次 prompt 之间送 hel 与 thi 的增量，随后送 hello 与 thi 的 ended。',
    assertion: '最终 chunk 列表只有 hel、thi、lo；静态分支表明无前缀时可补全文，快照改写则无追加。',
    result: '静态核对 TypeScript 与 Rust 翻译和交接层及两个回归，未执行上游测试。',
    limit: '只验证假 ACP 的已发输出。尚未执行重复终态、客户端回连或坏序号的额外反例。',
  },
  invariants: [
    '文本与推理的同一个 ordinal 有不同的 part key。',
    'ended 只追加匹配前缀后的内容，并清理前缀记录。',
  ],
  engineeringChecklist: [
    '在第二个 prompt 送终态前先确保后台 deltas 已被记录，避免制造一个没有前缀的假阳性。',
    '让 text 和 reasoning 共享序号各有不同长度，逐项核对发送的 chunk。',
    '用只发 ended 和改变前缀的快照走同一适配入口，区分补齐与无法撤回。',
  ],
};

export default article;
