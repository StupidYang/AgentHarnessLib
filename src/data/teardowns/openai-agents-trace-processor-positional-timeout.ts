import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-trace-processor-positional-timeout',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '5c85702e0d045bcc050ec2c155606524d2f663dc',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenAI Agents SDK：自定义追踪处理器只收位置参数，关机超时还能传吗？',
  subtitle: '拆解 `provider.py` 与 `test_processor_registration.py`（5c85702）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '自定义追踪处理器只收位置参数，关机超时还能传吗？ 本轮复核默认分支改动。建议验收：用只允许位置入参的处理器，确认限时关闭收到 deadline 对应的预算。',
  keyFindings: [
    '核心实现位于 `src/agents/tracing/provider.py`（`5c85702` L71-111，符号 `_is_noop_id`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/tracing/test_processor_registration.py`（`5c85702` L45-73，符号 `test_timed_shutdown_respects_positional_only_timeout`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证自定义处理器遵守超时。',
  ],
  sourceFiles: [
    {
      id: 't-199-ev-1',
      path: 'src/agents/tracing/provider.py',
      symbol: '_is_noop_id',
      lines: [71, 111],
      role: '实现 5c85702（`5c85702`）：围绕 `_is_noop_id` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-199-ev-2',
      path: 'tests/tracing/test_processor_registration.py',
      symbol: 'test_timed_shutdown_respects_positional_only_timeout',
      lines: [45, 73],
      role: '测试 5c85702（`5c85702`）：围绕 `test_timed_shutdown_respects_positional_only_timeout` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '自定义追踪处理器只收位置参数，关机超时还能传吗？',
      body: [
        '本轮复核默认分支改动。建议验收：用只允许位置入参的处理器，确认限时关闭收到 deadline 对应的预算。',
        '从固定提交（`5c85702`）源码可以看到，实现侧在 `src/agents/tracing/provider.py`（`_is_noop_id`）明确收口了这一边界，并由 `tests/tracing/test_processor_registration.py` 中的 `test_timed_shutdown_respects_positional_only_timeout` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证自定义处理器遵守超时。',
      ],
      evidence: ['t-199-ev-1', 't-199-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `5c85702` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证自定义处理器遵守超时。',
      },
    },
  ],
  verification: {
    input: '固定提交 `5c85702` 的 `provider.py` 与 `test_processor_registration.py`：本轮复核默认分支改动。建议验收：用只允许位置入参的处理器，确认限时关闭收到 deadline 对应的预算。',
    assertion: '实现路径（`_is_noop_id`）与对照用例（`test_timed_shutdown_respects_positional_only_timeout`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `5c85702` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证自定义处理器遵守超时。',
  },
  invariants: [
    '围绕 `_is_noop_id` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证自定义处理器遵守超时。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-199 (5c85702)',
      url: 'https://github.com/openai/openai-agents-python/commit/5c85702e0d045bcc050ec2c155606524d2f663dc',
      change: '【T-199 首次建立】拆解 OpenAI Agents SDK「自定义追踪处理器只收位置参数，关机超时还能传吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
