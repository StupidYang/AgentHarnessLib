import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-session-switch-callback-boundary',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '9e33c884f319f459d396fad8b8042fb84c720549',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'jcode：切会话成功后，旧 SDK 回调还能写到新会话吗？',
  subtitle: '拆解 `client_session.rs` 与 `client_session_tests.rs`（9e33c88）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '切会话成功后，旧 SDK 回调还能写到新会话吗？ 本轮复核默认分支改动。建议验收：留旧回调未结束并切换，观察成功回执前先退役旧回调，再投新回调作对照。',
  keyFindings: [
    '核心实现位于 `crates/jcode-app-core/src/server/client_session.rs`（`9e33c88` L152-183，符号 `switch_client_session`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-app-core/src/server/client_session_tests.rs`（`9e33c88` L29-58，符号 `switching_sessions_retires_only_the_departing_sdk_owner`），覆盖最小验收条件与关键反例。',
    '适用边界：不验证移动端网络。',
  ],
  sourceFiles: [
    {
      id: 't-189-ev-1',
      path: 'crates/jcode-app-core/src/server/client_session.rs',
      symbol: 'switch_client_session',
      lines: [152, 183],
      role: '实现 9e33c88（`9e33c88`）：围绕 `switch_client_session` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-189-ev-2',
      path: 'crates/jcode-app-core/src/server/client_session_tests.rs',
      symbol: 'switching_sessions_retires_only_the_departing_sdk_owner',
      lines: [29, 58],
      role: '测试 9e33c88（`9e33c88`）：围绕 `switching_sessions_retires_only_the_departing_sdk_owner` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '切会话成功后，旧 SDK 回调还能写到新会话吗？',
      body: [
        '本轮复核默认分支改动。建议验收：留旧回调未结束并切换，观察成功回执前先退役旧回调，再投新回调作对照。',
        '从固定提交（`9e33c88`）源码可以看到，实现侧在 `crates/jcode-app-core/src/server/client_session.rs`（`switch_client_session`）明确收口了这一边界，并由 `crates/jcode-app-core/src/server/client_session_tests.rs` 中的 `switching_sessions_retires_only_the_departing_sdk_owner` 提供确定性对照测试。在工程落地时务必注意其适用范围：不验证移动端网络。',
      ],
      evidence: ['t-189-ev-1', 't-189-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `9e33c88` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不验证移动端网络。',
      },
    },
  ],
  verification: {
    input: '固定提交 `9e33c88` 的 `client_session.rs` 与 `client_session_tests.rs`：本轮复核默认分支改动。建议验收：留旧回调未结束并切换，观察成功回执前先退役旧回调，再投新回调作对照。',
    assertion: '实现路径（`switch_client_session`）与对照用例（`switching_sessions_retires_only_the_departing_sdk_owner`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `9e33c88` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不验证移动端网络。',
  },
  invariants: [
    '围绕 `switch_client_session` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不验证移动端网络。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-189 (9e33c88)',
      url: 'https://github.com/1jehuang/jcode/commit/9e33c884f319f459d396fad8b8042fb84c720549',
      change: '【T-189 首次建立】拆解 jcode「切会话成功后，旧 SDK 回调还能写到新会话吗？」的固定提交实现与对照测试边界（静态核验）。',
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
