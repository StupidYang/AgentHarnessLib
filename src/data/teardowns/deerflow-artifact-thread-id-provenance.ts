import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-artifact-thread-id-provenance',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '12d708e25c82d1b320cf33c16eb8ba34b770af9d',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow：结果可见但运行上下文没 thread ID，产物应该归谁？',
  subtitle: '拆解 `artifact_capture_middleware.py` 与 `test_artifact_capture_middleware.py`（12d708e）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '结果可见但运行上下文没 thread ID，产物应该归谁？ 本轮复核默认分支改动。建议验收：运行上下文和配置分别给 ID，再测冲突及两者都缺失；前者优先、回退配置、全缺跳过。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/agents/middlewares/artifact_capture_middleware.py`（`12d708e` L17-55，符号 `ArtifactCaptureMiddleware`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_artifact_capture_middleware.py`（`12d708e` L449-479，符号 `TestConfigurableThreadIdFallback`），覆盖最小验收条件与关键反例。',
    '适用边界：不更改真实存储权限。',
  ],
  sourceFiles: [
    {
      id: 't-171-ev-1',
      path: 'backend/packages/harness/deerflow/agents/middlewares/artifact_capture_middleware.py',
      symbol: 'ArtifactCaptureMiddleware',
      lines: [17, 55],
      role: '实现 12d708e（`12d708e`）：围绕 `ArtifactCaptureMiddleware` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-171-ev-2',
      path: 'backend/tests/test_artifact_capture_middleware.py',
      symbol: 'TestConfigurableThreadIdFallback',
      lines: [449, 479],
      role: '测试 12d708e（`12d708e`）：围绕 `TestConfigurableThreadIdFallback` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '结果可见但运行上下文没 thread ID，产物应该归谁？',
      body: [
        '本轮复核默认分支改动。建议验收：运行上下文和配置分别给 ID，再测冲突及两者都缺失；前者优先、回退配置、全缺跳过。',
        '从固定提交（`12d708e`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/agents/middlewares/artifact_capture_middleware.py`（`ArtifactCaptureMiddleware`）明确收口了这一边界，并由 `backend/tests/test_artifact_capture_middleware.py` 中的 `TestConfigurableThreadIdFallback` 提供确定性对照测试。在工程落地时务必注意其适用范围：不更改真实存储权限。',
      ],
      evidence: ['t-171-ev-1', 't-171-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `12d708e` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不更改真实存储权限。',
      },
    },
  ],
  verification: {
    input: '固定提交 `12d708e` 的 `artifact_capture_middleware.py` 与 `test_artifact_capture_middleware.py`：本轮复核默认分支改动。建议验收：运行上下文和配置分别给 ID，再测冲突及两者都缺失；前者优先、回退配置、全缺跳过。',
    assertion: '实现路径（`ArtifactCaptureMiddleware`）与对照用例（`TestConfigurableThreadIdFallback`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `12d708e` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不更改真实存储权限。',
  },
  invariants: [
    '围绕 `ArtifactCaptureMiddleware` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不更改真实存储权限。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-171 (12d708e)',
      url: 'https://github.com/bytedance/deer-flow/commit/12d708e25c82d1b320cf33c16eb8ba34b770af9d',
      change: '【T-171 首次建立】拆解 DeerFlow「结果可见但运行上下文没 thread ID，产物应该归谁？」的固定提交实现与对照测试边界（静态核验）。',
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
