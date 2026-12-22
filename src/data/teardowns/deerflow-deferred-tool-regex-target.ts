import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-deferred-tool-regex-target',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'retrieval',
  commitSha: 'a71aaf850ecebc76acf95b2812b88bad609b55df',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'DeerFlow：带结尾锚点的搜索到底匹配工具名还是含描述的整行？',
  subtitle: '拆解 `tool_search.py` 与 `test_deferred_catalog_regex_limits.py`（a71aaf8）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '带结尾锚点的搜索到底匹配工具名还是含描述的整行？ 本轮复核默认分支改动。建议验收：给同名后缀与只在描述出现的词，分别查结尾锚点和普通搜索；核匹配对象。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/tools/builtins/tool_search.py`（`a71aaf8` L163-202，符号 `_rank_catalog_keywords`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_deferred_catalog_regex_limits.py`（`a71aaf8` L127-144，符号 `test_regex_compatibility_matches_stdlib`），覆盖最小验收条件与关键反例。',
    '适用边界：不做线上性能压测。',
  ],
  sourceFiles: [
    {
      id: 't-268-ev-1',
      path: 'backend/packages/harness/deerflow/tools/builtins/tool_search.py',
      symbol: '_rank_catalog_keywords',
      lines: [163, 202],
      role: '实现 a71aaf8（`a71aaf8`）：围绕 `_rank_catalog_keywords` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-268-ev-2',
      path: 'backend/tests/test_deferred_catalog_regex_limits.py',
      symbol: 'test_regex_compatibility_matches_stdlib',
      lines: [127, 144],
      role: '测试 a71aaf8（`a71aaf8`）：围绕 `test_regex_compatibility_matches_stdlib` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '带结尾锚点的搜索到底匹配工具名还是含描述的整行？',
      body: [
        '本轮复核默认分支改动。建议验收：给同名后缀与只在描述出现的词，分别查结尾锚点和普通搜索；核匹配对象。',
        '从固定提交（`a71aaf8`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/tools/builtins/tool_search.py`（`_rank_catalog_keywords`）明确收口了这一边界，并由 `backend/tests/test_deferred_catalog_regex_limits.py` 中的 `test_regex_compatibility_matches_stdlib` 提供确定性对照测试。在工程落地时务必注意其适用范围：不做线上性能压测。',
      ],
      evidence: ['t-268-ev-1', 't-268-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a71aaf8` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不做线上性能压测。',
      },
    },
  ],
  verification: {
    input: '固定提交 `a71aaf8` 的 `tool_search.py` 与 `test_deferred_catalog_regex_limits.py`：本轮复核默认分支改动。建议验收：给同名后缀与只在描述出现的词，分别查结尾锚点和普通搜索；核匹配对象。',
    assertion: '实现路径（`_rank_catalog_keywords`）与对照用例（`test_regex_compatibility_matches_stdlib`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a71aaf8` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不做线上性能压测。',
  },
  invariants: [
    '围绕 `_rank_catalog_keywords` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不做线上性能压测。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-268 (a71aaf8)',
      url: 'https://github.com/bytedance/deer-flow/commit/a71aaf850ecebc76acf95b2812b88bad609b55df',
      change: '【T-268 首次建立】拆解 DeerFlow「带结尾锚点的搜索到底匹配工具名还是含描述的整行？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'tools-and-mcp'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
