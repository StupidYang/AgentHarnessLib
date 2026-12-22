import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-realtime-end-approval-fence',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '85b6b38b8a535a5b4239bad428e851d3eff81279',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：语音流已经结束，迟到批准还能启动工具吗？',
  subtitle: '拆解 `session.py` 与 `test_session_approvals.py`（85b6b38）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '语音流已经结束，迟到批准还能启动工具吗？ 本轮复核默认分支改动。建议验收：等待审批时关闭流再送批准，核工具未启动；流仍存活作对照。',
  keyFindings: [
    '核心实现位于 `src/agents/realtime/session.py`（`85b6b38` L1120-1146，符号 `approve_tool_call`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/realtime/test_session_approvals.py`（`85b6b38` L28-78，符号 `_next_approval`），覆盖最小验收条件与关键反例。',
    '适用边界：不承诺取消已启动的工具。',
  ],
  sourceFiles: [
    {
      id: 't-222-ev-1',
      path: 'src/agents/realtime/session.py',
      symbol: 'approve_tool_call',
      lines: [1120, 1146],
      role: '实现 85b6b38（`85b6b38`）：围绕 `approve_tool_call` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-222-ev-2',
      path: 'tests/realtime/test_session_approvals.py',
      symbol: '_next_approval',
      lines: [28, 78],
      role: '测试 85b6b38（`85b6b38`）：围绕 `_next_approval` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '语音流已经结束，迟到批准还能启动工具吗？',
      body: [
        '本轮复核默认分支改动。建议验收：等待审批时关闭流再送批准，核工具未启动；流仍存活作对照。',
        '从固定提交（`85b6b38`）源码可以看到，实现侧在 `src/agents/realtime/session.py`（`approve_tool_call`）明确收口了这一边界，并由 `tests/realtime/test_session_approvals.py` 中的 `_next_approval` 提供确定性对照测试。在工程落地时务必注意其适用范围：不承诺取消已启动的工具。',
      ],
      evidence: ['t-222-ev-1', 't-222-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `85b6b38` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不承诺取消已启动的工具。',
      },
    },
  ],
  verification: {
    input: '固定提交 `85b6b38` 的 `session.py` 与 `test_session_approvals.py`：本轮复核默认分支改动。建议验收：等待审批时关闭流再送批准，核工具未启动；流仍存活作对照。',
    assertion: '实现路径（`approve_tool_call`）与对照用例（`_next_approval`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `85b6b38` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不承诺取消已启动的工具。',
  },
  invariants: [
    '围绕 `approve_tool_call` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不承诺取消已启动的工具。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-222 (85b6b38)',
      url: 'https://github.com/openai/openai-agents-python/commit/85b6b38b8a535a5b4239bad428e851d3eff81279',
      change: '【T-222 首次建立】拆解 OpenAI Agents SDK「语音流已经结束，迟到批准还能启动工具吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
