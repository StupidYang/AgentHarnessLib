import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-overview-blank-session-promotion',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'c1d4e2d284de0ad171d22952f8e139e70a5c97e3',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Codex：别的窗口刚开空会话，为何不直接进任务总览？',
  subtitle: '拆解 `agents_overview_discovery.rs` 与 `agents_overview_tests.rs`（c1d4e2d）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '别的窗口刚开空会话，为何不直接进任务总览？ 本轮默认分支改动。建议验收：对比仅创建、真正开始一轮或被固定；核对初扫和迟到事件以及排序，不删除服务器会话。',
  keyFindings: [
    '核心实现位于 `codex-rs/tui/src/app/agents_overview_discovery.rs`（`c1d4e2d` L1-58，符号 `listed_threads`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/tui/src/app/agents_overview_tests.rs`（`c1d4e2d` L1-46，符号 `make_test_app_with_chat`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-160-ev-1',
      path: 'codex-rs/tui/src/app/agents_overview_discovery.rs',
      symbol: 'listed_threads',
      lines: [1, 58],
      role: '实现（`c1d4e2d`）：围绕 `listed_threads` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-160-ev-2',
      path: 'codex-rs/tui/src/app/agents_overview_tests.rs',
      symbol: 'make_test_app_with_chat',
      lines: [1, 46],
      role: '测试（`c1d4e2d`）：围绕 `make_test_app_with_chat` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-160-e1-ev-1',
      commitSha: '456339c5d4b87e654fb85aab080a17ba35a91ee7',
      path: 'codex-rs/tui/src/app/agents_overview_archive.rs',
      symbol: 'threads',
      lines: [92, 106],
      role: '演进（T-160-E1）：实现 456339c（`456339c`）：围绕 `threads` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-160-e1-ev-2',
      commitSha: '456339c5d4b87e654fb85aab080a17ba35a91ee7',
      path: 'codex-rs/tui/src/app/agents_overview_tests.rs',
      symbol: 'overview_restores_unarchived_session_without_search',
      lines: [1620, 1649],
      role: '演进（T-160-E1）：测试 456339c（`456339c`）：围绕 `overview_restores_unarchived_session_without_search` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '别的窗口刚开空会话，为何不直接进任务总览？',
      body: [
        '本轮默认分支改动。建议验收：对比仅创建、真正开始一轮或被固定；核对初扫和迟到事件以及排序，不删除服务器会话。',
        '从固定提交（`c1d4e2d`）源码可以看到，实现侧在 `codex-rs/tui/src/app/agents_overview_discovery.rs`（`listed_threads`）明确收口了这一边界，并由 `codex-rs/tui/src/app/agents_overview_tests.rs` 中的 `make_test_app_with_chat` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-160-ev-1', 't-160-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c1d4e2d` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
    {
      heading: '演进（T-160-E1）：没有搜索时，取消归档的会话怎么回到总览？',
      body: [
        '本轮复核默认分支改动。建议验收：关闭搜索后取消归档，检查对应会话出现；与有搜索不匹配作对照。',
        '固定提交 `456339c` 在 `codex-rs/tui/src/app/agents_overview_archive.rs`（`threads`）中落地该演进，并由 `codex-rs/tui/src/app/agents_overview_tests.rs`（`overview_restores_unarchived_session_without_search`）提供对照测试。边界说明：只针对 TUI 总览。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-160-e1-ev-1', 't-160-e1-ev-2'],
    },
  ],
  verification: {
    input: '固定提交 `c1d4e2d` 的 `agents_overview_discovery.rs` 与 `agents_overview_tests.rs`：本轮默认分支改动。建议验收：对比仅创建、真正开始一轮或被固定；核对初扫和迟到事件以及排序，不删除服务器会话。',
    assertion: '实现路径（`listed_threads`）与对照用例（`make_test_app_with_chat`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c1d4e2d` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `listed_threads` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-160 (c1d4e2d)',
      url: 'https://github.com/openai/codex/commit/c1d4e2d284de0ad171d22952f8e139e70a5c97e3',
      change: '【T-160 首次建立】拆解 Codex「别的窗口刚开空会话，为何不直接进任务总览？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: 'T-160-E1 (456339c)',
      url: 'https://github.com/openai/codex/commit/456339c5d4b87e654fb85aab080a17ba35a91ee7',
      change: '【T-160-E1 演进】没有搜索时，取消归档的会话怎么回到总览？ 本轮复核默认分支改动。建议验收：关闭搜索后取消归档，检查对应会话出现；与有搜索不匹配作对照。（静态核验）。',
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
