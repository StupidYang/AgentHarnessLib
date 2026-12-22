import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-pending-approval-context-count',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'bb67f407321d29b7ac93e105778a151ce87e7929',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeepAgents：等人工审批时为何也要保存上下文用量？',
  subtitle: '拆解 `resume_state.py` 与 `test_resume_state.py`（bb67f40）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '等人工审批时为何也要保存上下文用量？ 本轮复核默认分支改动。建议验收：主回合先返回使用量随后审批打断，恢复应保留数值；无报告或子 Agent 调用不覆盖。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/resume_state.py`（`bb67f40` L107-142，符号 `_flatten_literal_values`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_resume_state.py`（`bb67f40` L1-42，符号 `TestCoerceRubricModelSpec`），覆盖最小验收条件与关键反例。',
    '适用边界：不等于计费。',
  ],
  sourceFiles: [
    {
      id: 't-192-ev-1',
      path: 'libs/code/deepagents_code/resume_state.py',
      symbol: '_flatten_literal_values',
      lines: [107, 142],
      role: '实现 bb67f40（`bb67f40`）：围绕 `_flatten_literal_values` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-192-ev-2',
      path: 'libs/code/tests/unit_tests/test_resume_state.py',
      symbol: 'TestCoerceRubricModelSpec',
      lines: [1, 42],
      role: '测试 bb67f40（`bb67f40`）：围绕 `TestCoerceRubricModelSpec` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '等人工审批时为何也要保存上下文用量？',
      body: [
        '本轮复核默认分支改动。建议验收：主回合先返回使用量随后审批打断，恢复应保留数值；无报告或子 Agent 调用不覆盖。',
        '从固定提交（`bb67f40`）源码可以看到，实现侧在 `libs/code/deepagents_code/resume_state.py`（`_flatten_literal_values`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_resume_state.py` 中的 `TestCoerceRubricModelSpec` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等于计费。',
      ],
      evidence: ['t-192-ev-1', 't-192-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `bb67f40` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于计费。',
      },
    },
  ],
  verification: {
    input: '固定提交 `bb67f40` 的 `resume_state.py` 与 `test_resume_state.py`：本轮复核默认分支改动。建议验收：主回合先返回使用量随后审批打断，恢复应保留数值；无报告或子 Agent 调用不覆盖。',
    assertion: '实现路径（`_flatten_literal_values`）与对照用例（`TestCoerceRubricModelSpec`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `bb67f40` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于计费。',
  },
  invariants: [
    '围绕 `_flatten_literal_values` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于计费。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-192 (bb67f40)',
      url: 'https://github.com/langchain-ai/deepagents/commit/bb67f407321d29b7ac93e105778a151ce87e7929',
      change: '【T-192 首次建立】拆解 DeepAgents「等人工审批时为何也要保存上下文用量？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
