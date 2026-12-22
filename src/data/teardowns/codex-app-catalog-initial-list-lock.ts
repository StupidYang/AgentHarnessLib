import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-app-catalog-initial-list-lock',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'ac4a835b0e0029be8d76547bcd55ae322dfb8d43',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Codex：Apps 的第一次工具列表迟到，为何不能扣住整个工具目录？',
  subtitle: '拆解 `tool_catalog.rs` 与 `connection_manager_tests.rs`（ac4a835）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'Apps 的第一次工具列表迟到，为何不能扣住整个工具目录？ 本轮复核默认分支改动。建议验收：阻塞初次清单并启动其他请求，核等待移到目录锁外并仍取原结果。',
  keyFindings: [
    '核心实现位于 `codex-rs/codex-mcp/src/connection_manager/tool_catalog.rs`（`ac4a835` L33-82，符号 `tool_is_model_visible`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/codex-mcp/src/connection_manager_tests.rs`（`ac4a835` L3480-3509，符号 `capture_binding_counts_apps_inventory_wait_toward_optional_startup_grace`），覆盖最小验收条件与关键反例。',
    '适用边界：不证明提供方一定回包。',
  ],
  sourceFiles: [
    {
      id: 't-228-ev-1',
      path: 'codex-rs/codex-mcp/src/connection_manager/tool_catalog.rs',
      symbol: 'tool_is_model_visible',
      lines: [33, 82],
      role: '实现 ac4a835（`ac4a835`）：围绕 `tool_is_model_visible` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-228-ev-2',
      path: 'codex-rs/codex-mcp/src/connection_manager_tests.rs',
      symbol: 'capture_binding_counts_apps_inventory_wait_toward_optional_startup_grace',
      lines: [3480, 3509],
      role: '测试 ac4a835（`ac4a835`）：围绕 `capture_binding_counts_apps_inventory_wait_toward_optional_startup_grace` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'Apps 的第一次工具列表迟到，为何不能扣住整个工具目录？',
      body: [
        '本轮复核默认分支改动。建议验收：阻塞初次清单并启动其他请求，核等待移到目录锁外并仍取原结果。',
        '从固定提交（`ac4a835`）源码可以看到，实现侧在 `codex-rs/codex-mcp/src/connection_manager/tool_catalog.rs`（`tool_is_model_visible`）明确收口了这一边界，并由 `codex-rs/codex-mcp/src/connection_manager_tests.rs` 中的 `capture_binding_counts_apps_inventory_wait_toward_optional_startup_grace` 提供确定性对照测试。在工程落地时务必注意其适用范围：不证明提供方一定回包。',
      ],
      evidence: ['t-228-ev-1', 't-228-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `ac4a835` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不证明提供方一定回包。',
      },
    },
  ],
  verification: {
    input: '固定提交 `ac4a835` 的 `tool_catalog.rs` 与 `connection_manager_tests.rs`：本轮复核默认分支改动。建议验收：阻塞初次清单并启动其他请求，核等待移到目录锁外并仍取原结果。',
    assertion: '实现路径（`tool_is_model_visible`）与对照用例（`capture_binding_counts_apps_inventory_wait_toward_optional_startup_grace`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `ac4a835` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不证明提供方一定回包。',
  },
  invariants: [
    '围绕 `tool_is_model_visible` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不证明提供方一定回包。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-228 (ac4a835)',
      url: 'https://github.com/openai/codex/commit/ac4a835b0e0029be8d76547bcd55ae322dfb8d43',
      change: '【T-228 首次建立】拆解 Codex「Apps 的第一次工具列表迟到，为何不能扣住整个工具目录？」的固定提交实现与对照测试边界（静态核验）。',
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
