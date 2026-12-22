import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-structured-replay',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '510ae4b53f909252fab2146777f361dc14f831b2',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'OpenAI Agents SDK：输入过滤后，工具结果为何不能被一律字符串化？',
  subtitle: '拆解 `items.py` 与 `test_call_model_input_filter.py`（510ae4b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '输入过滤后，工具结果为何不能被一律字符串化？ 本轮合入的行为变化。同组结构化结果经流式和非流式过滤，核重放的类型及内容；文本结果作对照，非供应商联测。',
  keyFindings: [
    '核心实现位于 `src/agents/items.py`（`510ae4b` L100-135，符号 `RunItemBase`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_call_model_input_filter.py`（`510ae4b` L1-52，符号 `test_call_model_input_filter_sync_non_streamed`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-123-ev-1',
      path: 'src/agents/items.py',
      symbol: 'RunItemBase',
      lines: [100, 135],
      role: '实现 510ae4b（`510ae4b`）：围绕 `RunItemBase` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-123-ev-2',
      path: 'tests/test_call_model_input_filter.py',
      symbol: 'test_call_model_input_filter_sync_non_streamed',
      lines: [1, 52],
      role: '测试（`510ae4b`）：围绕 `test_call_model_input_filter_sync_non_streamed` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '输入过滤后，工具结果为何不能被一律字符串化？',
      body: [
        '本轮合入的行为变化。同组结构化结果经流式和非流式过滤，核重放的类型及内容；文本结果作对照，非供应商联测。',
        '从固定提交（`510ae4b`）源码可以看到，实现侧在 `src/agents/items.py`（`RunItemBase`）明确收口了这一边界，并由 `tests/test_call_model_input_filter.py` 中的 `test_call_model_input_filter_sync_non_streamed` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-123-ev-1', 't-123-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `510ae4b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `510ae4b` 的 `items.py` 与 `test_call_model_input_filter.py`：本轮合入的行为变化。同组结构化结果经流式和非流式过滤，核重放的类型及内容；文本结果作对照，非供应商联测。',
    assertion: '实现路径（`RunItemBase`）与对照用例（`test_call_model_input_filter_sync_non_streamed`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `510ae4b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `RunItemBase` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-123 (510ae4b)',
      url: 'https://github.com/openai/openai-agents-python/commit/510ae4b53f909252fab2146777f361dc14f831b2',
      change: '【T-123 首次建立】拆解 OpenAI Agents SDK「输入过滤后，工具结果为何不能被一律字符串化？」的固定提交实现与对照测试边界（静态核验）。',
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
