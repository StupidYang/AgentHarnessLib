import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentscope-stream-provider-metadata',
  repo: 'agentscope-ai/agentscope',
  repoUrl: 'https://github.com/agentscope-ai/agentscope',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'cf5e6303f4e3ec33c01d86ce6151f1790a95562e',
  analyzedDate: '2026.12',
  sortOrder: 20261217,
  title: 'AgentScope 流式进度发出以后，最终 token 统计会不会把先前的快照悄悄改掉？',
  subtitle: '拆解 Anthropic 流式适配器：用新建/复制 `ChatUsage` 保护历史块快照，并让空内容流也能带出最终用量与响应 ID。',
  domain: '成本与预算',
  mechanisms: ['用量统计', '流式合并'],
  scenarios: ['控制调用成本', '流式输出不完整'],
  difficulty: '进阶',
  readMinutes: 3,
  oneLiner:
    '流式调用把第一块 `ChatResponse` 发出去后，消费方把这块对象存进了进度日志。等 `message_delta` 带来最终的 `output_tokens` 和总耗时时，如果适配器直接原地修改之前那个 `ChatUsage` 实例，历史进度快照就会被事后篡改。',
  keyFindings: [
    '用量块需要保存当时的值，累计输出从 1 变为 12 时不应改写第一块。',
    '空正文不意味着没有元数据，只有 ID 的尾块有单独的发送条件。',
    '没有结束原因的断流不能当作正常完成。',
    '一次逻辑调用的末段模型信息与整段累计 token 的归属分开保存，混合归属不分摊到末段。',
  ],
  sourceFiles: [
    {
      id: 'fresh-usage',
      path: 'src/agentscope/model/_anthropic/_model.py',
      symbol: 'ChatUsage',
      lines: [718, 747],
      role: '在 `message_delta` 更新最终 token 或耗时时构造新 `ChatUsage` / `replace(usage, time=...)`，防止原地修改污染先前产出的块对象。',
    },
    {
      id: 'emit-id-only',
      path: 'src/agentscope/model/_anthropic/_model.py',
      symbol: 'emit_id_only',
      lines: [748, 768],
      role: '允许空内容流携带最终 `usage` 或仅携 `response_id` 产出尾块，并在缺少 `stop_reason` 时抛出 `EOFError`。',
    },
    {
      id: 'test-late-usage',
      path: 'tests/model_anthropic_test.py',
      symbol: 'test_stream_usage_from_message_delta_without_start_usage',
      lines: [1401, 1485],
      role: '首块与末块的 ID 和用量对照',
    },
    {
      id: 'snapshot-test',
      path: 'tests/model_anthropic_test.py',
      symbol: 'test_stream_message_delta_does_not_mutate_prior_chunk_usage',
      lines: [1313, 1399],
      role: '检查历史块仍为 1，末块已更新到 12',
    },
    {
      id: 'empty-test',
      path: 'tests/model_anthropic_test.py',
      symbol: 'test_stream_empty_content_preserves_usage_and_id',
      lines: [1233, 1311],
      role: '没有正文时也保留 ID 与用量',
    },
    {
      id: 'continuation-usage',
      path: 'src/agentscope/model/_continuation.py',
      commitSha: '81c092a39867ffec6bcfd319f61887581d0948ed',
      symbol: '_append_continuation',
      lines: [73, 121],
      role: '逐请求累计消耗并标记混合归属',
    },
    {
      id: 'mixed-response-metadata',
      path: 'src/agentscope/model/_model_response.py',
      commitSha: '81c092a39867ffec6bcfd319f61887581d0948ed',
      symbol: 'has_mixed_model_usage',
      lines: [77, 95],
      role: '末段模型身份与耗用归属各自可读',
    },
    {
      id: 'mixed-end',
      path: 'src/agentscope/agent/_agent.py',
      commitSha: '81c092a39867ffec6bcfd319f61887581d0948ed',
      symbol: 'ModelCallEndEvent',
      lines: [2007, 2023],
      role: '无法归属时消耗仍在但结束事件省略模型名',
    },
    {
      id: 'mixed-end-test',
      path: 'tests/tracing_test.py',
      commitSha: '81c092a39867ffec6bcfd319f61887581d0948ed',
      symbol: 'test_continuation_usage_attribution',
      lines: [1187, 1256],
      role: '流式、非流式以及空文本用量帧的 span 断言',
    },
    {
      id: 'mixed-edge-test',
      path: 'tests/model_continuation_test.py',
      commitSha: '81c092a39867ffec6bcfd319f61887581d0948ed',
      symbol: 'test_usage_across_continuations',
      lines: [135, 177],
      role: 'A 到 B、换回 A 及缺用量情况',
    },
  ],
  diagramTitle: 'Anthropic 流式适配器：不可变快照更新与空内容元数据透传',
  diagramCaption: '每一块 ChatResponse 持有的 ChatUsage 互相独立；仅涵盖 Anthropic 适配器，不可外推到所有厂商适配器。',
  diagramSvg: `<svg viewBox="0 0 820 238" width="820" height="238" role="img" aria-label="AgentScope Anthropic 流式元数据与快照隔离">
  <rect x="1" y="1" width="818" height="236" rx="14" fill="var(--bg-elevated)" stroke="var(--border)" />

  <rect x="16" y="18" width="246" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="139" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">1. 中间块（content_block）</text>
  <text x="139" y="78" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">yield chunk_1（id="msg-..."）</text>
  <text x="139" y="104" font-size="11.5" text-anchor="middle" fill="var(--text)">usage 为初始值或 None</text>
  <text x="139" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">保留当时的耗时快照</text>
  <text x="139" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">后续绝不原地改写此对象</text>

  <path d="M266 96h16m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="287" y="18" width="246" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="410" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">2. 终态块（message_delta）</text>
  <text x="410" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">新建 ChatUsage / replace()</text>
  <text x="410" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">汇总 input + cache + output</text>
  <text x="410" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">空内容也借 usage / emit_id_only</text>
  <text x="410" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">把元数据送达消费端</text>

  <path d="M537 96h16m-5-5 5 5-5 5" fill="none" stroke="var(--accent)" stroke-width="2" />

  <rect x="558" y="18" width="246" height="156" rx="9" fill="var(--bg-subtle)" stroke="var(--border-strong)" />
  <text x="681" y="46" font-size="13" font-weight="700" text-anchor="middle" fill="var(--accent)">3. 异常断流边界</text>
  <text x="681" y="78" font-size="11.5" text-anchor="middle" fill="var(--text)">流结束但无 stop_reason</text>
  <text x="681" y="104" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">→ 主动抛出 EOFError</text>
  <text x="681" y="130" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">不把半截流当成</text>
  <text x="681" y="156" font-size="11.5" text-anchor="middle" fill="var(--text-secondary)">正常完成的空响应</text>

  <rect x="16" y="188" width="788" height="36" rx="8" fill="var(--accent-soft)" />
  <text x="410" y="211" font-size="12.5" font-weight="600" text-anchor="middle" fill="var(--text)">注意：上述不可变快照与 emit_id_only 行为仅核验 Anthropic 适配器，不代表所有模型厂商实现一致。</text>
</svg>`,
  sections: [
    {
      heading: '把第一块保存起来，等流结束再读',
      body: [
        '上游构造一条流，开始时有 100 个输入 token 和 1 个输出 token，末尾事件把输出累计数更新为 12。若两个响应块共用一个可变用量对象，流结束后回头看第一块，它也会显示 12。',
        '适配器构造新的 `ChatUsage`，更新时间时还使用 `replace` 返回副本。测试先收齐响应，再确认第一块的输出仍为 1，尾块是 12，两块输入都是 100。',
      ],
      evidence: ['fresh-usage', 'test-late-usage', 'snapshot-test'],
    },
    {
      heading: '没有文本的最后一块还要不要发？',
      body: [
        '另一组用例开头没有用量，只有响应 ID。最终用量到达时，第一块仍没有 usage，尾块才出现完整统计。若整条流都没有正文，适配器还需要判断是否发送只有 ID 的尾块。',
        '`emit_id_only` 要求消息已经结束、先前没有内容、存在响应 ID 且没有用量。若流关闭却一直没有收到结束原因，此路径会抛出 `EOFError`。这些行为只针对这里引用的 Anthropic 适配器。',
      ],
      evidence: ['emit-id-only', 'test-late-usage', 'empty-test'],
    },
    {
      heading: '同一次逻辑调用的最后一个模型未必消耗了全部 token',
      body: [
        '第一段 A 产生 100 输入、20 输出 token，继续生成切到 B 得到 10 输入、2 输出 token。聚合响应依旧保留末段模型字段，并累计 110 和 22。不过只要前面已有用量，再出现不同别名、提供方或服务方报告的修订，累积记录就会标记混合归属。即使最后从 B 换回 A，标记也不会清掉。',
        'Agent 的 ModelCallEndEvent 在混合时省略模型名。Tracing 仍保留总用量，并在改变提供方的用例将 provider 标记为 mixed。测试把末段仅带 usage 的响应也计入，并覆盖前一段未报告消耗的情况。',
      ],
      evidence: ['continuation-usage', 'mixed-response-metadata', 'mixed-end', 'mixed-end-test', 'mixed-edge-test'],
    },
  ],
  verification: {
    input: "基准给 Anthropic 模拟流发送无 usage 的 message_start、含 Hi 的正文增量和带用量的 end_turn。续版对照 A→B、A→B→A、仅 usage 的尾块和服务端修订变更。",
    assertion: "基准首块保留 msg-no-usage、is_last=false 与 usage=None，尾块才带完整用量，空正文流也可送出元数据。续版 100/20 与 10/2 累加为 110/22，模型换回 A 后仍保留 mixed；混合时结束事件省略模型名，trace 仍带合计用量。",
    result: "基准 cf5e6303 已静态核对，三条原引用曾通过 npm run check:sources；续版静态核对 MockModel、结束事件和 span 断言。",
    limit: "未执行 pytest、连接真实 Anthropic 流或核对供应商计费。适配器快照只对应 Anthropic，跨模型归属来自另一套聚合用例。",
    command: "# cf5e6303 · 在上游仓库根目录运行\npytest -q tests/model_anthropic_test.py -k \"message_delta_without_start_usage\"",
  },
  invariants: [
    '流式事件更新 `usage` 或 `time` 时必须创建新 `ChatUsage` 实例或 `replace()` 副本，不得原地修改已 `yield` 的块对象。',
    '流末尾即使 `content` 为空，只要存在最终 `usage` 或满足 `emit_id_only`（有 `response_id` 且结束）仍需产出尾块。',
    '流结束但从未收到 `stop_reason` 时必须抛出 `EOFError`，防止断流被当成正常结束。',
  ],
  codeExcerpts: [
    {
      title: '用新对象更新尾块用量以保护历史快照',
      lang: 'python',
      code: `# 不原地改 usage.time / usage.output_tokens，避免篡改先前已 yield 的块
usage = replace(usage, time=elapsed.total_seconds())
delta_res.usage = usage
if delta_res.content or delta_res.usage or emit_id_only:
    yield delta_res`,
      caption: '本站精简示意，展示流式适配器保护已发出快照并透传空内容元数据尾块的做法。',
    },
  ],
  evolutionLog: [
    {
      date: '2026.12.17',
      ref: 'cf5e630',
      url: 'https://github.com/agentscope-ai/agentscope/commit/cf5e6303f4e3ec33c01d86ce6151f1790a95562e',
      change: '在 Anthropic 流式适配器中以不可变方式构造终态 `ChatUsage` 保护历史块快照，并支持空内容流携带最终用量与 `response_id`。',
    },
    {
      date: '2026.12.24',
      ref: '审校 cf5e6303',
      url: 'https://github.com/agentscope-ai/agentscope/commit/cf5e6303f4e3ec33c01d86ce6151f1790a95562e',
      change: '用 1 和 12 两个输出计数核对历史快照，补齐空内容和迟到用量的断言。',
    },
    {
      date: '2026.12.31',
      ref: '81c092a3',
      url: 'https://github.com/agentscope-ai/agentscope/commit/81c092a39867ffec6bcfd319f61887581d0948ed',
      change: '扩展到跨别名、提供方和响应修订的 continuation 用量归属。',
    },
  ],
  engineeringChecklist: [
    '写流式模型适配器时，把每个已 `yield` 块的 `usage` / `metadata` 视为不可变快照，更新终态数据时始终新建对象或浅复制。',
    '检查消费端在遇到“空 `content` + 非空 `usage`/`id`”的尾块时能否正确落账而不丢弃最后一条统计。',
    '对不同厂商适配器分别写同类回归测试，不要把单一厂商的流式元数据契约假设为全平台通用。',
    '构造末段无文本但有用量、同别名不同模型修订的 continuation。',
  ],
  relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
