import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-overlapping-gateway-session-usage',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'evals-observability',
  commitSha: '6b9bf830f7de71a4a72df00733fa15c942afbfde',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'jcode：新旧两代网关短时并行，会话诊断和用量哪个应保留？',
  subtitle: '拆解 `session_usage.rs` 与 `turns_tests.rs`（6b9bf83）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '新旧两代网关短时并行，会话诊断和用量哪个应保留？ 本轮复核默认分支改动。建议验收：让旧网关结束回执晚于新网关启动，再对照单代运行；核保留适用诊断并区分计数。',
  keyFindings: [
    '核心实现位于 `crates/jcode-serverless/src/gateway/session_usage.rs`（`6b9bf83` L6-33，符号 `collections`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-serverless/src/gateway/turns_tests.rs`（`6b9bf83` L251-280，符号 `rolling_preflight_error_tracks_only_a_known_session_without_admission`），覆盖最小验收条件与关键反例。',
    '适用边界：不用作账单。',
  ],
  sourceFiles: [
    {
      id: 't-274-ev-1',
      path: 'crates/jcode-serverless/src/gateway/session_usage.rs',
      symbol: 'collections',
      lines: [6, 33],
      role: '实现 6b9bf83（`6b9bf83`）：围绕 `collections` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-274-ev-2',
      path: 'crates/jcode-serverless/src/gateway/turns_tests.rs',
      symbol: 'rolling_preflight_error_tracks_only_a_known_session_without_admission',
      lines: [251, 280],
      role: '测试 6b9bf83（`6b9bf83`）：围绕 `rolling_preflight_error_tracks_only_a_known_session_without_admission` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '新旧两代网关短时并行，会话诊断和用量哪个应保留？',
      body: [
        '本轮复核默认分支改动。建议验收：让旧网关结束回执晚于新网关启动，再对照单代运行；核保留适用诊断并区分计数。',
        '从固定提交（`6b9bf83`）源码可以看到，实现侧在 `crates/jcode-serverless/src/gateway/session_usage.rs`（`collections`）明确收口了这一边界，并由 `crates/jcode-serverless/src/gateway/turns_tests.rs` 中的 `rolling_preflight_error_tracks_only_a_known_session_without_admission` 提供确定性对照测试。在工程落地时务必注意其适用范围：不用作账单。',
      ],
      evidence: ['t-274-ev-1', 't-274-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `6b9bf83` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不用作账单。',
      },
    },
  ],
  verification: {
    input: '固定提交 `6b9bf83` 的 `session_usage.rs` 与 `turns_tests.rs`：本轮复核默认分支改动。建议验收：让旧网关结束回执晚于新网关启动，再对照单代运行；核保留适用诊断并区分计数。',
    assertion: '实现路径（`collections`）与对照用例（`rolling_preflight_error_tracks_only_a_known_session_without_admission`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `6b9bf83` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不用作账单。',
  },
  invariants: [
    '围绕 `collections` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不用作账单。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-274 (6b9bf83)',
      url: 'https://github.com/1jehuang/jcode/commit/6b9bf830f7de71a4a72df00733fa15c942afbfde',
      change: '【T-274 首次建立】拆解 jcode「新旧两代网关短时并行，会话诊断和用量哪个应保留？」的固定提交实现与对照测试边界（静态核验）。',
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
