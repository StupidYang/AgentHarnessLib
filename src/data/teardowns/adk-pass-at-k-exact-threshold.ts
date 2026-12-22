import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-pass-at-k-exact-threshold',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '4219cf346c9e643bd0da2eb0870bf1dca87c6bae',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK：分数刚好达到 pass@k 阈值，为什么也应通过？',
  subtitle: '拆解 `_multi_run_aggregation_methods.py` 与 `test_eval_case_result_multi_run_aggregator.py`（4219cf3）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '分数刚好达到 pass@k 阈值，为什么也应通过？ 本轮复核默认分支改动。建议验收：给等于、略低和略高的合成分数，核包含等号且保持临界统计。',
  keyFindings: [
    '核心实现位于 `src/google/adk/evaluation/_multi_run_aggregation_methods.py`（`4219cf3` L239-271，符号 `pass_hat_k`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/evaluation/test_eval_case_result_multi_run_aggregator.py`（`4219cf3` L1913-1941，符号 `test_pass_at_one_meets_one_in_five_threshold`），覆盖最小验收条件与关键反例。',
    '适用边界：不评价模型能力。',
  ],
  sourceFiles: [
    {
      id: 't-239-ev-1',
      path: 'src/google/adk/evaluation/_multi_run_aggregation_methods.py',
      symbol: 'pass_hat_k',
      lines: [239, 271],
      role: '实现 4219cf3（`4219cf3`）：围绕 `pass_hat_k` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-239-ev-2',
      path: 'tests/unittests/evaluation/test_eval_case_result_multi_run_aggregator.py',
      symbol: 'test_pass_at_one_meets_one_in_five_threshold',
      lines: [1913, 1941],
      role: '测试 4219cf3（`4219cf3`）：围绕 `test_pass_at_one_meets_one_in_five_threshold` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '分数刚好达到 pass@k 阈值，为什么也应通过？',
      body: [
        '本轮复核默认分支改动。建议验收：给等于、略低和略高的合成分数，核包含等号且保持临界统计。',
        '从固定提交（`4219cf3`）源码可以看到，实现侧在 `src/google/adk/evaluation/_multi_run_aggregation_methods.py`（`pass_hat_k`）明确收口了这一边界，并由 `tests/unittests/evaluation/test_eval_case_result_multi_run_aggregator.py` 中的 `test_pass_at_one_meets_one_in_five_threshold` 提供确定性对照测试。在工程落地时务必注意其适用范围：不评价模型能力。',
      ],
      evidence: ['t-239-ev-1', 't-239-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `4219cf3` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不评价模型能力。',
      },
    },
  ],
  verification: {
    input: '固定提交 `4219cf3` 的 `_multi_run_aggregation_methods.py` 与 `test_eval_case_result_multi_run_aggregator.py`：本轮复核默认分支改动。建议验收：给等于、略低和略高的合成分数，核包含等号且保持临界统计。',
    assertion: '实现路径（`pass_hat_k`）与对照用例（`test_pass_at_one_meets_one_in_five_threshold`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `4219cf3` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不评价模型能力。',
  },
  invariants: [
    '围绕 `pass_hat_k` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不评价模型能力。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-239 (4219cf3)',
      url: 'https://github.com/google/adk-python/commit/4219cf346c9e643bd0da2eb0870bf1dca87c6bae',
      change: '【T-239 首次建立】拆解 Google ADK「分数刚好达到 pass@k 阈值，为什么也应通过？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
