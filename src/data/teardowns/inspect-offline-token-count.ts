import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'inspect-offline-token-count',
  repo: 'UKGovernmentBEIS/inspect_ai',
  repoUrl: 'https://github.com/UKGovernmentBEIS/inspect_ai',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '848b5e9995eef0b540a949b6d5c9b2284bb29d0b',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Inspect AI：离线评测没有 BPE 缓存，怎样让本地用例仍可跑？',
  subtitle: '拆解 `_tokens.py` 与 `test_token_counting.py`（848b5e9）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '离线评测没有 BPE 缓存，怎样让本地用例仍可跑？ 本轮合入的行为变化。封装 tiktoken 加载失败，对比正常缓存和冷启动离线；把估计与精确计数分开，不能据此声明真实模型受测。',
  keyFindings: [
    '核心实现位于 `src/inspect_ai/model/_tokens.py`（`848b5e9` L1-80，符号 `count_tokens`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/model/test_token_counting.py`（`848b5e9` L1-91，符号 `test_count_text_tokens_with_special_tokens`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-119-ev-1',
      path: 'src/inspect_ai/model/_tokens.py',
      symbol: 'count_tokens',
      lines: [1, 80],
      role: '实现 848b5e9（`848b5e9`）：围绕 `count_tokens` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-119-ev-2',
      path: 'tests/model/test_token_counting.py',
      symbol: 'test_count_text_tokens_with_special_tokens',
      lines: [1, 91],
      role: '测试（`848b5e9`）：围绕 `test_count_text_tokens_with_special_tokens` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '离线评测没有 BPE 缓存，怎样让本地用例仍可跑？',
      body: [
        '本轮合入的行为变化。封装 tiktoken 加载失败，对比正常缓存和冷启动离线；把估计与精确计数分开，不能据此声明真实模型受测。',
        '从固定提交（`848b5e9`）源码可以看到，实现侧在 `src/inspect_ai/model/_tokens.py`（`count_tokens`）明确收口了这一边界，并由 `tests/model/test_token_counting.py` 中的 `test_count_text_tokens_with_special_tokens` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-119-ev-1', 't-119-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `848b5e9` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `848b5e9` 的 `_tokens.py` 与 `test_token_counting.py`：本轮合入的行为变化。封装 tiktoken 加载失败，对比正常缓存和冷启动离线；把估计与精确计数分开，不能据此声明真实模型受测。',
    assertion: '实现路径（`count_tokens`）与对照用例（`test_count_text_tokens_with_special_tokens`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `848b5e9` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `count_tokens` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-119 (848b5e9)',
      url: 'https://github.com/UKGovernmentBEIS/inspect_ai/commit/848b5e9995eef0b540a949b6d5c9b2284bb29d0b',
      change: '【T-119 首次建立】拆解 Inspect AI「离线评测没有 BPE 缓存，怎样让本地用例仍可跑？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-demystifying-evals'],
};

export default teardown;
