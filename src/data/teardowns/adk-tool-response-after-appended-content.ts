import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-tool-response-after-appended-content',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '369dfd3be7a0bcbf4f1065329cf3244bcceebc5d',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK：工具结果后追加其他内容，模型还能找到本调用的响应吗？',
  subtitle: '拆解 `_function_response_utils.py` 与 `test_fallback_model.py`（369dfd3）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '工具结果后追加其他内容，模型还能找到本调用的响应吗？ 本轮复核默认分支改动。建议验收：构造先响应再附加内容及另一工具并行结果，检查按调用匹配不盲取末项。',
  keyFindings: [
    '核心实现位于 `src/google/adk/tools/_function_response_utils.py`（`369dfd3` L1-40，符号 `responses`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/models/test_fallback_model.py`（`369dfd3` L1005-1034，符号 `test_rollback_preserves_tool_appended_content_identity`），覆盖最小验收条件与关键反例。',
    '适用边界：不外推任意旧日志。',
  ],
  sourceFiles: [
    {
      id: 't-242-ev-1',
      path: 'src/google/adk/tools/_function_response_utils.py',
      symbol: 'responses',
      lines: [1, 40],
      role: '实现 369dfd3（`369dfd3`）：围绕 `responses` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-242-ev-2',
      path: 'tests/unittests/models/test_fallback_model.py',
      symbol: 'test_rollback_preserves_tool_appended_content_identity',
      lines: [1005, 1034],
      role: '测试 369dfd3（`369dfd3`）：围绕 `test_rollback_preserves_tool_appended_content_identity` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '工具结果后追加其他内容，模型还能找到本调用的响应吗？',
      body: [
        '本轮复核默认分支改动。建议验收：构造先响应再附加内容及另一工具并行结果，检查按调用匹配不盲取末项。',
        '从固定提交（`369dfd3`）源码可以看到，实现侧在 `src/google/adk/tools/_function_response_utils.py`（`responses`）明确收口了这一边界，并由 `tests/unittests/models/test_fallback_model.py` 中的 `test_rollback_preserves_tool_appended_content_identity` 提供确定性对照测试。在工程落地时务必注意其适用范围：不外推任意旧日志。',
      ],
      evidence: ['t-242-ev-1', 't-242-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `369dfd3` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不外推任意旧日志。',
      },
    },
  ],
  verification: {
    input: '固定提交 `369dfd3` 的 `_function_response_utils.py` 与 `test_fallback_model.py`：本轮复核默认分支改动。建议验收：构造先响应再附加内容及另一工具并行结果，检查按调用匹配不盲取末项。',
    assertion: '实现路径（`responses`）与对照用例（`test_rollback_preserves_tool_appended_content_identity`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `369dfd3` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不外推任意旧日志。',
  },
  invariants: [
    '围绕 `responses` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不外推任意旧日志。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-242 (369dfd3)',
      url: 'https://github.com/google/adk-python/commit/369dfd3be7a0bcbf4f1065329cf3244bcceebc5d',
      change: '【T-242 首次建立】拆解 Google ADK「工具结果后追加其他内容，模型还能找到本调用的响应吗？」的固定提交实现与对照测试边界（静态核验）。',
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
