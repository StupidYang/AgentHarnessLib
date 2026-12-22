import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-realtime-tool-config-alignment',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '94ccefd60d0ee215bee038a73184260cd43b6fdc',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：实时 Agent 更新失败时，派发仍该用哪一套工具？',
  subtitle: '拆解 `session.py` 与 `test_session.py`（94ccefd）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '实时 Agent 更新失败时，派发仍该用哪一套工具？ 本轮复核默认分支改动。建议验收：让新 Agent 配置更新失败，再送一条工具调用，使用最后成功配置；成功更新为对照。',
  keyFindings: [
    '核心实现位于 `src/agents/realtime/session.py`（`94ccefd` L120-155，符号 `_RealtimeSessionClosedSentinel`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/realtime/test_session.py`（`94ccefd` L7-113，符号 `test_tool_event_dataclass_compatibility`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真音视频服务。',
  ],
  sourceFiles: [
    {
      id: 't-221-ev-1',
      path: 'src/agents/realtime/session.py',
      symbol: '_RealtimeSessionClosedSentinel',
      lines: [120, 155],
      role: '实现 94ccefd（`94ccefd`）：围绕 `_RealtimeSessionClosedSentinel` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-221-ev-2',
      path: 'tests/realtime/test_session.py',
      symbol: 'test_tool_event_dataclass_compatibility',
      lines: [7, 113],
      role: '测试 94ccefd（`94ccefd`）：围绕 `test_tool_event_dataclass_compatibility` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '实时 Agent 更新失败时，派发仍该用哪一套工具？',
      body: [
        '本轮复核默认分支改动。建议验收：让新 Agent 配置更新失败，再送一条工具调用，使用最后成功配置；成功更新为对照。',
        '从固定提交（`94ccefd`）源码可以看到，实现侧在 `src/agents/realtime/session.py`（`_RealtimeSessionClosedSentinel`）明确收口了这一边界，并由 `tests/realtime/test_session.py` 中的 `test_tool_event_dataclass_compatibility` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真音视频服务。',
      ],
      evidence: ['t-221-ev-1', 't-221-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `94ccefd` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真音视频服务。',
      },
    },
  ],
  verification: {
    input: '固定提交 `94ccefd` 的 `session.py` 与 `test_session.py`：本轮复核默认分支改动。建议验收：让新 Agent 配置更新失败，再送一条工具调用，使用最后成功配置；成功更新为对照。',
    assertion: '实现路径（`_RealtimeSessionClosedSentinel`）与对照用例（`test_tool_event_dataclass_compatibility`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `94ccefd` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真音视频服务。',
  },
  invariants: [
    '围绕 `_RealtimeSessionClosedSentinel` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真音视频服务。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-221 (94ccefd)',
      url: 'https://github.com/openai/openai-agents-python/commit/94ccefd60d0ee215bee038a73184260cd43b6fdc',
      change: '【T-221 首次建立】拆解 OpenAI Agents SDK「实时 Agent 更新失败时，派发仍该用哪一套工具？」的固定提交实现与对照测试边界（静态核验）。',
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
