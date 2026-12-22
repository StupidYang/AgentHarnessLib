import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-inference-eval-completion-evidence',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'f96408c40f1aed2a6b67c7561b9def9ae5a8da62',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Hermes：答案里有关键词，但流被截断，还能当性能评测成功样本吗？',
  subtitle: '拆解 `harness.py` 与 `test_local_inference_compare.py`（f96408c）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '答案里有关键词，但流被截断，还能当性能评测成功样本吗？ 本轮复核默认分支改动。建议验收：同样文本分别标正常结束、截断、过滤；后两者均不能记作完整证据。',
  keyFindings: [
    '核心实现位于 `evals/local_inference_compare/harness.py`（`f96408c` L49-92，符号 `InvalidComparison`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/evals/test_local_inference_compare.py`（`f96408c` L673-702，符号 `test_partial_keyword_answer_is_not_evidence`），覆盖最小验收条件与关键反例。',
    '适用边界：不代表不同模型整体质量。',
  ],
  sourceFiles: [
    {
      id: 't-188-ev-1',
      path: 'evals/local_inference_compare/harness.py',
      symbol: 'InvalidComparison',
      lines: [49, 92],
      role: '实现 f96408c（`f96408c`）：围绕 `InvalidComparison` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-188-ev-2',
      path: 'tests/evals/test_local_inference_compare.py',
      symbol: 'test_partial_keyword_answer_is_not_evidence',
      lines: [673, 702],
      role: '测试 f96408c（`f96408c`）：围绕 `test_partial_keyword_answer_is_not_evidence` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '答案里有关键词，但流被截断，还能当性能评测成功样本吗？',
      body: [
        '本轮复核默认分支改动。建议验收：同样文本分别标正常结束、截断、过滤；后两者均不能记作完整证据。',
        '从固定提交（`f96408c`）源码可以看到，实现侧在 `evals/local_inference_compare/harness.py`（`InvalidComparison`）明确收口了这一边界，并由 `tests/evals/test_local_inference_compare.py` 中的 `test_partial_keyword_answer_is_not_evidence` 提供确定性对照测试。在工程落地时务必注意其适用范围：不代表不同模型整体质量。',
      ],
      evidence: ['t-188-ev-1', 't-188-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `f96408c` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不代表不同模型整体质量。',
      },
    },
  ],
  verification: {
    input: '固定提交 `f96408c` 的 `harness.py` 与 `test_local_inference_compare.py`：本轮复核默认分支改动。建议验收：同样文本分别标正常结束、截断、过滤；后两者均不能记作完整证据。',
    assertion: '实现路径（`InvalidComparison`）与对照用例（`test_partial_keyword_answer_is_not_evidence`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `f96408c` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不代表不同模型整体质量。',
  },
  invariants: [
    '围绕 `InvalidComparison` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不代表不同模型整体质量。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-188 (f96408c)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/f96408c40f1aed2a6b67c7561b9def9ae5a8da62',
      change: '【T-188 首次建立】拆解 Hermes「答案里有关键词，但流被截断，还能当性能评测成功样本吗？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
