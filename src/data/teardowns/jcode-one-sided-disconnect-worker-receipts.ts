import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-one-sided-disconnect-worker-receipts',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '52a8e29acb0debb7ac4fa94b9887a16b6cae9693',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'jcode：执行链接一侧断开，完整 Worker 回执怎么在切换后交付？',
  subtitle: '拆解 `exec_worker.rs` 与 `rotation.rs`（52a8e29）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '执行链接一侧断开，完整 Worker 回执怎么在切换后交付？ 本轮复核默认分支改动。建议验收：分别断开控制端和回执路径，核切换中的原始回执归属与完成状态，不把旧连接继续存活作为条件。',
  keyFindings: [
    '核心实现位于 `crates/jcode-app-core/src/serverless_client/exec_worker.rs`（`52a8e29` L22-51，符号 `accepting`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-app-core/src/serverless_client/exec_worker/tests/rotation.rs`（`52a8e29` L1-30，符号 `rotation_drains_only_accepted_rpcs_and_keeps_cancels_on_the_old_socket`），覆盖最小验收条件与关键反例。',
    '适用边界：不测实际公网断线。',
  ],
  sourceFiles: [
    {
      id: 't-276-ev-1',
      path: 'crates/jcode-app-core/src/serverless_client/exec_worker.rs',
      symbol: 'accepting',
      lines: [22, 51],
      role: '实现 52a8e29（`52a8e29`）：围绕 `accepting` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-276-ev-2',
      path: 'crates/jcode-app-core/src/serverless_client/exec_worker/tests/rotation.rs',
      symbol: 'rotation_drains_only_accepted_rpcs_and_keeps_cancels_on_the_old_socket',
      lines: [1, 30],
      role: '测试 52a8e29（`52a8e29`）：围绕 `rotation_drains_only_accepted_rpcs_and_keeps_cancels_on_the_old_socket` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '执行链接一侧断开，完整 Worker 回执怎么在切换后交付？',
      body: [
        '本轮复核默认分支改动。建议验收：分别断开控制端和回执路径，核切换中的原始回执归属与完成状态，不把旧连接继续存活作为条件。',
        '从固定提交（`52a8e29`）源码可以看到，实现侧在 `crates/jcode-app-core/src/serverless_client/exec_worker.rs`（`accepting`）明确收口了这一边界，并由 `crates/jcode-app-core/src/serverless_client/exec_worker/tests/rotation.rs` 中的 `rotation_drains_only_accepted_rpcs_and_keeps_cancels_on_the_old_socket` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测实际公网断线。',
      ],
      evidence: ['t-276-ev-1', 't-276-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `52a8e29` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测实际公网断线。',
      },
    },
  ],
  verification: {
    input: '固定提交 `52a8e29` 的 `exec_worker.rs` 与 `rotation.rs`：本轮复核默认分支改动。建议验收：分别断开控制端和回执路径，核切换中的原始回执归属与完成状态，不把旧连接继续存活作为条件。',
    assertion: '实现路径（`accepting`）与对照用例（`rotation_drains_only_accepted_rpcs_and_keeps_cancels_on_the_old_socket`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `52a8e29` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测实际公网断线。',
  },
  invariants: [
    '围绕 `accepting` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测实际公网断线。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-276 (52a8e29)',
      url: 'https://github.com/1jehuang/jcode/commit/52a8e29acb0debb7ac4fa94b9887a16b6cae9693',
      change: '【T-276 首次建立】拆解 jcode「执行链接一侧断开，完整 Worker 回执怎么在切换后交付？」的固定提交实现与对照测试边界（静态核验）。',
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
