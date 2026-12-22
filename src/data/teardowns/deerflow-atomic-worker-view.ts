import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-atomic-worker-view',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'subagent',
  commitSha: 'f4c32eeccda98ec1b8d58077332a01cafb086441',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow：任务修订号与执行状态会不会各读到一个时刻？',
  subtitle: '拆解 `workers.py` 与 `test_coordination_task_repository.py`（f4c32ee）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '任务修订号与执行状态会不会各读到一个时刻？ 本轮复核默认分支改动。建议验收：在两次旧读之间改工作状态，单快照下列表和详情都应返回相容修订与运行状态。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/persistence/coordination/workers.py`（`f4c32ee` L2-61，符号 `is_interrupt_resume`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_coordination_task_repository.py`（`f4c32ee` L752-782，符号 `test_worker_view_keeps_revision_and_execution_in_one_snapshot`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推跨数据库快照。',
  ],
  sourceFiles: [
    {
      id: 't-174-ev-1',
      path: 'backend/packages/harness/deerflow/persistence/coordination/workers.py',
      symbol: 'is_interrupt_resume',
      lines: [2, 61],
      role: '实现 f4c32ee（`f4c32ee`）：围绕 `is_interrupt_resume` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-174-ev-2',
      path: 'backend/tests/test_coordination_task_repository.py',
      symbol: 'test_worker_view_keeps_revision_and_execution_in_one_snapshot',
      lines: [752, 782],
      role: '测试 f4c32ee（`f4c32ee`）：围绕 `test_worker_view_keeps_revision_and_execution_in_one_snapshot` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '任务修订号与执行状态会不会各读到一个时刻？',
      body: [
        '本轮复核默认分支改动。建议验收：在两次旧读之间改工作状态，单快照下列表和详情都应返回相容修订与运行状态。',
        '从固定提交（`f4c32ee`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/persistence/coordination/workers.py`（`is_interrupt_resume`）明确收口了这一边界，并由 `backend/tests/test_coordination_task_repository.py` 中的 `test_worker_view_keeps_revision_and_execution_in_one_snapshot` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推跨数据库快照。',
      ],
      evidence: ['t-174-ev-1', 't-174-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `f4c32ee` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推跨数据库快照。',
      },
    },
  ],
  verification: {
    input: '固定提交 `f4c32ee` 的 `workers.py` 与 `test_coordination_task_repository.py`：本轮复核默认分支改动。建议验收：在两次旧读之间改工作状态，单快照下列表和详情都应返回相容修订与运行状态。',
    assertion: '实现路径（`is_interrupt_resume`）与对照用例（`test_worker_view_keeps_revision_and_execution_in_one_snapshot`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `f4c32ee` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推跨数据库快照。',
  },
  invariants: [
    '围绕 `is_interrupt_resume` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推跨数据库快照。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-174 (f4c32ee)',
      url: 'https://github.com/bytedance/deer-flow/commit/f4c32eeccda98ec1b8d58077332a01cafb086441',
      change: '【T-174 首次建立】拆解 DeerFlow「任务修订号与执行状态会不会各读到一个时刻？」的固定提交实现与对照测试边界（静态核验）。',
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
