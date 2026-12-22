import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-fork-async-subagent-parity',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: '05dd4af9fb31a9a4fe57ab90c04a762b68666f0e',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeepAgents：从主会话分叉后，自动创建的异步子代理工具还在吗？',
  subtitle: '拆解 `graph.py` 与 `test_fork_async_parity.py`（05dd4af）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '从主会话分叉后，自动创建的异步子代理工具还在吗？ 本轮复核默认分支改动。建议验收：以原图、fork 和再 fork 对照，检查能看到并调度相同的异步工具。',
  keyFindings: [
    '核心实现位于 `libs/deepagents/deepagents/graph.py`（`05dd4af` L213-241，符号 `_reject_fork_async_middleware`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/deepagents/tests/unit_tests/middleware/test_fork_async_parity.py`（`05dd4af` L1-51，符号 `test_fork_inherits_async_tools_without_parent_tasks`），覆盖最小验收条件与关键反例。',
    '适用边界：不等于共享在途任务。',
  ],
  sourceFiles: [
    {
      id: 't-265-ev-1',
      path: 'libs/deepagents/deepagents/graph.py',
      symbol: '_reject_fork_async_middleware',
      lines: [213, 241],
      role: '实现 05dd4af（`05dd4af`）：围绕 `_reject_fork_async_middleware` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-265-ev-2',
      path: 'libs/deepagents/tests/unit_tests/middleware/test_fork_async_parity.py',
      symbol: 'test_fork_inherits_async_tools_without_parent_tasks',
      lines: [1, 51],
      role: '测试 05dd4af（`05dd4af`）：围绕 `test_fork_inherits_async_tools_without_parent_tasks` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '从主会话分叉后，自动创建的异步子代理工具还在吗？',
      body: [
        '本轮复核默认分支改动。建议验收：以原图、fork 和再 fork 对照，检查能看到并调度相同的异步工具。',
        '从固定提交（`05dd4af`）源码可以看到，实现侧在 `libs/deepagents/deepagents/graph.py`（`_reject_fork_async_middleware`）明确收口了这一边界，并由 `libs/deepagents/tests/unit_tests/middleware/test_fork_async_parity.py` 中的 `test_fork_inherits_async_tools_without_parent_tasks` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等于共享在途任务。',
      ],
      evidence: ['t-265-ev-1', 't-265-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `05dd4af` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于共享在途任务。',
      },
    },
  ],
  verification: {
    input: '固定提交 `05dd4af` 的 `graph.py` 与 `test_fork_async_parity.py`：本轮复核默认分支改动。建议验收：以原图、fork 和再 fork 对照，检查能看到并调度相同的异步工具。',
    assertion: '实现路径（`_reject_fork_async_middleware`）与对照用例（`test_fork_inherits_async_tools_without_parent_tasks`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `05dd4af` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于共享在途任务。',
  },
  invariants: [
    '围绕 `_reject_fork_async_middleware` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于共享在途任务。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-265 (05dd4af)',
      url: 'https://github.com/langchain-ai/deepagents/commit/05dd4af9fb31a9a4fe57ab90c04a762b68666f0e',
      change: '【T-265 首次建立】拆解 DeepAgents「从主会话分叉后，自动创建的异步子代理工具还在吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['multi-agent-and-harness2', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
