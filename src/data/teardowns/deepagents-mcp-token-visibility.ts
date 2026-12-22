import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-mcp-token-visibility',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: '281d81d35b12b47f9ace2806f144c3310797cb8d',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'DeepAgents：延迟加载与已注入工具的用量如何拆开看？',
  subtitle: '拆解 `provider_tool_search.py` 与 `test_provider_tool_search.py`（281d81d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '延迟加载与已注入工具的用量如何拆开看？ 本轮合入的行为变化。对照支持原生搜索和不支持时的 eager 路径，核 trace、context 视图、未采样状态；不宣称供应商实际账单降低。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/provider_tool_search.py`（`281d81d` L1-61，符号 `ToolSearchSummary`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_provider_tool_search.py`（`281d81d` L1-55，符号 `core_read`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-121-ev-1',
      path: 'libs/code/deepagents_code/provider_tool_search.py',
      symbol: 'ToolSearchSummary',
      lines: [1, 61],
      role: '实现 281d81d（`281d81d`）：围绕 `ToolSearchSummary` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-121-ev-2',
      path: 'libs/code/tests/unit_tests/test_provider_tool_search.py',
      symbol: 'core_read',
      lines: [1, 55],
      role: '测试（`281d81d`）：围绕 `core_read` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '延迟加载与已注入工具的用量如何拆开看？',
      body: [
        '本轮合入的行为变化。对照支持原生搜索和不支持时的 eager 路径，核 trace、context 视图、未采样状态；不宣称供应商实际账单降低。',
        '从固定提交（`281d81d`）源码可以看到，实现侧在 `libs/code/deepagents_code/provider_tool_search.py`（`ToolSearchSummary`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_provider_tool_search.py` 中的 `core_read` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-121-ev-1', 't-121-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `281d81d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `281d81d` 的 `provider_tool_search.py` 与 `test_provider_tool_search.py`：本轮合入的行为变化。对照支持原生搜索和不支持时的 eager 路径，核 trace、context 视图、未采样状态；不宣称供应商实际账单降低。',
    assertion: '实现路径（`ToolSearchSummary`）与对照用例（`core_read`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `281d81d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `ToolSearchSummary` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-121 (281d81d)',
      url: 'https://github.com/langchain-ai/deepagents/commit/281d81d35b12b47f9ace2806f144c3310797cb8d',
      change: '【T-121 首次建立】拆解 DeepAgents「延迟加载与已注入工具的用量如何拆开看？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
