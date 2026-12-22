import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-a2a-sdk-dispatch',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '838fd6d3b7f1c8b0b27c40284f9a816235376d15',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'OpenAI Agents SDK：A2A 可选执行器怎么把取消与审批绑到具体任务？',
  subtitle: '拆解 `executor.py` 与 `test_executor.py`（838fd6d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'A2A 可选执行器怎么把取消与审批绑到具体任务？ 本轮合入的行为变化。开两个假任务取消其一，另一个继续；对照更换 worker 后审批和结构化结果往返，不宣称分布式恰好一次。',
  keyFindings: [
    '核心实现位于 `src/agents/extensions/a2a/executor.py`（`838fd6d` L1-68，符号 `A2ARetryableResumeError`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/extensions/a2a/test_executor.py`（`838fd6d` L1-112，符号 `service`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-124-ev-1',
      path: 'src/agents/extensions/a2a/executor.py',
      symbol: 'A2ARetryableResumeError',
      lines: [1, 68],
      role: '实现 838fd6d（`838fd6d`）：围绕 `A2ARetryableResumeError` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-124-ev-2',
      path: 'tests/extensions/a2a/test_executor.py',
      symbol: 'service',
      lines: [1, 112],
      role: '测试（`838fd6d`）：围绕 `service` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'A2A 可选执行器怎么把取消与审批绑到具体任务？',
      body: [
        '本轮合入的行为变化。开两个假任务取消其一，另一个继续；对照更换 worker 后审批和结构化结果往返，不宣称分布式恰好一次。',
        '从固定提交（`838fd6d`）源码可以看到，实现侧在 `src/agents/extensions/a2a/executor.py`（`A2ARetryableResumeError`）明确收口了这一边界，并由 `tests/extensions/a2a/test_executor.py` 中的 `service` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-124-ev-1', 't-124-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `838fd6d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `838fd6d` 的 `executor.py` 与 `test_executor.py`：本轮合入的行为变化。开两个假任务取消其一，另一个继续；对照更换 worker 后审批和结构化结果往返，不宣称分布式恰好一次。',
    assertion: '实现路径（`A2ARetryableResumeError`）与对照用例（`service`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `838fd6d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `A2ARetryableResumeError` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-124 (838fd6d)',
      url: 'https://github.com/openai/openai-agents-python/commit/838fd6d3b7f1c8b0b27c40284f9a816235376d15',
      change: '【T-124 首次建立】拆解 OpenAI Agents SDK「A2A 可选执行器怎么把取消与审批绑到具体任务？」的固定提交实现与对照测试边界（静态核验）。',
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
