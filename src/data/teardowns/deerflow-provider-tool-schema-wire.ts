import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-provider-tool-schema-wire',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b54179aac2fcc713a32f118bdd27cff993c75242',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'DeerFlow：为什么同一工具 schema 不该原样发所有供应商？',
  subtitle: '拆解 `factory.py` 与 `test_openai_response_guard.py`（b54179a）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '为什么同一工具 schema 不该原样发所有供应商？ 本轮合入的行为变化。用假 HTTP 抓 str_replace 在 OpenAI 两类端点的请求；根 oneOf 不发送、其他 schema 保留，对照不同导入路由；不外推其他供应商。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/models/factory.py`（`b54179a` L1-78，符号 `_deep_merge_dicts`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_openai_response_guard.py`（`b54179a` L1-47，符号 `test_http_200_with_empty_choices_raises_retryable_response_error`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-112-ev-1',
      path: 'backend/packages/harness/deerflow/models/factory.py',
      symbol: '_deep_merge_dicts',
      lines: [1, 78],
      role: '实现 b54179a（`b54179a`）：围绕 `_deep_merge_dicts` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-112-ev-2',
      path: 'backend/tests/test_openai_response_guard.py',
      symbol: 'test_http_200_with_empty_choices_raises_retryable_response_error',
      lines: [1, 47],
      role: '测试（`b54179a`）：围绕 `test_http_200_with_empty_choices_raises_retryable_response_error` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '为什么同一工具 schema 不该原样发所有供应商？',
      body: [
        '本轮合入的行为变化。用假 HTTP 抓 str_replace 在 OpenAI 两类端点的请求；根 oneOf 不发送、其他 schema 保留，对照不同导入路由；不外推其他供应商。',
        '从固定提交（`b54179a`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/models/factory.py`（`_deep_merge_dicts`）明确收口了这一边界，并由 `backend/tests/test_openai_response_guard.py` 中的 `test_http_200_with_empty_choices_raises_retryable_response_error` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-112-ev-1', 't-112-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b54179a` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b54179a` 的 `factory.py` 与 `test_openai_response_guard.py`：本轮合入的行为变化。用假 HTTP 抓 str_replace 在 OpenAI 两类端点的请求；根 oneOf 不发送、其他 schema 保留，对照不同导入路由；不外推其他供应商。',
    assertion: '实现路径（`_deep_merge_dicts`）与对照用例（`test_http_200_with_empty_choices_raises_retryable_response_error`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b54179a` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_deep_merge_dicts` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-112 (b54179a)',
      url: 'https://github.com/bytedance/deer-flow/commit/b54179aac2fcc713a32f118bdd27cff993c75242',
      change: '【T-112 首次建立】拆解 DeerFlow「为什么同一工具 schema 不该原样发所有供应商？」的固定提交实现与对照测试边界（静态核验）。',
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
