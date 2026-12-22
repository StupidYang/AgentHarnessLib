import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'cognee-recall-statement-answer',
  repo: 'topoteretes/cognee',
  repoUrl: 'https://github.com/topoteretes/cognee',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: '1756e668f47461dde3d29a52e02a0a699906c95c',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Cognee：查询看着像一句陈述，Recall 还能从记忆回答而不是只说收到吗？',
  subtitle: '拆解 `session_aware_completion.py` 与 `test_session_context_turn_flow.py`（1756e66）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '查询看着像一句陈述，Recall 还能从记忆回答而不是只说收到吗？ 本轮固定提交复核的行为变化。以关键词或陈述输入分别跑顺序与并发检索；核答案、证据和反馈记录分开，不把检索等同写入。',
  keyFindings: [
    '核心实现位于 `cognee/modules/retrieval/session_aware_completion.py`（`1756e66` L1-76，符号 `_eligible_retriever_types`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `cognee/tests/integration/infrastructure/session/test_session_context_turn_flow.py`（`1756e66` L1-57，符号 `sql_adapter`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-130-ev-1',
      path: 'cognee/modules/retrieval/session_aware_completion.py',
      symbol: '_eligible_retriever_types',
      lines: [1, 76],
      role: '实现 1756e66（`1756e66`）：围绕 `_eligible_retriever_types` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-130-ev-2',
      path: 'cognee/tests/integration/infrastructure/session/test_session_context_turn_flow.py',
      symbol: 'sql_adapter',
      lines: [1, 57],
      role: '测试（`1756e66`）：围绕 `sql_adapter` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '查询看着像一句陈述，Recall 还能从记忆回答而不是只说收到吗？',
      body: [
        '本轮固定提交复核的行为变化。以关键词或陈述输入分别跑顺序与并发检索；核答案、证据和反馈记录分开，不把检索等同写入。',
        '从固定提交（`1756e66`）源码可以看到，实现侧在 `cognee/modules/retrieval/session_aware_completion.py`（`_eligible_retriever_types`）明确收口了这一边界，并由 `cognee/tests/integration/infrastructure/session/test_session_context_turn_flow.py` 中的 `sql_adapter` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-130-ev-1', 't-130-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `1756e66` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `1756e66` 的 `session_aware_completion.py` 与 `test_session_context_turn_flow.py`：本轮固定提交复核的行为变化。以关键词或陈述输入分别跑顺序与并发检索；核答案、证据和反馈记录分开，不把检索等同写入。',
    assertion: '实现路径（`_eligible_retriever_types`）与对照用例（`sql_adapter`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `1756e66` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_eligible_retriever_types` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-130 (1756e66)',
      url: 'https://github.com/topoteretes/cognee/commit/1756e668f47461dde3d29a52e02a0a699906c95c',
      change: '【T-130 首次建立】拆解 Cognee「查询看着像一句陈述，Recall 还能从记忆回答而不是只说收到吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
