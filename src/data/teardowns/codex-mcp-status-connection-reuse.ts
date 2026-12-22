import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-mcp-status-connection-reuse',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '07dbaa63b2fbff7a0e8540b8ac07541613435d9f',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Codex：全量 MCP 状态查询什么时候可借用现有连接？',
  subtitle: '拆解 `mcp_processor.rs` 与 `mcp_server_status.rs`（07dbaa6）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '全量 MCP 状态查询什么时候可借用现有连接？ 本轮默认分支改动。建议验收：同一 thread 和不满足复用条件作对照，数模拟 server 启动及资源查询次数；不承诺所有 MCP 连接或所有分页都能复用。',
  keyFindings: [
    '核心实现位于 `codex-rs/app-server/src/request_processors/mcp_processor.rs`（`07dbaa6` L500-527，符号 `auth`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/app-server/tests/suite/v2/mcp_server_status.rs`（`07dbaa6` L244-275，符号 `mcp_server_status_discovers_thread_inventory`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-147-ev-1',
      path: 'codex-rs/app-server/src/request_processors/mcp_processor.rs',
      symbol: 'auth',
      lines: [500, 527],
      role: '实现（`07dbaa6`）：围绕 `auth` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-147-ev-2',
      path: 'codex-rs/app-server/tests/suite/v2/mcp_server_status.rs',
      symbol: 'mcp_server_status_discovers_thread_inventory',
      lines: [244, 275],
      role: '测试（`07dbaa6`）：围绕 `mcp_server_status_discovers_thread_inventory` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '全量 MCP 状态查询什么时候可借用现有连接？',
      body: [
        '本轮默认分支改动。建议验收：同一 thread 和不满足复用条件作对照，数模拟 server 启动及资源查询次数；不承诺所有 MCP 连接或所有分页都能复用。',
        '从固定提交（`07dbaa6`）源码可以看到，实现侧在 `codex-rs/app-server/src/request_processors/mcp_processor.rs`（`auth`）明确收口了这一边界，并由 `codex-rs/app-server/tests/suite/v2/mcp_server_status.rs` 中的 `mcp_server_status_discovers_thread_inventory` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-147-ev-1', 't-147-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `07dbaa6` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `07dbaa6` 的 `mcp_processor.rs` 与 `mcp_server_status.rs`：本轮默认分支改动。建议验收：同一 thread 和不满足复用条件作对照，数模拟 server 启动及资源查询次数；不承诺所有 MCP 连接或所有分页都能复用。',
    assertion: '实现路径（`auth`）与对照用例（`mcp_server_status_discovers_thread_inventory`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `07dbaa6` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `auth` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-147 (07dbaa6)',
      url: 'https://github.com/openai/codex/commit/07dbaa63b2fbff7a0e8540b8ac07541613435d9f',
      change: '【T-147 首次建立】拆解 Codex「全量 MCP 状态查询什么时候可借用现有连接？」的固定提交实现与对照测试边界（静态核验）。',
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
