import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-token-count-config',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c228d962ecae3c874e308a68cdebe03aa39dcaae',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Inspect AI：生成配置和输入 token 计数为什么要分开？',
  subtitle: '拆解 `openai.py` 与 `test_openai.py`（c228d96）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '生成配置和输入 token 计数为什么要分开？ 本轮合入的行为变化。以假 OpenAI transport 对照同样输入不同 reasoning effort，核对 count 请求字段而非完成输出；不当作真实计费或跨模型证据。',
  keyFindings: [
    '核心实现位于 `src/inspect_ai/model/_providers/openai.py`（`c228d96` L110-145，符号 `_is_stream_rejected_error`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/model/providers/test_openai.py`（`c228d96` L1-72，符号 `_openai_model_with_status_response`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-115-ev-1',
      path: 'src/inspect_ai/model/_providers/openai.py',
      symbol: '_is_stream_rejected_error',
      lines: [110, 145],
      role: '实现 c228d96（`c228d96`）：围绕 `_is_stream_rejected_error` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-115-ev-2',
      path: 'tests/model/providers/test_openai.py',
      symbol: '_openai_model_with_status_response',
      lines: [1, 72],
      role: '测试（`c228d96`）：围绕 `_openai_model_with_status_response` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '生成配置和输入 token 计数为什么要分开？',
      body: [
        '本轮合入的行为变化。以假 OpenAI transport 对照同样输入不同 reasoning effort，核对 count 请求字段而非完成输出；不当作真实计费或跨模型证据。',
        '从固定提交（`c228d96`）源码可以看到，实现侧在 `src/inspect_ai/model/_providers/openai.py`（`_is_stream_rejected_error`）明确收口了这一边界，并由 `tests/model/providers/test_openai.py` 中的 `_openai_model_with_status_response` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-115-ev-1', 't-115-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c228d96` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c228d96` 的 `openai.py` 与 `test_openai.py`：本轮合入的行为变化。以假 OpenAI transport 对照同样输入不同 reasoning effort，核对 count 请求字段而非完成输出；不当作真实计费或跨模型证据。',
    assertion: '实现路径（`_is_stream_rejected_error`）与对照用例（`_openai_model_with_status_response`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c228d96` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_is_stream_rejected_error` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-115 (c228d96)',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/c228d962ecae3c874e308a68cdebe03aa39dcaae',
      change: '【T-115 首次建立】拆解 Inspect AI「生成配置和输入 token 计数为什么要分开？」的固定提交实现与对照测试边界（静态核验）。',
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
