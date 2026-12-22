import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-executed-tool-argument-budget',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'compaction',
  commitSha: '6c669883341a8f8e8cfd9a5c35c134708d660a82',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Codex：字节预算紧张时，如何把参数节省量留给后续工具输出？',
  subtitle: '拆解 `executed_tool_calls.rs` 与 `executed_tool_calls_tests.rs`（6c66988）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '字节预算紧张时，如何把参数节省量留给后续工具输出？ 本轮合入的行为变化。用多条工具记录核参数截断和后续工具输出预算；用多字节参数对照，不等同模型 token 窗口。',
  keyFindings: [
    '核心实现位于 `codex-rs/protocol/src/models/executed_tool_calls.rs`（`6c66988` L1-53，符号 `executed_tool_call_metadata_field_bytes`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/protocol/src/models/executed_tool_calls_tests.rs`（`6c66988` L1-34，符号 `passthrough_metadata`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-129-ev-1',
      path: 'codex-rs/protocol/src/models/executed_tool_calls.rs',
      symbol: 'executed_tool_call_metadata_field_bytes',
      lines: [1, 53],
      role: '实现 6c66988（`6c66988`）：围绕 `executed_tool_call_metadata_field_bytes` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-129-ev-2',
      path: 'codex-rs/protocol/src/models/executed_tool_calls_tests.rs',
      symbol: 'passthrough_metadata',
      lines: [1, 34],
      role: '测试（`6c66988`）：围绕 `passthrough_metadata` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '字节预算紧张时，如何把参数节省量留给后续工具输出？',
      body: [
        '本轮合入的行为变化。用多条工具记录核参数截断和后续工具输出预算；用多字节参数对照，不等同模型 token 窗口。',
        '从固定提交（`6c66988`）源码可以看到，实现侧在 `codex-rs/protocol/src/models/executed_tool_calls.rs`（`executed_tool_call_metadata_field_bytes`）明确收口了这一边界，并由 `codex-rs/protocol/src/models/executed_tool_calls_tests.rs` 中的 `passthrough_metadata` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-129-ev-1', 't-129-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `6c66988` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `6c66988` 的 `executed_tool_calls.rs` 与 `executed_tool_calls_tests.rs`：本轮合入的行为变化。用多条工具记录核参数截断和后续工具输出预算；用多字节参数对照，不等同模型 token 窗口。',
    assertion: '实现路径（`executed_tool_call_metadata_field_bytes`）与对照用例（`passthrough_metadata`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `6c66988` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `executed_tool_call_metadata_field_bytes` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-129 (6c66988)',
      url: 'https://github.com/openai/codex/commit/6c669883341a8f8e8cfd9a5c35c134708d660a82',
      change: '【T-129 首次建立】拆解 Codex「字节预算紧张时，如何把参数节省量留给后续工具输出？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['openai-unrolling-codex', 'openai-codex-platform'],
};

export default teardown;
