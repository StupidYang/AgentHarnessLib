import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-eval-replay-confirmation-user-message',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '31bbccc819d58ffb43cdbd1cda1a3acb0cc60889',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK：评测回放里有工具确认，用户原话怎么不被确认消息替换？',
  subtitle: '拆解 `evaluation_generator.py` 与 `test_evaluation_generator.py`（31bbccc）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '评测回放里有工具确认，用户原话怎么不被确认消息替换？ 本轮复核默认分支改动。建议验收：一轮放原始问题和工具确认事件，确认后回放检查原话保留。',
  keyFindings: [
    '核心实现位于 `src/google/adk/evaluation/evaluation_generator.py`（`31bbccc` L115-143，符号 `_has_only_function_responses`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/evaluation/test_evaluation_generator.py`（`31bbccc` L2178-2206，符号 `_confirmation_session_events`），覆盖最小验收条件与关键反例。',
    '适用边界：不测评测模型质量。',
  ],
  sourceFiles: [
    {
      id: 't-270-ev-1',
      path: 'src/google/adk/evaluation/evaluation_generator.py',
      symbol: '_has_only_function_responses',
      lines: [115, 143],
      role: '实现 31bbccc（`31bbccc`）：围绕 `_has_only_function_responses` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-270-ev-2',
      path: 'tests/unittests/evaluation/test_evaluation_generator.py',
      symbol: '_confirmation_session_events',
      lines: [2178, 2206],
      role: '测试 31bbccc（`31bbccc`）：围绕 `_confirmation_session_events` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '评测回放里有工具确认，用户原话怎么不被确认消息替换？',
      body: [
        '本轮复核默认分支改动。建议验收：一轮放原始问题和工具确认事件，确认后回放检查原话保留。',
        '从固定提交（`31bbccc`）源码可以看到，实现侧在 `src/google/adk/evaluation/evaluation_generator.py`（`_has_only_function_responses`）明确收口了这一边界，并由 `tests/unittests/evaluation/test_evaluation_generator.py` 中的 `_confirmation_session_events` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测评测模型质量。',
      ],
      evidence: ['t-270-ev-1', 't-270-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `31bbccc` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测评测模型质量。',
      },
    },
  ],
  verification: {
    input: '固定提交 `31bbccc` 的 `evaluation_generator.py` 与 `test_evaluation_generator.py`：本轮复核默认分支改动。建议验收：一轮放原始问题和工具确认事件，确认后回放检查原话保留。',
    assertion: '实现路径（`_has_only_function_responses`）与对照用例（`_confirmation_session_events`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `31bbccc` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测评测模型质量。',
  },
  invariants: [
    '围绕 `_has_only_function_responses` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测评测模型质量。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-270 (31bbccc)',
      url: 'https://github.com/google/adk-python/commit/31bbccc819d58ffb43cdbd1cda1a3acb0cc60889',
      change: '【T-270 首次建立】拆解 Google ADK「评测回放里有工具确认，用户原话怎么不被确认消息替换？」的固定提交实现与对照测试边界（静态核验）。',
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
