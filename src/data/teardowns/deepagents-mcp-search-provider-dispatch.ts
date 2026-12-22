import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-mcp-search-provider-dispatch',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '949a3c3b88063a5b4a4e66d3e16c30e9204aff46',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeepAgents：同样延迟发现 MCP 工具，客户端与提供方选哪条派发路径？',
  subtitle: '拆解 `provider_tool_search.py` 与 `test_provider_tool_search.py`（949a3c3）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '同样延迟发现 MCP 工具，客户端与提供方选哪条派发路径？ 本轮复核默认分支改动。建议验收：指定 auto 分别传 Anthropic 和其他提供方，前者可用时用原生、其他走客户端；显式模式作对照。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/provider_tool_search.py`（`949a3c3` L25-75，符号 `ToolSearchSummary`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_provider_tool_search.py`（`949a3c3` L314-351，符号 `test_cli_dispatch_preserves_approval_and_replays_after_model_change`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推各模型账单或未知提供商。',
  ],
  sourceFiles: [
    {
      id: 't-194-ev-1',
      path: 'libs/code/deepagents_code/provider_tool_search.py',
      symbol: 'ToolSearchSummary',
      lines: [25, 75],
      role: '实现 949a3c3（`949a3c3`）：围绕 `ToolSearchSummary` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-194-ev-2',
      path: 'libs/code/tests/unit_tests/test_provider_tool_search.py',
      symbol: 'test_cli_dispatch_preserves_approval_and_replays_after_model_change',
      lines: [314, 351],
      role: '测试 949a3c3（`949a3c3`）：围绕 `test_cli_dispatch_preserves_approval_and_replays_after_model_change` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '同样延迟发现 MCP 工具，客户端与提供方选哪条派发路径？',
      body: [
        '本轮复核默认分支改动。建议验收：指定 auto 分别传 Anthropic 和其他提供方，前者可用时用原生、其他走客户端；显式模式作对照。',
        '从固定提交（`949a3c3`）源码可以看到，实现侧在 `libs/code/deepagents_code/provider_tool_search.py`（`ToolSearchSummary`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_provider_tool_search.py` 中的 `test_cli_dispatch_preserves_approval_and_replays_after_model_change` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推各模型账单或未知提供商。',
      ],
      evidence: ['t-194-ev-1', 't-194-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `949a3c3` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推各模型账单或未知提供商。',
      },
    },
  ],
  verification: {
    input: '固定提交 `949a3c3` 的 `provider_tool_search.py` 与 `test_provider_tool_search.py`：本轮复核默认分支改动。建议验收：指定 auto 分别传 Anthropic 和其他提供方，前者可用时用原生、其他走客户端；显式模式作对照。',
    assertion: '实现路径（`ToolSearchSummary`）与对照用例（`test_cli_dispatch_preserves_approval_and_replays_after_model_change`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `949a3c3` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推各模型账单或未知提供商。',
  },
  invariants: [
    '围绕 `ToolSearchSummary` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推各模型账单或未知提供商。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-194 (949a3c3)',
      url: 'https://github.com/langchain-ai/deepagents/commit/949a3c3b88063a5b4a4e66d3e16c30e9204aff46',
      change: '【T-194 首次建立】拆解 DeepAgents「同样延迟发现 MCP 工具，客户端与提供方选哪条派发路径？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
