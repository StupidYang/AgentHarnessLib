import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-matrix-recovery-round-budget',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '27eeb43ed19849e1ce1d344f85a7ab3e5019b721',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'AgentTeams：历史恢复花光一轮预算后，该补几次状态读？',
  subtitle: '拆解 `worker_matrix_raw.py` 与 `test_worker_matrix_raw.py`（27eeb43 / 5b68d79）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '历史恢复花光一轮预算后，该补几次状态读？ 本轮复核默认分支改动。建议验收：分别注入准备阶段阻塞、历史超时与及时完成；共享截止时间，超时后仅获取需要的新鲜快照。',
  keyFindings: [
    '核心实现位于 `shared/lib/worker_matrix_raw.py`（`27eeb43` L7-41，符号 `UnsupportedMatrixEncryption`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_worker_matrix_raw.py`（`27eeb43` L605-641，符号 `test_raw_history_input_reads_share_round_budget`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实 Matrix 延迟。',
  ],
  sourceFiles: [
    {
      id: 't-178-ev-1',
      path: 'shared/lib/worker_matrix_raw.py',
      symbol: 'UnsupportedMatrixEncryption',
      lines: [7, 41],
      role: '实现 27eeb43（`27eeb43`）：围绕 `UnsupportedMatrixEncryption` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-178-ev-2',
      path: 'tests/test_worker_matrix_raw.py',
      symbol: 'test_raw_history_input_reads_share_round_budget',
      lines: [605, 641],
      role: '测试 27eeb43（`27eeb43`）：围绕 `test_raw_history_input_reads_share_round_budget` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-178-ev-3',
      commitSha: '5b68d7954087e89e45d164dd403e7abc0a4892fd',
      path: 'shared/lib/worker_matrix_raw.py',
      symbol: 'poll',
      lines: [362, 389],
      role: '实现 5b68d79（`5b68d79`）：围绕 `poll` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '历史恢复花光一轮预算后，该补几次状态读？',
      body: [
        '本轮复核默认分支改动。建议验收：分别注入准备阶段阻塞、历史超时与及时完成；共享截止时间，超时后仅获取需要的新鲜快照。',
        '从固定提交（`27eeb43 / 5b68d79`）源码可以看到，实现侧在 `shared/lib/worker_matrix_raw.py`（`UnsupportedMatrixEncryption`）明确收口了这一边界，并由 `tests/test_worker_matrix_raw.py` 中的 `test_raw_history_input_reads_share_round_budget` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实 Matrix 延迟。',
      ],
      evidence: ['t-178-ev-1', 't-178-ev-2', 't-178-ev-3'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `27eeb43 / 5b68d79` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实 Matrix 延迟。',
      },
    },
  ],
  verification: {
    input: '固定提交 `27eeb43 / 5b68d79` 的 `worker_matrix_raw.py` 与 `test_worker_matrix_raw.py`：本轮复核默认分支改动。建议验收：分别注入准备阶段阻塞、历史超时与及时完成；共享截止时间，超时后仅获取需要的新鲜快照。',
    assertion: '实现路径（`UnsupportedMatrixEncryption`）与对照用例（`test_raw_history_input_reads_share_round_budget`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `27eeb43 / 5b68d79` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 3 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实 Matrix 延迟。',
  },
  invariants: [
    '围绕 `UnsupportedMatrixEncryption` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实 Matrix 延迟。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-178 (27eeb43 / 5b68d79)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/27eeb43ed19849e1ce1d344f85a7ab3e5019b721',
      change: '【T-178 首次建立】拆解 AgentTeams「历史恢复花光一轮预算后，该补几次状态读？」的固定提交实现与对照测试边界（静态核验）。',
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
