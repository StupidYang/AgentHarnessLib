import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-auto-provider-replay',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '0c0f8c3eb2b29bb2010a2e9ceb12512faafd9c77',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Hermes：同一模型名出现在多个提供商时能否自动绑定？',
  subtitle: '拆解 `session_local_route.py` 与 `test_session_local_route.py`（0c0f8c3）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '同一模型名出现在多个提供商时能否自动绑定？ 本轮默认分支改动。建议验收：用冷目录下 0、1、2 个精确提供商和显式路由对照，只有唯一匹配才做试探，重放保持明确请求；不外推远端可用性。',
  keyFindings: [
    '核心实现位于 `gateway/session_local_route.py`（`0c0f8c3` L2-30，符号 `trial_pick_provider`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/gateway/test_session_local_route.py`（`0c0f8c3` L39-67，符号 `test_trial_bare_pick_requires_one_exact_configured_provider`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-136-ev-1',
      path: 'gateway/session_local_route.py',
      symbol: 'trial_pick_provider',
      lines: [2, 30],
      role: '实现（`0c0f8c3`）：围绕 `trial_pick_provider` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-136-ev-2',
      path: 'tests/gateway/test_session_local_route.py',
      symbol: 'test_trial_bare_pick_requires_one_exact_configured_provider',
      lines: [39, 67],
      role: '测试（`0c0f8c3`）：围绕 `test_trial_bare_pick_requires_one_exact_configured_provider` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '同一模型名出现在多个提供商时能否自动绑定？',
      body: [
        '本轮默认分支改动。建议验收：用冷目录下 0、1、2 个精确提供商和显式路由对照，只有唯一匹配才做试探，重放保持明确请求；不外推远端可用性。',
        '从固定提交（`0c0f8c3`）源码可以看到，实现侧在 `gateway/session_local_route.py`（`trial_pick_provider`）明确收口了这一边界，并由 `tests/gateway/test_session_local_route.py` 中的 `test_trial_bare_pick_requires_one_exact_configured_provider` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-136-ev-1', 't-136-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `0c0f8c3` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `0c0f8c3` 的 `session_local_route.py` 与 `test_session_local_route.py`：本轮默认分支改动。建议验收：用冷目录下 0、1、2 个精确提供商和显式路由对照，只有唯一匹配才做试探，重放保持明确请求；不外推远端可用性。',
    assertion: '实现路径（`trial_pick_provider`）与对照用例（`test_trial_bare_pick_requires_one_exact_configured_provider`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `0c0f8c3` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `trial_pick_provider` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-136 (0c0f8c3)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/0c0f8c3eb2b29bb2010a2e9ceb12512faafd9c77',
      change: '【T-136 首次建立】拆解 Hermes「同一模型名出现在多个提供商时能否自动绑定？」的固定提交实现与对照测试边界（静态核验）。',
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
