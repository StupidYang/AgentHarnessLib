import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-plugin-json-inventory',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '833450da93d47f6fbeb3a0610d3d1fb8afc600ce',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Codex：插件列表 JSON 为什么不总需要查目录？',
  subtitle: '拆解 `plugin_cmd.rs` 与 `plugin_cli.rs`（833450d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '插件列表 JSON 为什么不总需要查目录？ 本轮合入的行为变化。假安装清单有版本时只读 inventory，缺版本才查 catalog；记录调用与机器输出，不概括交互式列表。',
  keyFindings: [
    '核心实现位于 `codex-rs/cli/src/plugin_cmd.rs`（`833450d` L149-184，符号 `run_plugin_add`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/cli/tests/plugin_cli.rs`（`833450d` L1-63，符号 `marketplace_list_row`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-128-ev-1',
      path: 'codex-rs/cli/src/plugin_cmd.rs',
      symbol: 'run_plugin_add',
      lines: [149, 184],
      role: '实现 833450d（`833450d`）：围绕 `run_plugin_add` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-128-ev-2',
      path: 'codex-rs/cli/tests/plugin_cli.rs',
      symbol: 'marketplace_list_row',
      lines: [1, 63],
      role: '测试（`833450d`）：围绕 `marketplace_list_row` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '插件列表 JSON 为什么不总需要查目录？',
      body: [
        '本轮合入的行为变化。假安装清单有版本时只读 inventory，缺版本才查 catalog；记录调用与机器输出，不概括交互式列表。',
        '从固定提交（`833450d`）源码可以看到，实现侧在 `codex-rs/cli/src/plugin_cmd.rs`（`run_plugin_add`）明确收口了这一边界，并由 `codex-rs/cli/tests/plugin_cli.rs` 中的 `marketplace_list_row` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-128-ev-1', 't-128-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `833450d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `833450d` 的 `plugin_cmd.rs` 与 `plugin_cli.rs`：本轮合入的行为变化。假安装清单有版本时只读 inventory，缺版本才查 catalog；记录调用与机器输出，不概括交互式列表。',
    assertion: '实现路径（`run_plugin_add`）与对照用例（`marketplace_list_row`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `833450d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `run_plugin_add` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-128 (833450d)',
      url: 'https://github.com/openai/codex/commit/833450da93d47f6fbeb3a0610d3d1fb8afc600ce',
      change: '【T-128 首次建立】拆解 Codex「插件列表 JSON 为什么不总需要查目录？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['openai-unrolling-codex', 'openai-codex-platform'],
};

export default teardown;
