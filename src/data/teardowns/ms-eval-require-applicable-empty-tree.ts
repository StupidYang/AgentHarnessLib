import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'ms-eval-require-applicable-empty-tree',
  repo: 'microsoft/agent-framework',
  repoUrl: 'https://github.com/microsoft/agent-framework',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '9d9196c6542fc07087f90c9a5460078298ae6761',
  analyzedDate: '2026.12',
  sortOrder: 20261231,
  title: '评估没有跑出分数，发布门禁应该怎么判',
  subtitle: 'Microsoft Agent Framework 的评估维度适用性',
  domain: '评测与训练',
  mechanisms: ['评分规则', '结果校验'],
  scenarios: ['评测结果失真'],
  difficulty: '入门',
  readMinutes: 4,
  oneLiner: '评分树里可能有高分，却没有门禁要求的评分器或必测维度。严格模式把缺少评估证据单独作为失败。',
  keyFindings: ['严格模式在每个样本内查询指定评分器与适用维度，其他高分不补位。', '整个结果树为空与根节点空但子节点有有效样本，给出不同结果。'],
  sourceFiles: [
    {
      id: 'gate',
      path: 'python/packages/core/agent_framework/_evaluation.py',
      symbol: 'assert_dimension_score_at_least',
      lines: [562, 641],
      role: '递归判定低分、缺项和空树',
    },
    {
      id: 'matrix',
      path: 'python/packages/core/tests/core/test_local_eval.py',
      symbol: 'test_require_applicable_raises_when_filtered_evaluator_missing',
      lines: [1223, 1307],
      role: '指定评分器、空树和嵌套合格对照',
    },
  ],
  sections: [
    {
      heading: '整体 0.9 分能替代指定评分器的证据吗？',
      body: [
        'CI 规则要求 `policy` 评分器对每个样本给清晰度至少 3 分。结果里只有较宽松的另一个评分器给了 4 分。指定 evaluator 后这个分数不会参加门槛判定，`require_applicable=True` 令该样本进入 `missing_items`。适用却没填数字或低于最低分时，进入 `offenders`。',
        '默认跳过不适用项，适合本来就只有一部分样本应测的维度。要求每个样本覆盖某个维度时才将严格模式用于对应样本集合。',
      ],
      evidence: ['gate', 'matrix'],
    },
    {
      heading: '根节点空还要继续看子评估树',
      body: [
        '评估报告可能把各批结果挂成子树。检查递归进入 `sub_results` 并累计是否实际遇到过样本。所有层均空时严格模式报告 `No items` 或调用者传来的定制信息。根为空但子树含具有合格分的样本时按该样本评分。',
        '在流水线结果里保留低分、缺适用评分和无样本三类消息，负责人能决定是调整 Agent、修评估配置，还是补跑缺失任务。',
      ],
      evidence: ['gate', 'matrix'],
    },
  ],
  verification: {
    input: '仅有其他评估器高分；整棵树空；根空且子节点有适用的 4 分维度。',
    assertion: '严格检查分别报告缺适用、无样本和通过；低分独立于证据缺失。',
    result: 'Python 3.12.3 下直接取出 9d9196c6 的 `assert_dimension_score_at_least`，用轻量结果对象替代框架类型，9 个断言均通过。覆盖刚好达标、跳过不适用项、嵌套合格、两类空树、自定义报错、评分器不符、低分和空分。',
    limit: '实验只运行了门槛函数，异常类型也用了替身。上游测试只静读，未启动评估模型或发布流水线。',
  },
  invariants: ['严格模式必须在结果树中获得所需评分器的适用证据。'],
  engineeringChecklist: ['针对一个发布门槛分别提交低分、无指定评分器、空结果和嵌套合格样本。', '失败理由保留低分与覆盖缺失，便于归到模型或评估基础设施。'],
};

export default teardown;
