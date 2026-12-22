import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'harbor-daytona-command-rpc-timeout',
  repo: 'harbor-framework/harbor',
  repoUrl: 'https://github.com/harbor-framework/harbor',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '36742e1723f8266add9a302756ebaa9bfff97a02',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Harbor：短命令轮询卡在单次 RPC，外层轮询间隔能救吗？',
  subtitle: '拆解 `compat.py` 与 `test_daytona.py`（36742e1）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '短命令轮询卡在单次 RPC，外层轮询间隔能救吗？ 本轮复核默认分支改动。建议验收：让初次轮询、中段轮询和日志 RPC 各自挂起，检查逐次截止、可重试与外部取消。',
  keyFindings: [
    '核心实现位于 `src/harbor/environments/daytona/compat.py`（`36742e1` L40-77，符号 `UnsupportedV0EndpointError`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unit/environments/test_daytona.py`（`36742e1` L3104-3132，符号 `TestSessionCommandPollTimeouts`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实 Daytona 服务。',
  ],
  sourceFiles: [
    {
      id: 't-191-ev-1',
      path: 'src/harbor/environments/daytona/compat.py',
      symbol: 'UnsupportedV0EndpointError',
      lines: [40, 77],
      role: '实现 36742e1（`36742e1`）：围绕 `UnsupportedV0EndpointError` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-191-ev-2',
      path: 'tests/unit/environments/test_daytona.py',
      symbol: 'TestSessionCommandPollTimeouts',
      lines: [3104, 3132],
      role: '测试 36742e1（`36742e1`）：围绕 `TestSessionCommandPollTimeouts` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '短命令轮询卡在单次 RPC，外层轮询间隔能救吗？',
      body: [
        '本轮复核默认分支改动。建议验收：让初次轮询、中段轮询和日志 RPC 各自挂起，检查逐次截止、可重试与外部取消。',
        '从固定提交（`36742e1`）源码可以看到，实现侧在 `src/harbor/environments/daytona/compat.py`（`UnsupportedV0EndpointError`）明确收口了这一边界，并由 `tests/unit/environments/test_daytona.py` 中的 `TestSessionCommandPollTimeouts` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实 Daytona 服务。',
      ],
      evidence: ['t-191-ev-1', 't-191-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `36742e1` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实 Daytona 服务。',
      },
    },
  ],
  verification: {
    input: '固定提交 `36742e1` 的 `compat.py` 与 `test_daytona.py`：本轮复核默认分支改动。建议验收：让初次轮询、中段轮询和日志 RPC 各自挂起，检查逐次截止、可重试与外部取消。',
    assertion: '实现路径（`UnsupportedV0EndpointError`）与对照用例（`TestSessionCommandPollTimeouts`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `36742e1` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实 Daytona 服务。',
  },
  invariants: [
    '围绕 `UnsupportedV0EndpointError` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实 Daytona 服务。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-191 (36742e1)',
      url: 'https://github.com/harbor-framework/harbor/commit/36742e1723f8266add9a302756ebaa9bfff97a02',
      change: '【T-191 首次建立】拆解 Harbor「短命令轮询卡在单次 RPC，外层轮询间隔能救吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
