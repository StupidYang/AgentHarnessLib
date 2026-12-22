import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-goal-round-identity',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '216d8e720bc9546a93614e9a34be62657dc30aeb',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Hermes：两轮目标标题一样，迟到的保存请求会不会改错轮？',
  subtitle: '拆解 `session_control_actions.py` 与 `test_session_control_subgoal_guard.py`（216d8e7）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '两轮目标标题一样，迟到的保存请求会不会改错轮？ 本轮复核默认分支改动。建议验收：删除后重建同名目标，给前轮和当前轮各发保存，核拒绝失效请求。',
  keyFindings: [
    '核心实现位于 `gateway/session_control_actions.py`（`216d8e7` L24-52，符号 `_created_at_ok`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/gateway/test_session_control_subgoal_guard.py`（`216d8e7` L28-51，符号 `test_a_same_title_goal_set_again_is_another_round`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推旧客户端无身份字段路径。',
  ],
  sourceFiles: [
    {
      id: 't-262-ev-1',
      path: 'gateway/session_control_actions.py',
      symbol: '_created_at_ok',
      lines: [24, 52],
      role: '实现 216d8e7（`216d8e7`）：围绕 `_created_at_ok` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-262-ev-2',
      path: 'tests/gateway/test_session_control_subgoal_guard.py',
      symbol: 'test_a_same_title_goal_set_again_is_another_round',
      lines: [28, 51],
      role: '测试 216d8e7（`216d8e7`）：围绕 `test_a_same_title_goal_set_again_is_another_round` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '两轮目标标题一样，迟到的保存请求会不会改错轮？',
      body: [
        '本轮复核默认分支改动。建议验收：删除后重建同名目标，给前轮和当前轮各发保存，核拒绝失效请求。',
        '从固定提交（`216d8e7`）源码可以看到，实现侧在 `gateway/session_control_actions.py`（`_created_at_ok`）明确收口了这一边界，并由 `tests/gateway/test_session_control_subgoal_guard.py` 中的 `test_a_same_title_goal_set_again_is_another_round` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推旧客户端无身份字段路径。',
      ],
      evidence: ['t-262-ev-1', 't-262-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `216d8e7` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推旧客户端无身份字段路径。',
      },
    },
  ],
  verification: {
    input: '固定提交 `216d8e7` 的 `session_control_actions.py` 与 `test_session_control_subgoal_guard.py`：本轮复核默认分支改动。建议验收：删除后重建同名目标，给前轮和当前轮各发保存，核拒绝失效请求。',
    assertion: '实现路径（`_created_at_ok`）与对照用例（`test_a_same_title_goal_set_again_is_another_round`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `216d8e7` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推旧客户端无身份字段路径。',
  },
  invariants: [
    '围绕 `_created_at_ok` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推旧客户端无身份字段路径。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-262 (216d8e7)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/216d8e720bc9546a93614e9a34be62657dc30aeb',
      change: '【T-262 首次建立】拆解 Hermes「两轮目标标题一样，迟到的保存请求会不会改错轮？」的固定提交实现与对照测试边界（静态核验）。',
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
