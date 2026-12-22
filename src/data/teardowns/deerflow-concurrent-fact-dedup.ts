import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-concurrent-fact-dedup',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'memory',
  commitSha: 'b15cec07e80b2f089c9d50ce905ddb4902b6574a',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow：并发写入期间，重复事实如何避免写两次？',
  subtitle: '拆解 `updater.py` 与 `test_memory_updater.py`（b15cec0）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '并发写入期间，重复事实如何避免写两次？ 本轮复核默认分支改动。建议验收：让另一写手插入同一事实，再提交原修改；提交前重验且旧内容不变，对照不同 scope。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/updater.py`（`b15cec0` L30-69，符号 `DuplicateFactIdError`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_memory_updater.py`（`b15cec0` L861-889，符号 `test_update_memory_fact_rejects_duplicate_without_changing_storage`），覆盖最小验收条件与关键反例。',
    '适用边界：不声称跨节点全局唯一。',
  ],
  sourceFiles: [
    {
      id: 't-173-ev-1',
      path: 'backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/updater.py',
      symbol: 'DuplicateFactIdError',
      lines: [30, 69],
      role: '实现 b15cec0（`b15cec0`）：围绕 `DuplicateFactIdError` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-173-ev-2',
      path: 'backend/tests/test_memory_updater.py',
      symbol: 'test_update_memory_fact_rejects_duplicate_without_changing_storage',
      lines: [861, 889],
      role: '测试 b15cec0（`b15cec0`）：围绕 `test_update_memory_fact_rejects_duplicate_without_changing_storage` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '并发写入期间，重复事实如何避免写两次？',
      body: [
        '本轮复核默认分支改动。建议验收：让另一写手插入同一事实，再提交原修改；提交前重验且旧内容不变，对照不同 scope。',
        '从固定提交（`b15cec0`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/agents/memory/backends/deermem/deermem/core/updater.py`（`DuplicateFactIdError`）明确收口了这一边界，并由 `backend/tests/test_memory_updater.py` 中的 `test_update_memory_fact_rejects_duplicate_without_changing_storage` 提供确定性对照测试。在工程落地时务必注意其适用范围：不声称跨节点全局唯一。',
      ],
      evidence: ['t-173-ev-1', 't-173-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b15cec0` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不声称跨节点全局唯一。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b15cec0` 的 `updater.py` 与 `test_memory_updater.py`：本轮复核默认分支改动。建议验收：让另一写手插入同一事实，再提交原修改；提交前重验且旧内容不变，对照不同 scope。',
    assertion: '实现路径（`DuplicateFactIdError`）与对照用例（`test_update_memory_fact_rejects_duplicate_without_changing_storage`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b15cec0` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不声称跨节点全局唯一。',
  },
  invariants: [
    '围绕 `DuplicateFactIdError` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不声称跨节点全局唯一。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-173 (b15cec0)',
      url: 'https://github.com/bytedance/deer-flow/commit/b15cec07e80b2f089c9d50ce905ddb4902b6574a',
      change: '【T-173 首次建立】拆解 DeerFlow「并发写入期间，重复事实如何避免写两次？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['memory-and-long-running', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
