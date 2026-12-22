import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'helix-eval-quality-refresh',
  repo: 'didi/helixharness',
  repoUrl: 'https://github.com/didi/helixharness',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c19fa5b091bcf6c2bdcdc8ce576b04c743510458',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'HelixHarness：旧质量判定如何重验会话引用？',
  subtitle: '拆解 `telemetry_quality.py` 与 `test_telemetry_quality.py`（c19fa5b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '旧质量判定如何重验会话引用？ 本轮固定提交复核的行为变化。给原先纳入但会话哈希不合法的旧记录，以及合法哈希但账本缺片的记录；执行 refresh 比较自动准入、降级与哈希哨兵，不据此判模型质量。',
  keyFindings: [
    '核心实现位于 `helixharness-platform/eval/telemetry_quality.py`（`c19fa5b` L1-64，符号 `QualityStatus`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `helixharness-platform/eval/tests/test_telemetry_quality.py`（`c19fa5b` L1-47，符号 `test_valid_session_hash_preserves_partial_ledger`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-107-ev-1',
      path: 'helixharness-platform/eval/telemetry_quality.py',
      symbol: 'QualityStatus',
      lines: [1, 64],
      role: '实现 c19fa5b（`c19fa5b`）：围绕 `QualityStatus` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-107-ev-2',
      path: 'helixharness-platform/eval/tests/test_telemetry_quality.py',
      symbol: 'test_valid_session_hash_preserves_partial_ledger',
      lines: [1, 47],
      role: '测试（`c19fa5b`）：围绕 `test_valid_session_hash_preserves_partial_ledger` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '旧质量判定如何重验会话引用？',
      body: [
        '本轮固定提交复核的行为变化。给原先纳入但会话哈希不合法的旧记录，以及合法哈希但账本缺片的记录；执行 refresh 比较自动准入、降级与哈希哨兵，不据此判模型质量。',
        '从固定提交（`c19fa5b`）源码可以看到，实现侧在 `helixharness-platform/eval/telemetry_quality.py`（`QualityStatus`）明确收口了这一边界，并由 `helixharness-platform/eval/tests/test_telemetry_quality.py` 中的 `test_valid_session_hash_preserves_partial_ledger` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-107-ev-1', 't-107-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c19fa5b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c19fa5b` 的 `telemetry_quality.py` 与 `test_telemetry_quality.py`：本轮固定提交复核的行为变化。给原先纳入但会话哈希不合法的旧记录，以及合法哈希但账本缺片的记录；执行 refresh 比较自动准入、降级与哈希哨兵，不据此判模型质量。',
    assertion: '实现路径（`QualityStatus`）与对照用例（`test_valid_session_hash_preserves_partial_ledger`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c19fa5b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `QualityStatus` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-107 (c19fa5b)',
      url: 'https://github.com/didi/helixharness/commit/c19fa5b091bcf6c2bdcdc8ce576b04c743510458',
      change: '【T-107 首次建立】拆解 HelixHarness「旧质量判定如何重验会话引用？」的固定提交实现与对照测试边界（静态核验）。',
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
