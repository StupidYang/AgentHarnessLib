import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'hermes-tool-round-shared-budget',
  repo: 'NousResearch/hermes-agent',
  repoUrl: 'https://github.com/NousResearch/hermes-agent',
  language: 'Python',
  subsystem: 'compaction',
  commitSha: '6ecdb1f596d3f645d7161aac75080e2d92f5d49d',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Hermes：每条工具结果都不大，为何合在一起仍超回合预算？',
  subtitle: '拆解 `context_compressor_prune.py` 与 `test_turn_identity_projection.py`（6ecdb1f）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '每条工具结果都不大，为何合在一起仍超回合预算？ 本轮默认分支改动。建议验收：输入多条中型结果，验证合计阈值而不是逐条限额；保留已保护内容，边界用固定 fixture，不外推真实 Token 量。',
  keyFindings: [
    '核心实现位于 `agent/context_compressor_prune.py`（`6ecdb1f` L47-102，符号 `_search_fields`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/agent/test_turn_identity_projection.py`（`6ecdb1f` L29-58，符号 `test_uidless_projection_shrinks_collectively_large_tool_round`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-138-ev-1',
      path: 'agent/context_compressor_prune.py',
      symbol: '_search_fields',
      lines: [47, 102],
      role: '实现（`6ecdb1f`）：围绕 `_search_fields` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-138-ev-2',
      path: 'tests/agent/test_turn_identity_projection.py',
      symbol: 'test_uidless_projection_shrinks_collectively_large_tool_round',
      lines: [29, 58],
      role: '测试（`6ecdb1f`）：围绕 `test_uidless_projection_shrinks_collectively_large_tool_round` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '每条工具结果都不大，为何合在一起仍超回合预算？',
      body: [
        '本轮默认分支改动。建议验收：输入多条中型结果，验证合计阈值而不是逐条限额；保留已保护内容，边界用固定 fixture，不外推真实 Token 量。',
        '从固定提交（`6ecdb1f`）源码可以看到，实现侧在 `agent/context_compressor_prune.py`（`_search_fields`）明确收口了这一边界，并由 `tests/agent/test_turn_identity_projection.py` 中的 `test_uidless_projection_shrinks_collectively_large_tool_round` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-138-ev-1', 't-138-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `6ecdb1f` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `6ecdb1f` 的 `context_compressor_prune.py` 与 `test_turn_identity_projection.py`：本轮默认分支改动。建议验收：输入多条中型结果，验证合计阈值而不是逐条限额；保留已保护内容，边界用固定 fixture，不外推真实 Token 量。',
    assertion: '实现路径（`_search_fields`）与对照用例（`test_uidless_projection_shrinks_collectively_large_tool_round`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `6ecdb1f` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_search_fields` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-138 (6ecdb1f)',
      url: 'https://github.com/NousResearch/hermes-agent/commit/6ecdb1f596d3f645d7161aac75080e2d92f5d49d',
      change: '【T-138 首次建立】拆解 Hermes「每条工具结果都不大，为何合在一起仍超回合预算？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['context-engineering', 'agent-loop-protocol'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
