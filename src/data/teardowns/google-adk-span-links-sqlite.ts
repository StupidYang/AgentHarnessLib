import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'google-adk-span-links-sqlite',
  repo: 'google/adk-python',
  repoUrl: 'https://github.com/google/adk-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '52f714b036cde36550269ccda275caac4a018507',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Google ADK：重启后怎样保留非父子 span 的关联？',
  subtitle: '拆解 `sqlite_span_exporter.py` 与 `test_sqlite_span_exporter.py`（52f714b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '重启后怎样保留非父子 span 的关联？ 本轮固定提交复核的行为变化。用两个 trace 的 span link 和属性写入再重启读取；对照旧 SQLite 无 links_json 与坏链接记录，不保证外部 OTLP 展示。',
  keyFindings: [
    '核心实现位于 `src/google/adk/telemetry/sqlite_span_exporter.py`（`52f714b` L102-137，符号 `_apply_migrations`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/unittests/telemetry/test_sqlite_span_exporter.py`（`52f714b` L1-66，符号 `_create_span`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-108-ev-1',
      path: 'src/google/adk/telemetry/sqlite_span_exporter.py',
      symbol: '_apply_migrations',
      lines: [102, 137],
      role: '实现 52f714b（`52f714b`）：围绕 `_apply_migrations` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-108-ev-2',
      path: 'tests/unittests/telemetry/test_sqlite_span_exporter.py',
      symbol: '_create_span',
      lines: [1, 66],
      role: '测试（`52f714b`）：围绕 `_create_span` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '重启后怎样保留非父子 span 的关联？',
      body: [
        '本轮固定提交复核的行为变化。用两个 trace 的 span link 和属性写入再重启读取；对照旧 SQLite 无 links_json 与坏链接记录，不保证外部 OTLP 展示。',
        '从固定提交（`52f714b`）源码可以看到，实现侧在 `src/google/adk/telemetry/sqlite_span_exporter.py`（`_apply_migrations`）明确收口了这一边界，并由 `tests/unittests/telemetry/test_sqlite_span_exporter.py` 中的 `_create_span` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-108-ev-1', 't-108-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `52f714b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `52f714b` 的 `sqlite_span_exporter.py` 与 `test_sqlite_span_exporter.py`：本轮固定提交复核的行为变化。用两个 trace 的 span link 和属性写入再重启读取；对照旧 SQLite 无 links_json 与坏链接记录，不保证外部 OTLP 展示。',
    assertion: '实现路径（`_apply_migrations`）与对照用例（`_create_span`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `52f714b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_apply_migrations` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-108 (52f714b)',
      url: 'https://github.com/google/adk-python/commit/52f714b036cde36550269ccda275caac4a018507',
      change: '【T-108 首次建立】拆解 Google ADK「重启后怎样保留非父子 span 的关联？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['google-adk-context-architecture'],
};

export default teardown;
