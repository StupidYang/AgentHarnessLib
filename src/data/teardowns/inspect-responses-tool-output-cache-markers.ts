import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-responses-tool-output-cache-markers',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '7230ae6f42b62c18879d9333c0104d2a0f0d09ad',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Inspect AI：工具结果经过 Responses 适配后，缓存标记会不会丢？',
  subtitle: '拆解 `_openai_responses.py` 与 `test_openai_prompt_cache.py`（7230ae6）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '工具结果经过 Responses 适配后，缓存标记会不会丢？ 本轮复核默认分支改动。建议验收：给有标记和无标记的工具结果，对比序列化是否仅保留应有断点。',
  keyFindings: [
    '核心实现位于 `src/inspect_ai/model/_openai_responses.py`（`7230ae6` L197-247，符号 `_limit_function_call_arguments`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/model/providers/test_openai_prompt_cache.py`（`7230ae6` L739-774，符号 `_tagged_tool_output_texts`），覆盖最小验收条件与关键反例。',
    '适用边界：不保证缓存命中。',
  ],
  sourceFiles: [
    {
      id: 't-230-ev-1',
      path: 'src/inspect_ai/model/_openai_responses.py',
      symbol: '_limit_function_call_arguments',
      lines: [197, 247],
      role: '实现 7230ae6（`7230ae6`）：围绕 `_limit_function_call_arguments` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-230-ev-2',
      path: 'tests/model/providers/test_openai_prompt_cache.py',
      symbol: '_tagged_tool_output_texts',
      lines: [739, 774],
      role: '测试 7230ae6（`7230ae6`）：围绕 `_tagged_tool_output_texts` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '工具结果经过 Responses 适配后，缓存标记会不会丢？',
      body: [
        '本轮复核默认分支改动。建议验收：给有标记和无标记的工具结果，对比序列化是否仅保留应有断点。',
        '从固定提交（`7230ae6`）源码可以看到，实现侧在 `src/inspect_ai/model/_openai_responses.py`（`_limit_function_call_arguments`）明确收口了这一边界，并由 `tests/model/providers/test_openai_prompt_cache.py` 中的 `_tagged_tool_output_texts` 提供确定性对照测试。在工程落地时务必注意其适用范围：不保证缓存命中。',
      ],
      evidence: ['t-230-ev-1', 't-230-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `7230ae6` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不保证缓存命中。',
      },
    },
  ],
  verification: {
    input: '固定提交 `7230ae6` 的 `_openai_responses.py` 与 `test_openai_prompt_cache.py`：本轮复核默认分支改动。建议验收：给有标记和无标记的工具结果，对比序列化是否仅保留应有断点。',
    assertion: '实现路径（`_limit_function_call_arguments`）与对照用例（`_tagged_tool_output_texts`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `7230ae6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不保证缓存命中。',
  },
  invariants: [
    '围绕 `_limit_function_call_arguments` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不保证缓存命中。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-230 (7230ae6)',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/7230ae6f42b62c18879d9333c0104d2a0f0d09ad',
      change: '【T-230 首次建立】拆解 Inspect AI「工具结果经过 Responses 适配后，缓存标记会不会丢？」的固定提交实现与对照测试边界（静态核验）。',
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
