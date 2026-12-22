import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-usage-after-stream-read-error',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '8e4f9c5542e32eef17f4cf7a2ac9e19eff3fd44c',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenAI Agents SDK：响应完成之后读取才断线，用量和工具执行要分开吗？',
  subtitle: '拆解 `run_loop.py` 与 `test_responses_stream_diagnostics.py`（8e4f9c5）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '响应完成之后读取才断线，用量和工具执行要分开吗？ 本轮复核默认分支改动。建议验收：先送带用量的完成事件再制造读失败，保留用量但不执行未决工具。',
  keyFindings: [
    '核心实现位于 `src/agents/run_internal/run_loop.py`（`8e4f9c5` L2552-2599，符号 `_has_hosted_mcp`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/models/test_responses_stream_diagnostics.py`（`8e4f9c5` L1-47，符号 `_events`），覆盖最小验收条件与关键反例。',
    '适用边界：不将统计当提供方账单。',
  ],
  sourceFiles: [
    {
      id: 't-200-ev-1',
      path: 'src/agents/run_internal/run_loop.py',
      symbol: '_has_hosted_mcp',
      lines: [2552, 2599],
      role: '实现 8e4f9c5（`8e4f9c5`）：围绕 `_has_hosted_mcp` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-200-ev-2',
      path: 'tests/models/test_responses_stream_diagnostics.py',
      symbol: '_events',
      lines: [1, 47],
      role: '测试 8e4f9c5（`8e4f9c5`）：围绕 `_events` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '响应完成之后读取才断线，用量和工具执行要分开吗？',
      body: [
        '本轮复核默认分支改动。建议验收：先送带用量的完成事件再制造读失败，保留用量但不执行未决工具。',
        '从固定提交（`8e4f9c5`）源码可以看到，实现侧在 `src/agents/run_internal/run_loop.py`（`_has_hosted_mcp`）明确收口了这一边界，并由 `tests/models/test_responses_stream_diagnostics.py` 中的 `_events` 提供确定性对照测试。在工程落地时务必注意其适用范围：不将统计当提供方账单。',
      ],
      evidence: ['t-200-ev-1', 't-200-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `8e4f9c5` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不将统计当提供方账单。',
      },
    },
  ],
  verification: {
    input: '固定提交 `8e4f9c5` 的 `run_loop.py` 与 `test_responses_stream_diagnostics.py`：本轮复核默认分支改动。建议验收：先送带用量的完成事件再制造读失败，保留用量但不执行未决工具。',
    assertion: '实现路径（`_has_hosted_mcp`）与对照用例（`_events`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `8e4f9c5` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不将统计当提供方账单。',
  },
  invariants: [
    '围绕 `_has_hosted_mcp` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不将统计当提供方账单。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-200 (8e4f9c5)',
      url: 'https://github.com/openai/openai-agents-python/commit/8e4f9c5542e32eef17f4cf7a2ac9e19eff3fd44c',
      change: '【T-200 首次建立】拆解 OpenAI Agents SDK「响应完成之后读取才断线，用量和工具执行要分开吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
