import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-inbox-with-slow-read-receipts',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '1d1335b0ce99394ba9a21e4195956fe6a8923b5c',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'AgentTeams：已读回执发送很慢，为什么不能挡新任务入箱？',
  subtitle: '拆解 `worker_matrix_state.py` 与 `test_worker_matrix_state.py`（1d1335b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '已读回执发送很慢，为什么不能挡新任务入箱？ 本轮复核默认分支改动。建议验收：阻塞回执回路并送两批输入，先验证持久化入箱继续，再放行回执。',
  keyFindings: [
    '核心实现位于 `shared/lib/worker_matrix_state.py`（`1d1335b` L122-154，符号 `accept`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_worker_matrix_state.py`（`1d1335b` L323-353，符号 `test_slow_read_receipts_do_not_hold_up_new_inbox_commits`），覆盖最小验收条件与关键反例。',
    '适用边界：不证明对端用户已读。',
  ],
  sourceFiles: [
    {
      id: 't-179-ev-1',
      path: 'shared/lib/worker_matrix_state.py',
      symbol: 'accept',
      lines: [122, 154],
      role: '实现 1d1335b（`1d1335b`）：围绕 `accept` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-179-ev-2',
      path: 'tests/test_worker_matrix_state.py',
      symbol: 'test_slow_read_receipts_do_not_hold_up_new_inbox_commits',
      lines: [323, 353],
      role: '测试 1d1335b（`1d1335b`）：围绕 `test_slow_read_receipts_do_not_hold_up_new_inbox_commits` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '已读回执发送很慢，为什么不能挡新任务入箱？',
      body: [
        '本轮复核默认分支改动。建议验收：阻塞回执回路并送两批输入，先验证持久化入箱继续，再放行回执。',
        '从固定提交（`1d1335b`）源码可以看到，实现侧在 `shared/lib/worker_matrix_state.py`（`accept`）明确收口了这一边界，并由 `tests/test_worker_matrix_state.py` 中的 `test_slow_read_receipts_do_not_hold_up_new_inbox_commits` 提供确定性对照测试。在工程落地时务必注意其适用范围：不证明对端用户已读。',
      ],
      evidence: ['t-179-ev-1', 't-179-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `1d1335b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不证明对端用户已读。',
      },
    },
  ],
  verification: {
    input: '固定提交 `1d1335b` 的 `worker_matrix_state.py` 与 `test_worker_matrix_state.py`：本轮复核默认分支改动。建议验收：阻塞回执回路并送两批输入，先验证持久化入箱继续，再放行回执。',
    assertion: '实现路径（`accept`）与对照用例（`test_slow_read_receipts_do_not_hold_up_new_inbox_commits`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `1d1335b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不证明对端用户已读。',
  },
  invariants: [
    '围绕 `accept` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不证明对端用户已读。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-179 (1d1335b)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/1d1335b0ce99394ba9a21e4195956fe6a8923b5c',
      change: '【T-179 首次建立】拆解 AgentTeams「已读回执发送很慢，为什么不能挡新任务入箱？」的固定提交实现与对照测试边界（静态核验）。',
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
