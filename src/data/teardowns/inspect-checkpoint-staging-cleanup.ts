import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-checkpoint-staging-cleanup',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '5b51f04b8877bb0af72352d811fa39dfef5c2c67',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Inspect AI：样本已结束，检查点临时目录为什么要单独清理？',
  subtitle: '拆解 `staging_dir.py` 与 `test_checkpointer.py`（5b51f04）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '样本已结束，检查点临时目录为什么要单独清理？ 本轮复核默认分支改动。建议验收：比较运行中尚需复用和样本完成路径，核仅后者回收暂存目录。',
  keyFindings: [
    '核心实现位于 `src/inspect_ai/util/_checkpoint/_layout/staging_dir.py`（`5b51f04` L16-69，符号 `is_remote_destination`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/checkpoint/test_checkpointer.py`（`5b51f04` L2872-2901，符号 `_patch_staging_cache_dir`），覆盖最小验收条件与关键反例。',
    '适用边界：不测远端对象生命周期。',
  ],
  sourceFiles: [
    {
      id: 't-229-ev-1',
      path: 'src/inspect_ai/util/_checkpoint/_layout/staging_dir.py',
      symbol: 'is_remote_destination',
      lines: [16, 69],
      role: '实现 5b51f04（`5b51f04`）：围绕 `is_remote_destination` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-229-ev-2',
      path: 'tests/checkpoint/test_checkpointer.py',
      symbol: '_patch_staging_cache_dir',
      lines: [2872, 2901],
      role: '测试 5b51f04（`5b51f04`）：围绕 `_patch_staging_cache_dir` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '样本已结束，检查点临时目录为什么要单独清理？',
      body: [
        '本轮复核默认分支改动。建议验收：比较运行中尚需复用和样本完成路径，核仅后者回收暂存目录。',
        '从固定提交（`5b51f04`）源码可以看到，实现侧在 `src/inspect_ai/util/_checkpoint/_layout/staging_dir.py`（`is_remote_destination`）明确收口了这一边界，并由 `tests/checkpoint/test_checkpointer.py` 中的 `_patch_staging_cache_dir` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测远端对象生命周期。',
      ],
      evidence: ['t-229-ev-1', 't-229-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `5b51f04` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测远端对象生命周期。',
      },
    },
  ],
  verification: {
    input: '固定提交 `5b51f04` 的 `staging_dir.py` 与 `test_checkpointer.py`：本轮复核默认分支改动。建议验收：比较运行中尚需复用和样本完成路径，核仅后者回收暂存目录。',
    assertion: '实现路径（`is_remote_destination`）与对照用例（`_patch_staging_cache_dir`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `5b51f04` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测远端对象生命周期。',
  },
  invariants: [
    '围绕 `is_remote_destination` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测远端对象生命周期。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-229 (5b51f04)',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/5b51f04b8877bb0af72352d811fa39dfef5c2c67',
      change: '【T-229 首次建立】拆解 Inspect AI「样本已结束，检查点临时目录为什么要单独清理？」的固定提交实现与对照测试边界（静态核验）。',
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
