import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openviking-prompt-schema-model-cache',
  repo: 'volcengine/OpenViking',
  repoUrl: 'https://github.com/volcengine/OpenViking',
  language: 'Python',
  subsystem: 'memory',
  commitSha: '99d79b4c8b0c084e37fa9da325f70ef17b9fb5f9',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenViking：事实提取跨提交复用 schema 对象时，怎么不混用不同模式？',
  subtitle: '拆解 `extract_loop.py` 与 `test_prompt_schema_cache.py`（99d79b4）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '事实提取跨提交复用 schema 对象时，怎么不混用不同模式？ 本轮复核默认分支改动。建议验收：相同配置复用、schema 变化重建，对照缓存容量及命中条件。',
  keyFindings: [
    '核心实现位于 `openviking/session/memory/extract_loop.py`（`99d79b4` L7-48，符号 `import`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/session/memory/test_prompt_schema_cache.py`（`99d79b4` L1-42，符号 `import`），覆盖最小验收条件与关键反例。',
    '适用边界：不等同模型 KV 缓存。',
  ],
  sourceFiles: [
    {
      id: 't-259-ev-1',
      path: 'openviking/session/memory/extract_loop.py',
      symbol: 'import',
      lines: [7, 48],
      role: '实现 99d79b4（`99d79b4`）：围绕 `import` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-259-ev-2',
      path: 'tests/session/memory/test_prompt_schema_cache.py',
      symbol: 'import',
      lines: [1, 42],
      role: '测试 99d79b4（`99d79b4`）：围绕 `import` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '事实提取跨提交复用 schema 对象时，怎么不混用不同模式？',
      body: [
        '本轮复核默认分支改动。建议验收：相同配置复用、schema 变化重建，对照缓存容量及命中条件。',
        '从固定提交（`99d79b4`）源码可以看到，实现侧在 `openviking/session/memory/extract_loop.py`（`import`）明确收口了这一边界，并由 `tests/session/memory/test_prompt_schema_cache.py` 中的 `import` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等同模型 KV 缓存。',
      ],
      evidence: ['t-259-ev-1', 't-259-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `99d79b4` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等同模型 KV 缓存。',
      },
    },
  ],
  verification: {
    input: '固定提交 `99d79b4` 的 `extract_loop.py` 与 `test_prompt_schema_cache.py`：本轮复核默认分支改动。建议验收：相同配置复用、schema 变化重建，对照缓存容量及命中条件。',
    assertion: '实现路径（`import`）与对照用例（`import`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `99d79b4` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等同模型 KV 缓存。',
  },
  invariants: [
    '围绕 `import` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等同模型 KV 缓存。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-259 (99d79b4)',
      url: 'https://github.com/volcengine/OpenViking/commit/99d79b4c8b0c084e37fa9da325f70ef17b9fb5f9',
      change: '【T-259 首次建立】拆解 OpenViking「事实提取跨提交复用 schema 对象时，怎么不混用不同模式？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-agent-memory'],
};

export default teardown;
