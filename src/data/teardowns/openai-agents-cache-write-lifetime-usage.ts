import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-cache-write-lifetime-usage',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'd77e5fb153e4faf6f8e2e695b96466b5deef8fca',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：缓存写入按有效期计费时，用量合并为什么要保留分桶？',
  subtitle: '拆解 `usage.py` 与 `test_usage.py`（d77e5fb）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '缓存写入按有效期计费时，用量合并为什么要保留分桶？ 本轮复核默认分支改动。建议验收：分别录入 30 分钟和更长写缓存用量，汇总后每桶仍独立且不重复计算总量。',
  keyFindings: [
    '核心实现位于 `src/agents/usage.py`（`d77e5fb` L9-51，符号 `_raw_usage_snapshot`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_usage.py`（`d77e5fb` L638-666，符号 `test_cache_write_lifetimes_survive_aggregation_and_deltas`），覆盖最小验收条件与关键反例。',
    '适用边界：只核 SDK 聚合，不报价格。',
  ],
  sourceFiles: [
    {
      id: 't-216-ev-1',
      path: 'src/agents/usage.py',
      symbol: '_raw_usage_snapshot',
      lines: [9, 51],
      role: '实现 d77e5fb（`d77e5fb`）：围绕 `_raw_usage_snapshot` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-216-ev-2',
      path: 'tests/test_usage.py',
      symbol: 'test_cache_write_lifetimes_survive_aggregation_and_deltas',
      lines: [638, 666],
      role: '测试 d77e5fb（`d77e5fb`）：围绕 `test_cache_write_lifetimes_survive_aggregation_and_deltas` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '缓存写入按有效期计费时，用量合并为什么要保留分桶？',
      body: [
        '本轮复核默认分支改动。建议验收：分别录入 30 分钟和更长写缓存用量，汇总后每桶仍独立且不重复计算总量。',
        '从固定提交（`d77e5fb`）源码可以看到，实现侧在 `src/agents/usage.py`（`_raw_usage_snapshot`）明确收口了这一边界，并由 `tests/test_usage.py` 中的 `test_cache_write_lifetimes_survive_aggregation_and_deltas` 提供确定性对照测试。在工程落地时务必注意其适用范围：只核 SDK 聚合，不报价格。',
      ],
      evidence: ['t-216-ev-1', 't-216-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `d77e5fb` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只核 SDK 聚合，不报价格。',
      },
    },
  ],
  verification: {
    input: '固定提交 `d77e5fb` 的 `usage.py` 与 `test_usage.py`：本轮复核默认分支改动。建议验收：分别录入 30 分钟和更长写缓存用量，汇总后每桶仍独立且不重复计算总量。',
    assertion: '实现路径（`_raw_usage_snapshot`）与对照用例（`test_cache_write_lifetimes_survive_aggregation_and_deltas`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `d77e5fb` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只核 SDK 聚合，不报价格。',
  },
  invariants: [
    '围绕 `_raw_usage_snapshot` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只核 SDK 聚合，不报价格。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-216 (d77e5fb)',
      url: 'https://github.com/openai/openai-agents-python/commit/d77e5fb153e4faf6f8e2e695b96466b5deef8fca',
      change: '【T-216 首次建立】拆解 OpenAI Agents SDK「缓存写入按有效期计费时，用量合并为什么要保留分桶？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
