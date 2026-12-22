import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-retry-error-budgets',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '28da2f67733eb96a18d40f5b98328e97316d1253',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Inspect AI：限流与瞬态失败为什么要用不同重试预算？',
  subtitle: '拆解 `_retry.py` 与 `test_retry.py`（28da2f6）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '限流与瞬态失败为什么要用不同重试预算？ 本轮合入的行为变化。假模型依次返回 429、500 和成功，分别核对瞬态计数与总上限；对照仅限流，以及重试耗尽，不模拟生产供应商。',
  keyFindings: [
    '核心实现位于 `src/inspect_ai/model/_retry.py`（`28da2f6` L1-59，符号 `ModelRetryConfig`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/_util/test_retry.py`（`28da2f6` L1-69，符号 `test_model_retry_limits`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-103-ev-1',
      path: 'src/inspect_ai/model/_retry.py',
      symbol: 'ModelRetryConfig',
      lines: [1, 59],
      role: '实现 28da2f6（`28da2f6`）：围绕 `ModelRetryConfig` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-103-ev-2',
      path: 'tests/_util/test_retry.py',
      symbol: 'test_model_retry_limits',
      lines: [1, 69],
      role: '测试（`28da2f6`）：围绕 `test_model_retry_limits` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '限流与瞬态失败为什么要用不同重试预算？',
      body: [
        '本轮合入的行为变化。假模型依次返回 429、500 和成功，分别核对瞬态计数与总上限；对照仅限流，以及重试耗尽，不模拟生产供应商。',
        '从固定提交（`28da2f6`）源码可以看到，实现侧在 `src/inspect_ai/model/_retry.py`（`ModelRetryConfig`）明确收口了这一边界，并由 `tests/_util/test_retry.py` 中的 `test_model_retry_limits` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-103-ev-1', 't-103-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `28da2f6` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `28da2f6` 的 `_retry.py` 与 `test_retry.py`：本轮合入的行为变化。假模型依次返回 429、500 和成功，分别核对瞬态计数与总上限；对照仅限流，以及重试耗尽，不模拟生产供应商。',
    assertion: '实现路径（`ModelRetryConfig`）与对照用例（`test_model_retry_limits`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `28da2f6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `ModelRetryConfig` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-103 (28da2f6)',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/28da2f67733eb96a18d40f5b98328e97316d1253',
      change: '【T-103 首次建立】拆解 Inspect AI「限流与瞬态失败为什么要用不同重试预算？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
