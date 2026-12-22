import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-code-mode-namespace-instructions',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'f3db17136230eb1613c06906ee78aa6c13619c9f',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'Codex：Code Mode 工具目录为什么把共享说明从声明里提出来？',
  subtitle: '拆解 `description.rs` 与 `grpc.rs`（f3db171）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'Code Mode 工具目录为什么把共享说明从声明里提出来？ 本轮复核默认分支改动。建议验收：同命名空间多工具共用说明，核对优先出现一次且旧声明仍能按原顺序呈现。',
  keyFindings: [
    '核心实现位于 `codex-rs/code-mode-protocol/src/description.rs`（`f3db171` L6-33，符号 `serde_json`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/code-mode-host/tests/grpc.rs`（`f3db171` L1696-1726，符号 `grpc_inserts_namespace_instructions_before_legacy_declarations`），覆盖最小验收条件与关键反例。',
    '适用边界：不推断节省固定 Token 数。',
  ],
  sourceFiles: [
    {
      id: 't-196-ev-1',
      path: 'codex-rs/code-mode-protocol/src/description.rs',
      symbol: 'serde_json',
      lines: [6, 33],
      role: '实现 f3db171（`f3db171`）：围绕 `serde_json` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-196-ev-2',
      path: 'codex-rs/code-mode-host/tests/grpc.rs',
      symbol: 'grpc_inserts_namespace_instructions_before_legacy_declarations',
      lines: [1696, 1726],
      role: '测试 f3db171（`f3db171`）：围绕 `grpc_inserts_namespace_instructions_before_legacy_declarations` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'Code Mode 工具目录为什么把共享说明从声明里提出来？',
      body: [
        '本轮复核默认分支改动。建议验收：同命名空间多工具共用说明，核对优先出现一次且旧声明仍能按原顺序呈现。',
        '从固定提交（`f3db171`）源码可以看到，实现侧在 `codex-rs/code-mode-protocol/src/description.rs`（`serde_json`）明确收口了这一边界，并由 `codex-rs/code-mode-host/tests/grpc.rs` 中的 `grpc_inserts_namespace_instructions_before_legacy_declarations` 提供确定性对照测试。在工程落地时务必注意其适用范围：不推断节省固定 Token 数。',
      ],
      evidence: ['t-196-ev-1', 't-196-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `f3db171` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不推断节省固定 Token 数。',
      },
    },
  ],
  verification: {
    input: '固定提交 `f3db171` 的 `description.rs` 与 `grpc.rs`：本轮复核默认分支改动。建议验收：同命名空间多工具共用说明，核对优先出现一次且旧声明仍能按原顺序呈现。',
    assertion: '实现路径（`serde_json`）与对照用例（`grpc_inserts_namespace_instructions_before_legacy_declarations`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `f3db171` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不推断节省固定 Token 数。',
  },
  invariants: [
    '围绕 `serde_json` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不推断节省固定 Token 数。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-196 (f3db171)',
      url: 'https://github.com/openai/codex/commit/f3db17136230eb1613c06906ee78aa6c13619c9f',
      change: '【T-196 首次建立】拆解 Codex「Code Mode 工具目录为什么把共享说明从声明里提出来？」的固定提交实现与对照测试边界（静态核验）。',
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
