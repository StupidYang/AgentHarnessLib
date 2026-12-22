import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-hosted-mcp-retry-metadata',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'ff9180619e01a863a4a56646cb4d5a8b6558c729',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：同一回合里一次 MCP 失败的重试线索，会不会误用于其他异常？',
  subtitle: '拆解 `model_retry.py` 与 `test_model_retry.py`（ff91806）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '同一回合里一次 MCP 失败的重试线索，会不会误用于其他异常？ 本轮复核默认分支改动。建议验收：给真正 hosted MCP 失败和无关异常各放元数据，核重试分类各只读自己的证据。',
  keyFindings: [
    '核心实现位于 `src/agents/run_internal/model_retry.py`（`ff91806` L21-105，符号 `_StreamAttemptSkipped`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/models/test_model_retry.py`（`ff91806` L647-679，符号 `test_hosted_mcp_resume_uses_only_current_retry_metadata`），覆盖最小验收条件与关键反例。',
    '适用边界：不承诺调用安全重放。',
  ],
  sourceFiles: [
    {
      id: 't-217-ev-1',
      path: 'src/agents/run_internal/model_retry.py',
      symbol: '_StreamAttemptSkipped',
      lines: [21, 105],
      role: '实现 ff91806（`ff91806`）：围绕 `_StreamAttemptSkipped` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-217-ev-2',
      path: 'tests/models/test_model_retry.py',
      symbol: 'test_hosted_mcp_resume_uses_only_current_retry_metadata',
      lines: [647, 679],
      role: '测试 ff91806（`ff91806`）：围绕 `test_hosted_mcp_resume_uses_only_current_retry_metadata` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '同一回合里一次 MCP 失败的重试线索，会不会误用于其他异常？',
      body: [
        '本轮复核默认分支改动。建议验收：给真正 hosted MCP 失败和无关异常各放元数据，核重试分类各只读自己的证据。',
        '从固定提交（`ff91806`）源码可以看到，实现侧在 `src/agents/run_internal/model_retry.py`（`_StreamAttemptSkipped`）明确收口了这一边界，并由 `tests/models/test_model_retry.py` 中的 `test_hosted_mcp_resume_uses_only_current_retry_metadata` 提供确定性对照测试。在工程落地时务必注意其适用范围：不承诺调用安全重放。',
      ],
      evidence: ['t-217-ev-1', 't-217-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `ff91806` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不承诺调用安全重放。',
      },
    },
  ],
  verification: {
    input: '固定提交 `ff91806` 的 `model_retry.py` 与 `test_model_retry.py`：本轮复核默认分支改动。建议验收：给真正 hosted MCP 失败和无关异常各放元数据，核重试分类各只读自己的证据。',
    assertion: '实现路径（`_StreamAttemptSkipped`）与对照用例（`test_hosted_mcp_resume_uses_only_current_retry_metadata`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `ff91806` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不承诺调用安全重放。',
  },
  invariants: [
    '围绕 `_StreamAttemptSkipped` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不承诺调用安全重放。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-217 (ff91806)',
      url: 'https://github.com/openai/openai-agents-python/commit/ff9180619e01a863a4a56646cb4d5a8b6558c729',
      change: '【T-217 首次建立】拆解 OpenAI Agents SDK「同一回合里一次 MCP 失败的重试线索，会不会误用于其他异常？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
