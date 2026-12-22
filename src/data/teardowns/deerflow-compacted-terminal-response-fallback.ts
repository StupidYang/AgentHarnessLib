import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-compacted-terminal-response-fallback',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: 'ad085996aec19ea479788cc48422e2905ab8dc6f',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow：历史卡片已压缩时，回合终态还有可用的回复吗？',
  subtitle: '拆解 `terminal_response_middleware.py` 与 `test_terminal_response_middleware.py`（ad08599）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '历史卡片已压缩时，回合终态还有可用的回复吗？ 本轮复核默认分支改动。建议验收：压缩带卡片的旧回合再给终止结果，核兜底输出顺序及普通返回对照。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/agents/middlewares/terminal_response_middleware.py`（`ad08599` L6-43，符号 `_tool_result_in_current_turn`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_terminal_response_middleware.py`（`ad08599` L149-205，符号 `test_hidden_human_input_response_starts_current_turn_for_fallback`），覆盖最小验收条件与关键反例。',
    '适用边界：不推广到所有历史格式。',
  ],
  sourceFiles: [
    {
      id: 't-249-ev-1',
      path: 'backend/packages/harness/deerflow/agents/middlewares/terminal_response_middleware.py',
      symbol: '_tool_result_in_current_turn',
      lines: [6, 43],
      role: '实现 ad08599（`ad08599`）：围绕 `_tool_result_in_current_turn` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-249-ev-2',
      path: 'backend/tests/test_terminal_response_middleware.py',
      symbol: 'test_hidden_human_input_response_starts_current_turn_for_fallback',
      lines: [149, 205],
      role: '测试 ad08599（`ad08599`）：围绕 `test_hidden_human_input_response_starts_current_turn_for_fallback` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '历史卡片已压缩时，回合终态还有可用的回复吗？',
      body: [
        '本轮复核默认分支改动。建议验收：压缩带卡片的旧回合再给终止结果，核兜底输出顺序及普通返回对照。',
        '从固定提交（`ad08599`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/agents/middlewares/terminal_response_middleware.py`（`_tool_result_in_current_turn`）明确收口了这一边界，并由 `backend/tests/test_terminal_response_middleware.py` 中的 `test_hidden_human_input_response_starts_current_turn_for_fallback` 提供确定性对照测试。在工程落地时务必注意其适用范围：不推广到所有历史格式。',
      ],
      evidence: ['t-249-ev-1', 't-249-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `ad08599` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不推广到所有历史格式。',
      },
    },
  ],
  verification: {
    input: '固定提交 `ad08599` 的 `terminal_response_middleware.py` 与 `test_terminal_response_middleware.py`：本轮复核默认分支改动。建议验收：压缩带卡片的旧回合再给终止结果，核兜底输出顺序及普通返回对照。',
    assertion: '实现路径（`_tool_result_in_current_turn`）与对照用例（`test_hidden_human_input_response_starts_current_turn_for_fallback`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `ad08599` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不推广到所有历史格式。',
  },
  invariants: [
    '围绕 `_tool_result_in_current_turn` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不推广到所有历史格式。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-249 (ad08599)',
      url: 'https://github.com/bytedance/deer-flow/commit/ad085996aec19ea479788cc48422e2905ab8dc6f',
      change: '【T-249 首次建立】拆解 DeerFlow「历史卡片已压缩时，回合终态还有可用的回复吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
