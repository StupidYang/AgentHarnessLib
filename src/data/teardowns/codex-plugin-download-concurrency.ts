import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-plugin-download-concurrency',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'a4b1d1879f9bb9f082e6930a55fdacea9a747cca',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Codex：插件并行同步会不会把请求一次全打出去？',
  subtitle: '拆解 `reconcile.rs` 与 `reconcile_tests.rs`（a4b1d18）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '插件并行同步会不会把请求一次全打出去？ 本轮默认分支改动。建议验收：用多个插件和人为阻塞下载，验不同插件可并行但波次有上限；不涉及凭据与校验绕过，真实 CDN 限流另测。',
  keyFindings: [
    '核心实现位于 `codex-rs/plugin-materialization/src/reconcile.rs`（`a4b1d18` L11-70，符号 `download_limit`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/plugin-materialization/src/reconcile_tests.rs`（`a4b1d18` L24-54，符号 `distinct_plugins_download_concurrently`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-151-ev-1',
      path: 'codex-rs/plugin-materialization/src/reconcile.rs',
      symbol: 'download_limit',
      lines: [11, 70],
      role: '实现（`a4b1d18`）：围绕 `download_limit` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-151-ev-2',
      path: 'codex-rs/plugin-materialization/src/reconcile_tests.rs',
      symbol: 'distinct_plugins_download_concurrently',
      lines: [24, 54],
      role: '测试（`a4b1d18`）：围绕 `distinct_plugins_download_concurrently` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '插件并行同步会不会把请求一次全打出去？',
      body: [
        '本轮默认分支改动。建议验收：用多个插件和人为阻塞下载，验不同插件可并行但波次有上限；不涉及凭据与校验绕过，真实 CDN 限流另测。',
        '从固定提交（`a4b1d18`）源码可以看到，实现侧在 `codex-rs/plugin-materialization/src/reconcile.rs`（`download_limit`）明确收口了这一边界，并由 `codex-rs/plugin-materialization/src/reconcile_tests.rs` 中的 `distinct_plugins_download_concurrently` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-151-ev-1', 't-151-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `a4b1d18` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `a4b1d18` 的 `reconcile.rs` 与 `reconcile_tests.rs`：本轮默认分支改动。建议验收：用多个插件和人为阻塞下载，验不同插件可并行但波次有上限；不涉及凭据与校验绕过，真实 CDN 限流另测。',
    assertion: '实现路径（`download_limit`）与对照用例（`distinct_plugins_download_concurrently`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `a4b1d18` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `download_limit` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-151 (a4b1d18)',
      url: 'https://github.com/openai/codex/commit/a4b1d1879f9bb9f082e6930a55fdacea9a747cca',
      change: '【T-151 首次建立】拆解 Codex「插件并行同步会不会把请求一次全打出去？」的固定提交实现与对照测试边界（静态核验）。',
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
