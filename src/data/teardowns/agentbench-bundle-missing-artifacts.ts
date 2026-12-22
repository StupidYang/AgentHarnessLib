import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentbench-bundle-missing-artifacts',
  repo: 'takahashijake/AgentBench',
  repoUrl: 'https://github.com/takahashijake/AgentBench',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: 'e659b27f808c7e7292688ae0ef352ac396f8dd52',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'AgentBench：数据库还在，证据目录不在，能不能发布结果包？',
  subtitle: '拆解 `result_bundles.py` 与 `test_result_bundles.py`（e659b27）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '数据库还在，证据目录不在，能不能发布结果包？ 清单外首次查证，并非本周发布。导出完整对照，再移走一个 trial 的产物目录，预期报具体缺失且不生成包；不证明已存在的每个产物完整或可复现。',
  keyFindings: [
    '核心实现位于 `src/agentbench/result_bundles.py`（`e659b27` L297-322，符号 `_artifact_files`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_result_bundles.py`（`e659b27` L191-216，符号 `test_result_bundle_export_rejects_missing_run_artifacts`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-162-ev-1',
      path: 'src/agentbench/result_bundles.py',
      symbol: '_artifact_files',
      lines: [297, 322],
      role: '实现（`e659b27`）：围绕 `_artifact_files` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-162-ev-2',
      path: 'tests/test_result_bundles.py',
      symbol: 'test_result_bundle_export_rejects_missing_run_artifacts',
      lines: [191, 216],
      role: '测试（`e659b27`）：围绕 `test_result_bundle_export_rejects_missing_run_artifacts` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '数据库还在，证据目录不在，能不能发布结果包？',
      body: [
        '清单外首次查证，并非本周发布。导出完整对照，再移走一个 trial 的产物目录，预期报具体缺失且不生成包；不证明已存在的每个产物完整或可复现。',
        '从固定提交（`e659b27`）源码可以看到，实现侧在 `src/agentbench/result_bundles.py`（`_artifact_files`）明确收口了这一边界，并由 `tests/test_result_bundles.py` 中的 `test_result_bundle_export_rejects_missing_run_artifacts` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-162-ev-1', 't-162-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `e659b27` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `e659b27` 的 `result_bundles.py` 与 `test_result_bundles.py`：清单外首次查证，并非本周发布。导出完整对照，再移走一个 trial 的产物目录，预期报具体缺失且不生成包；不证明已存在的每个产物完整或可复现。',
    assertion: '实现路径（`_artifact_files`）与对照用例（`test_result_bundle_export_rejects_missing_run_artifacts`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `e659b27` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_artifact_files` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-162 (e659b27)',
      url: 'https://github.com/takahashijake/AgentBench/commit/e659b27f808c7e7292688ae0ef352ac396f8dd52',
      change: '【T-162 首次建立】拆解 AgentBench「数据库还在，证据目录不在，能不能发布结果包？」的固定提交实现与对照测试边界（静态核验）。',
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
