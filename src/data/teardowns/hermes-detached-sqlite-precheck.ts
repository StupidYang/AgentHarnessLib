import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-detached-sqlite-precheck',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c566a23edc2d9082198fbd4439adc32e4865eb38',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Hermes：结果去重为什么先用只读连接、没有就跳过快路径？',
  subtitle: '拆解 `_holder.py` 与 `test_detached_result_precheck.py`（c566a23）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '结果去重为什么先用只读连接、没有就跳过快路径？ 本轮固定提交复核的行为变化。模拟池中有独立 reader 与没有 reader 两组，观察 writer 是否被快路径读取；再验写入最终判断，不外推跨进程锁争用。',
  keyFindings: [
    '核心实现位于 `persistence/sqlite/_holder.py`（`c566a23` L111-146，符号 `_ensure_test_isolation`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/persistence_sqlite/conversation/test_detached_result_precheck.py`（`c566a23` L1-43，符号 `_seed_lineage`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-126-ev-1',
      path: 'persistence/sqlite/_holder.py',
      symbol: '_ensure_test_isolation',
      lines: [111, 146],
      role: '实现 c566a23（`c566a23`）：围绕 `_ensure_test_isolation` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-126-ev-2',
      path: 'tests/persistence_sqlite/conversation/test_detached_result_precheck.py',
      symbol: '_seed_lineage',
      lines: [1, 43],
      role: '测试（`c566a23`）：围绕 `_seed_lineage` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '结果去重为什么先用只读连接、没有就跳过快路径？',
      body: [
        '本轮固定提交复核的行为变化。模拟池中有独立 reader 与没有 reader 两组，观察 writer 是否被快路径读取；再验写入最终判断，不外推跨进程锁争用。',
        '从固定提交（`c566a23`）源码可以看到，实现侧在 `persistence/sqlite/_holder.py`（`_ensure_test_isolation`）明确收口了这一边界，并由 `tests/persistence_sqlite/conversation/test_detached_result_precheck.py` 中的 `_seed_lineage` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-126-ev-1', 't-126-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c566a23` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c566a23` 的 `_holder.py` 与 `test_detached_result_precheck.py`：本轮固定提交复核的行为变化。模拟池中有独立 reader 与没有 reader 两组，观察 writer 是否被快路径读取；再验写入最终判断，不外推跨进程锁争用。',
    assertion: '实现路径（`_ensure_test_isolation`）与对照用例（`_seed_lineage`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c566a23` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_ensure_test_isolation` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-126 (c566a23)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/c566a23edc2d9082198fbd4439adc32e4865eb38',
      change: '【T-126 首次建立】拆解 Hermes「结果去重为什么先用只读连接、没有就跳过快路径？」的固定提交实现与对照测试边界（静态核验）。',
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
