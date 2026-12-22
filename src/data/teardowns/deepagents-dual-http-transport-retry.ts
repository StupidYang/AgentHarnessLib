import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-dual-http-transport-retry',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '0ded66bbbda5700dde0003cc261d0e92f1d02e0f',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeepAgents：换 HTTP 客户端后，暂时传输故障还进同一重试分类吗？',
  subtitle: '拆解 `model_retry.py` 与 `test_model_retry.py`（0ded66b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '换 HTTP 客户端后，暂时传输故障还进同一重试分类吗？ 本轮复核默认分支改动。建议验收：用两个客户端各自的暂时和非暂时类异常匹配分类，不把其他错误算作可重试。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/model_retry.py`（`0ded66b` L21-110，符号 `name`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_model_retry.py`（`0ded66b` L125-166，符号 `test_predicate_classifies_transport_errors_from_both_clients`），覆盖最小验收条件与关键反例。',
    '适用边界：不做真实网络压测。',
  ],
  sourceFiles: [
    {
      id: 't-195-ev-1',
      path: 'libs/code/deepagents_code/model_retry.py',
      symbol: 'name',
      lines: [21, 110],
      role: '实现 0ded66b（`0ded66b`）：围绕 `name` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-195-ev-2',
      path: 'libs/code/tests/unit_tests/test_model_retry.py',
      symbol: 'test_predicate_classifies_transport_errors_from_both_clients',
      lines: [125, 166],
      role: '测试 0ded66b（`0ded66b`）：围绕 `test_predicate_classifies_transport_errors_from_both_clients` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '换 HTTP 客户端后，暂时传输故障还进同一重试分类吗？',
      body: [
        '本轮复核默认分支改动。建议验收：用两个客户端各自的暂时和非暂时类异常匹配分类，不把其他错误算作可重试。',
        '从固定提交（`0ded66b`）源码可以看到，实现侧在 `libs/code/deepagents_code/model_retry.py`（`name`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_model_retry.py` 中的 `test_predicate_classifies_transport_errors_from_both_clients` 提供确定性对照测试。在工程落地时务必注意其适用范围：不做真实网络压测。',
      ],
      evidence: ['t-195-ev-1', 't-195-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `0ded66b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不做真实网络压测。',
      },
    },
  ],
  verification: {
    input: '固定提交 `0ded66b` 的 `model_retry.py` 与 `test_model_retry.py`：本轮复核默认分支改动。建议验收：用两个客户端各自的暂时和非暂时类异常匹配分类，不把其他错误算作可重试。',
    assertion: '实现路径（`name`）与对照用例（`test_predicate_classifies_transport_errors_from_both_clients`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `0ded66b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不做真实网络压测。',
  },
  invariants: [
    '围绕 `name` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不做真实网络压测。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-195 (0ded66b)',
      url: 'https://github.com/langchain-ai/deepagents/commit/0ded66bbbda5700dde0003cc261d0e92f1d02e0f',
      change: '【T-195 首次建立】拆解 DeepAgents「换 HTTP 客户端后，暂时传输故障还进同一重试分类吗？」的固定提交实现与对照测试边界（静态核验）。',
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
