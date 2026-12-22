import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-codex-refusal-projection',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '11f4e606c46133446b0f13e13fc53f0e214509c2',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'DeerFlow：有可见拒绝说明时，为什么不能只保留终止理由？',
  subtitle: '拆解 `openai_codex_provider.py` 的 `_parse_response`：把 `type == "refusal"` 文本投影为可见输出并保持拒绝终态一致，不让同结果里的工具调用继续执行。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner:
    '模型在流末尾或非流式响应中返回 `type: "refusal"` 时，如果适配器只提取了终止理由而丢掉拒绝正文，用户会看到一条空回复；DeerFlow 在 `_parse_response` 中将非空拒绝文本保留为可见响应内容并与拒绝终态对齐，同时不把拒绝响应当成可继续推进的工具调用回合。',
  keyFindings: [
    '`models/openai_codex_provider.py`（`11f4e606` L478-520）在 `_parse_response` 中显式处理 `part.get("type") == "refusal"`：注释强调“A completed refusal is visible response text”，将非空 `refusal` 字符串拼入可见 `content` 并记录 `refusal_parts`，确保流式末尾与非流式返回口径一致。',
    '`test_codex_stream_terminal_events.py` 覆盖终态事件不等待传输 EOF、终态失败保留诊断且不重试、以及已完成响应的终态投影边界；同结果中的工具调用不会在拒绝终态后继续执行。',
    '核验范围限定于 Codex Provider 的请求适配与终止投影逻辑，不外推所有下游客户端 UI 的渲染细节。',
  ],
  sourceFiles: [
    {
      id: 'deerflow-codex-refusal',
      path: 'backend/packages/harness/deerflow/models/openai_codex_provider.py',
      symbol: '_parse_response',
      lines: [478, 520],
      role: '解析完成响应中的 `refusal` 片段：将可见拒绝说明写入 `content` 并保留拒绝终态语义。',
    },
    {
      id: 'test-deerflow-codex-terminal',
      path: 'backend/tests/test_codex_stream_terminal_events.py',
      symbol: 'test_terminal_failure_keeps_diagnostics_and_closes_without_retry',
      lines: [104, 245],
      role: '验证流末尾终态关闭、诊断保留与完成响应投影边界。',
    },
  ],
  sections: [
    {
      heading: '可见拒绝说明与拒绝终态必须成对投影',
      body: [
        '在 Responses/Codex 协议里，安全拒绝往往以独立内容片段 `{"type": "refusal", "refusal": "..."}` 出现，而不是普通 `output_text`。如果解析器只认 `output_text`，只把 `finish_reason` 记成拒绝却丢掉 `refusal` 正文，用户侧就会收到空白气泡；如果解析器把同一次响应里残留的工具调用继续派发，更是违背拒绝终态。',
        'DeerFlow 在 `openai_codex_provider.py`（L478-520）中将非空 `refusal` 片段一并投影到可见 `content` 与 `refusal_parts`，让流末尾与非流式响应在显示文本和拒绝终态上保持一致（`11f4e606` 静态核验；范围限于请求适配与终止投影）。',
      ],
      evidence: ['deerflow-codex-refusal', 'test-deerflow-codex-terminal'],
    },
  ],
  verification: {
    input: '固定提交 `11f4e606` 的 `openai_codex_provider.py` 与 `test_codex_stream_terminal_events.py`：模拟流末尾与非流式带 `refusal` 片段的响应。',
    assertion: '可见拒绝说明被保留进响应正文并与拒绝终态一致，不因缺少 EOF 挂起，且拒绝终态下不继续推进工具调用。',
    result: '本轮未在本地安装 DeerFlow 测试依赖运行 pytest；结论基于固定提交 `11f4e606` 源码与单测静态核对，并通过 `npm run check:sources` 在线校验全部引用路径、行号与符号文本。',
    limit: '未运行本地 pytest，且仅验证请求适配与终止投影，不外推具体前端展示样式。',
    command: '在 deer-flow/backend 目录安装依赖后运行：pytest -q tests/test_codex_stream_terminal_events.py',
  },
  invariants: [
    '非空 `type == "refusal"` 片段必须作为可见响应正文投影给用户，不能只保留终止理由而返回空文本。',
    '流式与非流式路径的拒绝终态投影必须一致，且拒绝终态不得继续派发同响应中的工具调用。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: '11f4e60',
      url: 'https://github.com/bytedance/deer-flow/commit/11f4e606c46133446b0f13e13fc53f0e214509c2',
      change: '【T-143 首次建立】拆解 DeerFlow Codex 适配器对 `refusal` 可见正文与拒绝终态的一致投影（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '解析多段模型输出时显式处理 `refusal` 内容块，避免用户看到空回复。',
    '在流式与非流式共用同一响应投影函数，并在拒绝终态阻断同响应里的工具调用派发。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'context-engineering'],
  relatedArticleIds: ['openai-unrolling-codex'],
};

export default teardown;
