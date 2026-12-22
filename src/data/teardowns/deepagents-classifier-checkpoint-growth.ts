import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-classifier-checkpoint-growth',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b087ba24250e7ccda578f3d0db4624b42e3e3807',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeepAgents：分类历史为什么不该完整复制到每个检查点？',
  subtitle: '拆解 `auto_mode.py` 与 `test_auto_mode.py`（b087ba2）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '分类历史为什么不该完整复制到每个检查点？ 本轮复核默认分支改动。建议验收：制造连续工具审批和恢复，核新的检查点只保留恢复所需信息且历史不成倍膨胀。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/auto_mode.py`（`b087ba2` L53-118，符号 `_is_classifier_context_overflow`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_auto_mode.py`（`b087ba2` L650-678，符号 `_history`），覆盖最小验收条件与关键反例。',
    '适用边界：不声明量化生产收益。',
  ],
  sourceFiles: [
    {
      id: 't-266-ev-1',
      path: 'libs/code/deepagents_code/auto_mode.py',
      symbol: '_is_classifier_context_overflow',
      lines: [53, 118],
      role: '实现 b087ba2（`b087ba2`）：围绕 `_is_classifier_context_overflow` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-266-ev-2',
      path: 'libs/code/tests/unit_tests/test_auto_mode.py',
      symbol: '_history',
      lines: [650, 678],
      role: '测试 b087ba2（`b087ba2`）：围绕 `_history` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '分类历史为什么不该完整复制到每个检查点？',
      body: [
        '本轮复核默认分支改动。建议验收：制造连续工具审批和恢复，核新的检查点只保留恢复所需信息且历史不成倍膨胀。',
        '从固定提交（`b087ba2`）源码可以看到，实现侧在 `libs/code/deepagents_code/auto_mode.py`（`_is_classifier_context_overflow`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_auto_mode.py` 中的 `_history` 提供确定性对照测试。在工程落地时务必注意其适用范围：不声明量化生产收益。',
      ],
      evidence: ['t-266-ev-1', 't-266-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b087ba2` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不声明量化生产收益。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b087ba2` 的 `auto_mode.py` 与 `test_auto_mode.py`：本轮复核默认分支改动。建议验收：制造连续工具审批和恢复，核新的检查点只保留恢复所需信息且历史不成倍膨胀。',
    assertion: '实现路径（`_is_classifier_context_overflow`）与对照用例（`_history`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b087ba2` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不声明量化生产收益。',
  },
  invariants: [
    '围绕 `_is_classifier_context_overflow` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不声明量化生产收益。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-266 (b087ba2)',
      url: 'https://github.com/langchain-ai/deepagents/commit/b087ba24250e7ccda578f3d0db4624b42e3e3807',
      change: '【T-266 首次建立】拆解 DeepAgents「分类历史为什么不该完整复制到每个检查点？」的固定提交实现与对照测试边界（静态核验）。',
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
