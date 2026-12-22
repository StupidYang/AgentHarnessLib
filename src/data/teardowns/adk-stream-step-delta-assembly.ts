import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-stream-step-delta-assembly',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '3e0b74184f9de159b3af6ae5d4826f0f063c5d1e',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK：流式多步文本怎样合回最终答复，既不串也不漏？',
  subtitle: '拆解 `interactions_utils.py` 与 `test_interactions_utils.py`（3e0b741）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '流式多步文本怎样合回最终答复，既不串也不漏？ 本轮复核默认分支改动。建议验收：交错多个步骤、分块文本和最终事件，核只在同一步内拼接。',
  keyFindings: [
    '核心实现位于 `src/google/adk/models/interactions_utils.py`（`3e0b741` L1040-1075，符号 `_append_text_part`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/models/test_interactions_utils.py`（`3e0b741` L3051-3079，符号 `test_final_event_merges_text_deltas_within_step_without_mutating_partials`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实网络传输。',
  ],
  sourceFiles: [
    {
      id: 't-241-ev-1',
      path: 'src/google/adk/models/interactions_utils.py',
      symbol: '_append_text_part',
      lines: [1040, 1075],
      role: '实现 3e0b741（`3e0b741`）：围绕 `_append_text_part` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-241-ev-2',
      path: 'tests/unittests/models/test_interactions_utils.py',
      symbol: 'test_final_event_merges_text_deltas_within_step_without_mutating_partials',
      lines: [3051, 3079],
      role: '测试 3e0b741（`3e0b741`）：围绕 `test_final_event_merges_text_deltas_within_step_without_mutating_partials` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '流式多步文本怎样合回最终答复，既不串也不漏？',
      body: [
        '本轮复核默认分支改动。建议验收：交错多个步骤、分块文本和最终事件，核只在同一步内拼接。',
        '从固定提交（`3e0b741`）源码可以看到，实现侧在 `src/google/adk/models/interactions_utils.py`（`_append_text_part`）明确收口了这一边界，并由 `tests/unittests/models/test_interactions_utils.py` 中的 `test_final_event_merges_text_deltas_within_step_without_mutating_partials` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实网络传输。',
      ],
      evidence: ['t-241-ev-1', 't-241-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `3e0b741` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实网络传输。',
      },
    },
  ],
  verification: {
    input: '固定提交 `3e0b741` 的 `interactions_utils.py` 与 `test_interactions_utils.py`：本轮复核默认分支改动。建议验收：交错多个步骤、分块文本和最终事件，核只在同一步内拼接。',
    assertion: '实现路径（`_append_text_part`）与对照用例（`test_final_event_merges_text_deltas_within_step_without_mutating_partials`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `3e0b741` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实网络传输。',
  },
  invariants: [
    '围绕 `_append_text_part` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实网络传输。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-241 (3e0b741)',
      url: 'https://github.com/google/adk-python/commit/3e0b74184f9de159b3af6ae5d4826f0f063c5d1e',
      change: '【T-241 首次建立】拆解 Google ADK「流式多步文本怎样合回最终答复，既不串也不漏？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
