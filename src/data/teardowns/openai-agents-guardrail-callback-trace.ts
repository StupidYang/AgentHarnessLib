import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-guardrail-callback-trace',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '288b911dbb99608dfb0302debd4903ba67eacb2b',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：保护回调自己抛错，追踪上怎么与工具失败区分？',
  subtitle: '拆解 `tool_execution.py` 与 `test_tool_guardrails.py`（288b911）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '保护回调自己抛错，追踪上怎么与工具失败区分？ 本轮复核默认分支改动。建议验收：分别让工具和保护回调失败，检查回调失败记录在哪个 span。',
  keyFindings: [
    '核心实现位于 `src/agents/run_internal/tool_execution.py`（`288b911` L2991-3019，符号 `_mark_tool_guardrail_error`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_tool_guardrails.py`（`288b911` L586-620，符号 `test_tool_guardrail_callback_error_is_sanitized_on_child_span`），覆盖最小验收条件与关键反例。',
    '适用边界：不包含实际追踪后端。',
  ],
  sourceFiles: [
    {
      id: 't-212-ev-1',
      path: 'src/agents/run_internal/tool_execution.py',
      symbol: '_mark_tool_guardrail_error',
      lines: [2991, 3019],
      role: '实现 288b911（`288b911`）：围绕 `_mark_tool_guardrail_error` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-212-ev-2',
      path: 'tests/test_tool_guardrails.py',
      symbol: 'test_tool_guardrail_callback_error_is_sanitized_on_child_span',
      lines: [586, 620],
      role: '测试 288b911（`288b911`）：围绕 `test_tool_guardrail_callback_error_is_sanitized_on_child_span` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '保护回调自己抛错，追踪上怎么与工具失败区分？',
      body: [
        '本轮复核默认分支改动。建议验收：分别让工具和保护回调失败，检查回调失败记录在哪个 span。',
        '从固定提交（`288b911`）源码可以看到，实现侧在 `src/agents/run_internal/tool_execution.py`（`_mark_tool_guardrail_error`）明确收口了这一边界，并由 `tests/test_tool_guardrails.py` 中的 `test_tool_guardrail_callback_error_is_sanitized_on_child_span` 提供确定性对照测试。在工程落地时务必注意其适用范围：不包含实际追踪后端。',
      ],
      evidence: ['t-212-ev-1', 't-212-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `288b911` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不包含实际追踪后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `288b911` 的 `tool_execution.py` 与 `test_tool_guardrails.py`：本轮复核默认分支改动。建议验收：分别让工具和保护回调失败，检查回调失败记录在哪个 span。',
    assertion: '实现路径（`_mark_tool_guardrail_error`）与对照用例（`test_tool_guardrail_callback_error_is_sanitized_on_child_span`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `288b911` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不包含实际追踪后端。',
  },
  invariants: [
    '围绕 `_mark_tool_guardrail_error` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不包含实际追踪后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-212 (288b911)',
      url: 'https://github.com/openai/openai-agents-python/commit/288b911dbb99608dfb0302debd4903ba67eacb2b',
      change: '【T-212 首次建立】拆解 OpenAI Agents SDK「保护回调自己抛错，追踪上怎么与工具失败区分？」的固定提交实现与对照测试边界（静态核验）。',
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
