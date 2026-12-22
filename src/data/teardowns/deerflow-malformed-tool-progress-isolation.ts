import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-malformed-tool-progress-isolation',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2c6b83db842b535b3da310bbee44a015115f8584',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow：工具进度标签坏了，为什么不必弄丢工具执行结果？',
  subtitle: '拆解 `tool_progress_middleware.py` 与 `test_tool_progress_middleware.py`（2c6b83d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '工具进度标签坏了，为什么不必弄丢工具执行结果？ 本轮复核默认分支改动。建议验收：注入不合预期的标签，同时让工具正常产出，保持主回合不被进度展示中断。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/agents/middlewares/tool_progress_middleware.py`（`2c6b83d` L213-240，符号 `_format_hint`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_tool_progress_middleware.py`（`2c6b83d` L412-444，符号 `test_recoverable_error_re_injects_hint_past_escalation`），覆盖最小验收条件与关键反例。',
    '适用边界：不掩盖工具自身错误。',
  ],
  sourceFiles: [
    {
      id: 't-246-ev-1',
      path: 'backend/packages/harness/deerflow/agents/middlewares/tool_progress_middleware.py',
      symbol: '_format_hint',
      lines: [213, 240],
      role: '实现 2c6b83d（`2c6b83d`）：围绕 `_format_hint` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-246-ev-2',
      path: 'backend/tests/test_tool_progress_middleware.py',
      symbol: 'test_recoverable_error_re_injects_hint_past_escalation',
      lines: [412, 444],
      role: '测试 2c6b83d（`2c6b83d`）：围绕 `test_recoverable_error_re_injects_hint_past_escalation` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '工具进度标签坏了，为什么不必弄丢工具执行结果？',
      body: [
        '本轮复核默认分支改动。建议验收：注入不合预期的标签，同时让工具正常产出，保持主回合不被进度展示中断。',
        '从固定提交（`2c6b83d`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/agents/middlewares/tool_progress_middleware.py`（`_format_hint`）明确收口了这一边界，并由 `backend/tests/test_tool_progress_middleware.py` 中的 `test_recoverable_error_re_injects_hint_past_escalation` 提供确定性对照测试。在工程落地时务必注意其适用范围：不掩盖工具自身错误。',
      ],
      evidence: ['t-246-ev-1', 't-246-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `2c6b83d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不掩盖工具自身错误。',
      },
    },
  ],
  verification: {
    input: '固定提交 `2c6b83d` 的 `tool_progress_middleware.py` 与 `test_tool_progress_middleware.py`：本轮复核默认分支改动。建议验收：注入不合预期的标签，同时让工具正常产出，保持主回合不被进度展示中断。',
    assertion: '实现路径（`_format_hint`）与对照用例（`test_recoverable_error_re_injects_hint_past_escalation`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `2c6b83d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不掩盖工具自身错误。',
  },
  invariants: [
    '围绕 `_format_hint` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不掩盖工具自身错误。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-246 (2c6b83d)',
      url: 'https://github.com/bytedance/deer-flow/commit/2c6b83db842b535b3da310bbee44a015115f8584',
      change: '【T-246 首次建立】拆解 DeerFlow「工具进度标签坏了，为什么不必弄丢工具执行结果？」的固定提交实现与对照测试边界（静态核验）。',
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
