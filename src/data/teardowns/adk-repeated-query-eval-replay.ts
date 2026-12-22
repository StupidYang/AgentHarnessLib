import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'adk-repeated-query-eval-replay',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '03ea734a406cdd34b7ca076c435ef13c24cb0ea7',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Google ADK：一段评测同一句问两次，回放会不会错配？',
  subtitle: '拆解 `evaluation_generator.py` 与 `test_evaluation_generator.py`（03ea734）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '一段评测同一句问两次，回放会不会错配？ 本轮复核默认分支改动。建议验收：让相同查询出现两次并配不同结果，检查按出现顺序归属而非用文本去重。',
  keyFindings: [
    '核心实现位于 `src/google/adk/evaluation/evaluation_generator.py`（`03ea734` L13-40，符号 `__future__`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/evaluation/test_evaluation_generator.py`（`03ea734` L2516-2544，符号 `test_generate_responses_from_session_matches_repeated_queries_in_order`），覆盖最小验收条件与关键反例。',
    '适用边界：只覆盖评测重放。',
  ],
  sourceFiles: [
    {
      id: 't-238-ev-1',
      path: 'src/google/adk/evaluation/evaluation_generator.py',
      symbol: '__future__',
      lines: [13, 40],
      role: '实现 03ea734（`03ea734`）：围绕 `__future__` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-238-ev-2',
      path: 'tests/unittests/evaluation/test_evaluation_generator.py',
      symbol: 'test_generate_responses_from_session_matches_repeated_queries_in_order',
      lines: [2516, 2544],
      role: '测试 03ea734（`03ea734`）：围绕 `test_generate_responses_from_session_matches_repeated_queries_in_order` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '一段评测同一句问两次，回放会不会错配？',
      body: [
        '本轮复核默认分支改动。建议验收：让相同查询出现两次并配不同结果，检查按出现顺序归属而非用文本去重。',
        '从固定提交（`03ea734`）源码可以看到，实现侧在 `src/google/adk/evaluation/evaluation_generator.py`（`__future__`）明确收口了这一边界，并由 `tests/unittests/evaluation/test_evaluation_generator.py` 中的 `test_generate_responses_from_session_matches_repeated_queries_in_order` 提供确定性对照测试。在工程落地时务必注意其适用范围：只覆盖评测重放。',
      ],
      evidence: ['t-238-ev-1', 't-238-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `03ea734` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只覆盖评测重放。',
      },
    },
  ],
  verification: {
    input: '固定提交 `03ea734` 的 `evaluation_generator.py` 与 `test_evaluation_generator.py`：本轮复核默认分支改动。建议验收：让相同查询出现两次并配不同结果，检查按出现顺序归属而非用文本去重。',
    assertion: '实现路径（`__future__`）与对照用例（`test_generate_responses_from_session_matches_repeated_queries_in_order`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `03ea734` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只覆盖评测重放。',
  },
  invariants: [
    '围绕 `__future__` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只覆盖评测重放。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-238 (03ea734)',
      url: 'https://github.com/google/adk-python/commit/03ea734a406cdd34b7ca076c435ef13c24cb0ea7',
      change: '【T-238 首次建立】拆解 Google ADK「一段评测同一句问两次，回放会不会错配？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
