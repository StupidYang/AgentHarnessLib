import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-state-write-tracking',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c6c15ef9b5d77b14c40d371bc9a9120acbb22152',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Google ADK：工作流节点如何在最小自定义上下文里跟踪写集？',
  subtitle: '拆解 `_state_write_tracker.py` 与 `test_workflow_node.py`（c6c15ef）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '工作流节点如何在最小自定义上下文里跟踪写集？ 本轮固定提交复核的行为变化。用没有私有追踪方法的假 InvocationContext 执行节点，核对 delta 与共享状态；对照标准 Context，不宣称支持任意替代实现。',
  keyFindings: [
    '核心实现位于 `src/google/adk/agents/_state_write_tracker.py`（`c6c15ef` L1-51，符号 `track_state_writes`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/workflow/test_workflow_node.py`（`c6c15ef` L1-94，符号 `_run_workflow`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-116-ev-1',
      path: 'src/google/adk/agents/_state_write_tracker.py',
      symbol: 'track_state_writes',
      lines: [1, 51],
      role: '实现 c6c15ef（`c6c15ef`）：围绕 `track_state_writes` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-116-ev-2',
      path: 'tests/unittests/workflow/test_workflow_node.py',
      symbol: '_run_workflow',
      lines: [1, 94],
      role: '测试（`c6c15ef`）：围绕 `_run_workflow` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '工作流节点如何在最小自定义上下文里跟踪写集？',
      body: [
        '本轮固定提交复核的行为变化。用没有私有追踪方法的假 InvocationContext 执行节点，核对 delta 与共享状态；对照标准 Context，不宣称支持任意替代实现。',
        '从固定提交（`c6c15ef`）源码可以看到，实现侧在 `src/google/adk/agents/_state_write_tracker.py`（`track_state_writes`）明确收口了这一边界，并由 `tests/unittests/workflow/test_workflow_node.py` 中的 `_run_workflow` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-116-ev-1', 't-116-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c6c15ef` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c6c15ef` 的 `_state_write_tracker.py` 与 `test_workflow_node.py`：本轮固定提交复核的行为变化。用没有私有追踪方法的假 InvocationContext 执行节点，核对 delta 与共享状态；对照标准 Context，不宣称支持任意替代实现。',
    assertion: '实现路径（`track_state_writes`）与对照用例（`_run_workflow`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c6c15ef` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `track_state_writes` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-116 (c6c15ef)',
      url: 'https://github.com/google/adk-python/commit/c6c15ef9b5d77b14c40d371bc9a9120acbb22152',
      change: '【T-116 首次建立】拆解 Google ADK「工作流节点如何在最小自定义上下文里跟踪写集？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
