import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-talon-scheduled-receipt-dedup',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'ccefd4bf16aec4c1b0aa89309d72eb021ad6727e',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeepAgents：计划任务重唤醒为什么只能发一份回执？',
  subtitle: '拆解 `host.py` 与 `test_planner_wakes.py`（ccefd4b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '计划任务重唤醒为什么只能发一份回执？ 本轮复核默认分支改动。建议验收：重复来源唤醒同一计划任务，对照末次有效唤醒，核回执只发一次且交回原路由。',
  keyFindings: [
    '核心实现位于 `libs/talon/deepagents_talon/host.py`（`ccefd4b` L2272-2300，符号 `_scheduled_planner_binding`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/talon/tests/unit_tests/test_planner_wakes.py`（`ccefd4b` L343-371，符号 `test_one_shot_reuses_only_matching_recurring_coverage`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证外部消息端去重。',
  ],
  sourceFiles: [
    {
      id: 't-267-ev-1',
      path: 'libs/talon/deepagents_talon/host.py',
      symbol: '_scheduled_planner_binding',
      lines: [2272, 2300],
      role: '实现 ccefd4b（`ccefd4b`）：围绕 `_scheduled_planner_binding` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-267-ev-2',
      path: 'libs/talon/tests/unit_tests/test_planner_wakes.py',
      symbol: 'test_one_shot_reuses_only_matching_recurring_coverage',
      lines: [343, 371],
      role: '测试 ccefd4b（`ccefd4b`）：围绕 `test_one_shot_reuses_only_matching_recurring_coverage` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '计划任务重唤醒为什么只能发一份回执？',
      body: [
        '本轮复核默认分支改动。建议验收：重复来源唤醒同一计划任务，对照末次有效唤醒，核回执只发一次且交回原路由。',
        '从固定提交（`ccefd4b`）源码可以看到，实现侧在 `libs/talon/deepagents_talon/host.py`（`_scheduled_planner_binding`）明确收口了这一边界，并由 `libs/talon/tests/unit_tests/test_planner_wakes.py` 中的 `test_one_shot_reuses_only_matching_recurring_coverage` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证外部消息端去重。',
      ],
      evidence: ['t-267-ev-1', 't-267-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `ccefd4b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证外部消息端去重。',
      },
    },
  ],
  verification: {
    input: '固定提交 `ccefd4b` 的 `host.py` 与 `test_planner_wakes.py`：本轮复核默认分支改动。建议验收：重复来源唤醒同一计划任务，对照末次有效唤醒，核回执只发一次且交回原路由。',
    assertion: '实现路径（`_scheduled_planner_binding`）与对照用例（`test_one_shot_reuses_only_matching_recurring_coverage`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `ccefd4b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证外部消息端去重。',
  },
  invariants: [
    '围绕 `_scheduled_planner_binding` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证外部消息端去重。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-267 (ccefd4b)',
      url: 'https://github.com/langchain-ai/deepagents/commit/ccefd4bf16aec4c1b0aa89309d72eb021ad6727e',
      change: '【T-267 首次建立】拆解 DeepAgents「计划任务重唤醒为什么只能发一份回执？」的固定提交实现与对照测试边界（静态核验）。',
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
