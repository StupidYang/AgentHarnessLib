import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-hosted-silent-reasoning-retry',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '69abf85968aa9bc2d136424d342fd1fccfe3f25c',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'jcode：流只有不可见的推理进度时，过载重试还能留在本轮吗？',
  subtitle: '拆解 `native_transport.rs` 与 `live_routes_tests.rs`（69abf85）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '流只有不可见的推理进度时，过载重试还能留在本轮吗？ 本轮复核默认分支改动。建议验收：对照可见输出前的过载和出现工具回执后失败，核可重试分支与终态记录。',
  keyFindings: [
    '核心实现位于 `crates/jcode-app-core/src/serverless_runtime/native_transport.rs`（`69abf85` L158-214，符号 `fmt`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-app-core/src/serverless_runtime/live_routes_tests.rs`（`69abf85` L646-675，符号 `byok_gateway_retries_overload_after_clock_without_replaying_tool`），覆盖最小验收条件与关键反例。',
    '适用边界：仅测试特定流协议。',
  ],
  sourceFiles: [
    {
      id: 't-277-ev-1',
      path: 'crates/jcode-app-core/src/serverless_runtime/native_transport.rs',
      symbol: 'fmt',
      lines: [158, 214],
      role: '实现 69abf85（`69abf85`）：围绕 `fmt` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-277-ev-2',
      path: 'crates/jcode-app-core/src/serverless_runtime/live_routes_tests.rs',
      symbol: 'byok_gateway_retries_overload_after_clock_without_replaying_tool',
      lines: [646, 675],
      role: '测试 69abf85（`69abf85`）：围绕 `byok_gateway_retries_overload_after_clock_without_replaying_tool` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '流只有不可见的推理进度时，过载重试还能留在本轮吗？',
      body: [
        '本轮复核默认分支改动。建议验收：对照可见输出前的过载和出现工具回执后失败，核可重试分支与终态记录。',
        '从固定提交（`69abf85`）源码可以看到，实现侧在 `crates/jcode-app-core/src/serverless_runtime/native_transport.rs`（`fmt`）明确收口了这一边界，并由 `crates/jcode-app-core/src/serverless_runtime/live_routes_tests.rs` 中的 `byok_gateway_retries_overload_after_clock_without_replaying_tool` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅测试特定流协议。',
      ],
      evidence: ['t-277-ev-1', 't-277-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `69abf85` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅测试特定流协议。',
      },
    },
  ],
  verification: {
    input: '固定提交 `69abf85` 的 `native_transport.rs` 与 `live_routes_tests.rs`：本轮复核默认分支改动。建议验收：对照可见输出前的过载和出现工具回执后失败，核可重试分支与终态记录。',
    assertion: '实现路径（`fmt`）与对照用例（`byok_gateway_retries_overload_after_clock_without_replaying_tool`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `69abf85` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅测试特定流协议。',
  },
  invariants: [
    '围绕 `fmt` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅测试特定流协议。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-277 (69abf85)',
      url: 'https://github.com/1jehuang/jcode/commit/69abf85968aa9bc2d136424d342fd1fccfe3f25c',
      change: '【T-277 首次建立】拆解 jcode「流只有不可见的推理进度时，过载重试还能留在本轮吗？」的固定提交实现与对照测试边界（静态核验）。',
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
