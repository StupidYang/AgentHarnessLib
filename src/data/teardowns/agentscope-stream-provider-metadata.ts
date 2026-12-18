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
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '流式调用把第一块 `ChatResponse` 发出去后，消费方把这块对象存进了进度日志。等 `message_delta` 带来最终的 `output_tokens` 和总耗时时，如果适配器直接原地修改之前那个 `ChatUsage` 实例，历史进度快照就会被事后篡改。',
  keyFindings: [
    '收到 `message_delta` 的最终用量或更新耗时时，适配器通过重新构造 `ChatUsage(...)` 或 `dataclasses.replace(usage, time=...)` 生成新对象，绝不原地修改已 `yield` 出去的旧 `ChatUsage` 引用。',
    '即使整条流没有任何文本/工具内容，只要带回最终 `usage` 或满足 `emit_id_only`（结束且有 `response_id`），适配器依然会产出尾块，把用量与响应 ID 传递给流式累加器。',
    '如果流在没有收到 `stop_reason` 的情况下结束（`not finished`），适配器主动抛出 `EOFError`，避免把断流误判为正常完成的空响应。',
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
      lines: [1401, 1475],
      role: '构造首块 `usage=None`、尾块 `message_delta` 补齐用量的模拟流，验证第一块保留 `usage=None` 而最终块携带完整用量与原响应 ID。',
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
      heading: '为什么流式用量不能在旧对象上原地累加',
      body: [
        '在流式 SDK 中，上层观测器或 UI 经常把每次 `yield` 出来的 `ChatResponse` 放进列表留作时间线快照。如果适配器在循环外部只维护一个可变 `ChatUsage`，等到 `message_delta` 到达时直接改它的 `output_tokens` 或 `time`，前面早就发出去的每一块 `ChatResponse.usage` 都会被一并改写，事后排查首字耗时或增量进度时会看到全篇一样的终态数字。',
        '固定提交 `cf5e6303` 在 `_anthropic/_model.py` 里明确避免原地修改：当 `message_delta` 带来新 `event.usage` 时，重新实例化一个新的 `ChatUsage(...)`（合并未缓存输入、缓存写入、缓存命中与输出 token）；如果只有 `stop_reason` 而没有新用量，则用 `replace(usage, time=elapsed.total_seconds())` 生成新副本，让历史块保持当时的耗时与用量快照。',
      ],
      evidence: ['fresh-usage', 'test-late-usage'],
    },
    {
      heading: '空内容流怎么带回元数据，以及只覆盖单一适配器的限制',
      body: [
        '另一个常见边界是“模型流里没有可见文本块（或所有文本已在前面块发完），最后一条 `message_delta` 只带了最终用量或响应 ID”。如果产出条件只检查 `if delta_res.content`，尾块的 token 统计和 `response_id` 就会被静默丢弃。代码通过 `delta_res.content or delta_res.usage or delta_res.finished_reason != FinishedReason.COMPLETED or emit_id_only` 放行这类纯元数据尾块；同时在流结束却未见到 `stop_reason` 时直接抛出 `EOFError`。',
        '需要强调的是，本文核验范围严格限定在 `src/agentscope/model/_anthropic/_model.py` 与 `tests/model_anthropic_test.py`，不能直接外推到 OpenAI、Gemini 或 DashScope 等其他模型适配器——跨厂商接入观测与计费系统时，仍需逐个核对对应适配器是否也做到了快照不可变与空内容元数据透传。',
      ],
      evidence: ['emit-id-only', 'test-late-usage'],
    },
  ],
  verification: {
    input:
      '固定提交 `cf5e6303` 的 `_anthropic/_model.py` 与 `model_anthropic_test.py`：构造 `message_start(usage=None)` + `content_block_delta("Hi")` + `message_delta(stop_reason="end_turn", usage=...)` 的模拟事件流。',
    assertion:
      '第一块 `ChatResponse` 保留 `id="msg-no-usage"`、`is_last=False`、`usage=None`；尾块 `is_last=True` 携带完整汇总用量且不改写前一块对象；空内容流借 `usage` 或 `emit_id_only` 仍产出元数据块。',
    result:
      '本轮未在本地安装 `agentscope` 依赖运行 pytest；结论基于固定提交 `cf5e6303f4e3ec33c01d86ce6151f1790a95562e` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit:
      '未执行本地测试；仅核验 Anthropic 适配器，不外推到其他厂商模型适配器，也未连接真实 Anthropic 流式 API。',
    command:
      '在 agentscope 仓库根目录安装测试依赖后运行：pytest -q tests/model_anthropic_test.py -k "message_delta_without_start_usage"',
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
  ],
  engineeringChecklist: [
    '写流式模型适配器时，把每个已 `yield` 块的 `usage` / `metadata` 视为不可变快照，更新终态数据时始终新建对象或浅复制。',
    '检查消费端在遇到“空 `content` + 非空 `usage`/`id`”的尾块时能否正确落账而不丢弃最后一条统计。',
    '对不同厂商适配器分别写同类回归测试，不要把单一厂商的流式元数据契约假设为全平台通用。',
  ],
  relatedLessonIds: ['evals-and-verification', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals', 'langchain-docs-agent-trace-eval'],
};

export default teardown;
