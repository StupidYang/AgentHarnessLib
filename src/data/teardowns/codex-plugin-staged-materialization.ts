import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-plugin-staged-materialization',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'dd903e6e6dda366c9d1c2346b0e0e3459146a4e0',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'Codex：安装插件时如何分开下载包、物化、安装回执？',
  subtitle: '拆解 `store.rs` 与 `store_tests.rs`（dd903e6）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '安装插件时如何分开下载包、物化、安装回执？ 本轮合入的行为变化。用临时目录和模拟远端检查显式安装与同步，包校验失败不得当成本地安装成功；不运行插件，不外推线上服务。',
  keyFindings: [
    '核心实现位于 `codex-rs/plugin-materialization/src/store.rs`（`dd903e6` L1-90，符号 `persisted_remote_plugin_id`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/plugin-materialization/src/store_tests.rs`（`dd903e6` L1-32，符号 `write_plugin_with_version`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-125-ev-1',
      path: 'codex-rs/plugin-materialization/src/store.rs',
      symbol: 'persisted_remote_plugin_id',
      lines: [1, 90],
      role: '实现 dd903e6（`dd903e6`）：围绕 `persisted_remote_plugin_id` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-125-ev-2',
      path: 'codex-rs/plugin-materialization/src/store_tests.rs',
      symbol: 'write_plugin_with_version',
      lines: [1, 32],
      role: '测试（`dd903e6`）：围绕 `write_plugin_with_version` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '安装插件时如何分开下载包、物化、安装回执？',
      body: [
        '本轮合入的行为变化。用临时目录和模拟远端检查显式安装与同步，包校验失败不得当成本地安装成功；不运行插件，不外推线上服务。',
        '从固定提交（`dd903e6`）源码可以看到，实现侧在 `codex-rs/plugin-materialization/src/store.rs`（`persisted_remote_plugin_id`）明确收口了这一边界，并由 `codex-rs/plugin-materialization/src/store_tests.rs` 中的 `write_plugin_with_version` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-125-ev-1', 't-125-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `dd903e6` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `dd903e6` 的 `store.rs` 与 `store_tests.rs`：本轮合入的行为变化。用临时目录和模拟远端检查显式安装与同步，包校验失败不得当成本地安装成功；不运行插件，不外推线上服务。',
    assertion: '实现路径（`persisted_remote_plugin_id`）与对照用例（`write_plugin_with_version`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `dd903e6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `persisted_remote_plugin_id` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-125 (dd903e6)',
      url: 'https://github.com/openai/codex/commit/dd903e6e6dda366c9d1c2346b0e0e3459146a4e0',
      change: '【T-125 首次建立】拆解 Codex「安装插件时如何分开下载包、物化、安装回执？」的固定提交实现与对照测试边界（静态核验）。',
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
