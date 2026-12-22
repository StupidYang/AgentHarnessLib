import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agentteams-jsonl-unicode-line-boundary',
  repo: 'agentscope-ai/AgentTeams',
  repoUrl: 'https://github.com/agentscope-ai/AgentTeams',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '192d1b8215bebdbb2b741c95d63a0631a41eb482',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'AgentTeams：文本里的 Unicode 分隔符为什么不是 JSONL 换行？',
  subtitle: '拆解 `export-debug-log.py` 与 `test_export_debug_log.py`（192d1b8）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '文本里的 Unicode 分隔符为什么不是 JSONL 换行？ 本轮复核默认分支改动。建议验收：在一条字符串里放 Unicode 行分隔符并混用真实记录边界，核条数和内容不碎。',
  keyFindings: [
    '核心实现位于 `scripts/export-debug-log.py`（`192d1b8` L524-593，符号 `export_copaw_sessions`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_export_debug_log.py`（`192d1b8` L38-65，符号 `SessionExportTests`），覆盖最小验收条件与关键反例。',
    '适用边界：只针对导出路径。',
  ],
  sourceFiles: [
    {
      id: 't-233-ev-1',
      path: 'scripts/export-debug-log.py',
      symbol: 'export_copaw_sessions',
      lines: [524, 593],
      role: '实现 192d1b8（`192d1b8`）：围绕 `export_copaw_sessions` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-233-ev-2',
      path: 'tests/test_export_debug_log.py',
      symbol: 'SessionExportTests',
      lines: [38, 65],
      role: '测试 192d1b8（`192d1b8`）：围绕 `SessionExportTests` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '文本里的 Unicode 分隔符为什么不是 JSONL 换行？',
      body: [
        '本轮复核默认分支改动。建议验收：在一条字符串里放 Unicode 行分隔符并混用真实记录边界，核条数和内容不碎。',
        '从固定提交（`192d1b8`）源码可以看到，实现侧在 `scripts/export-debug-log.py`（`export_copaw_sessions`）明确收口了这一边界，并由 `tests/test_export_debug_log.py` 中的 `SessionExportTests` 提供确定性对照测试。在工程落地时务必注意其适用范围：只针对导出路径。',
      ],
      evidence: ['t-233-ev-1', 't-233-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `192d1b8` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只针对导出路径。',
      },
    },
  ],
  verification: {
    input: '固定提交 `192d1b8` 的 `export-debug-log.py` 与 `test_export_debug_log.py`：本轮复核默认分支改动。建议验收：在一条字符串里放 Unicode 行分隔符并混用真实记录边界，核条数和内容不碎。',
    assertion: '实现路径（`export_copaw_sessions`）与对照用例（`SessionExportTests`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `192d1b8` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只针对导出路径。',
  },
  invariants: [
    '围绕 `export_copaw_sessions` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只针对导出路径。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-233 (192d1b8)',
      url: 'https://github.com/agentscope-ai/AgentTeams/commit/192d1b8215bebdbb2b741c95d63a0631a41eb482',
      change: '【T-233 首次建立】拆解 AgentTeams「文本里的 Unicode 分隔符为什么不是 JSONL 换行？」的固定提交实现与对照测试边界（静态核验）。',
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
