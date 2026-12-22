import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-tool-failure-receipt',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'd318383db7ba4b47ef8351261095c29ebcddcf58',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'jcode：工具失败却有本地改动，界面该显示什么？',
  subtitle: '拆解 `server_event_handlers.rs` 与 `part_02.rs`（d318383）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '工具失败却有本地改动，界面该显示什么？ 本轮固定提交复核的行为变化。造相同工具 ID 的本地 diff 和失败完成回执，比实时与恢复显示；回执为空时保留错误，不把错误显示等同回滚。',
  keyFindings: [
    '核心实现位于 `crates/jcode-tui/src/tui/app/remote/server_event_handlers.rs`（`d318383` L1-28，符号 `handle_todos`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-tui/src/tui/app/tests/remote_events_reload_02/part_02.rs`（`d318383` L1-27，符号 `test_handle_remote_disconnect_preserves_pending_interleaves_for_reconnect`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-127-ev-1',
      path: 'crates/jcode-tui/src/tui/app/remote/server_event_handlers.rs',
      symbol: 'handle_todos',
      lines: [1, 28],
      role: '实现 d318383（`d318383`）：围绕 `handle_todos` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-127-ev-2',
      path: 'crates/jcode-tui/src/tui/app/tests/remote_events_reload_02/part_02.rs',
      symbol: 'test_handle_remote_disconnect_preserves_pending_interleaves_for_reconnect',
      lines: [1, 27],
      role: '测试（`d318383`）：围绕 `test_handle_remote_disconnect_preserves_pending_interleaves_for_reconnect` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '工具失败却有本地改动，界面该显示什么？',
      body: [
        '本轮固定提交复核的行为变化。造相同工具 ID 的本地 diff 和失败完成回执，比实时与恢复显示；回执为空时保留错误，不把错误显示等同回滚。',
        '从固定提交（`d318383`）源码可以看到，实现侧在 `crates/jcode-tui/src/tui/app/remote/server_event_handlers.rs`（`handle_todos`）明确收口了这一边界，并由 `crates/jcode-tui/src/tui/app/tests/remote_events_reload_02/part_02.rs` 中的 `test_handle_remote_disconnect_preserves_pending_interleaves_for_reconnect` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-127-ev-1', 't-127-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `d318383` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `d318383` 的 `server_event_handlers.rs` 与 `part_02.rs`：本轮固定提交复核的行为变化。造相同工具 ID 的本地 diff 和失败完成回执，比实时与恢复显示；回执为空时保留错误，不把错误显示等同回滚。',
    assertion: '实现路径（`handle_todos`）与对照用例（`test_handle_remote_disconnect_preserves_pending_interleaves_for_reconnect`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `d318383` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `handle_todos` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-127 (d318383)',
      url: 'https://github.com/1jehuang/jcode/commit/d318383db7ba4b47ef8351261095c29ebcddcf58',
      change: '【T-127 首次建立】拆解 jcode「工具失败却有本地改动，界面该显示什么？」的固定提交实现与对照测试边界（静态核验）。',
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
