import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-mcp-request-service-tier',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'c601ef7fdda2c722c531c3453042bf15e834ee7f',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Codex：MCP 调用应沿用模型请求的服务档还是线程配置？',
  subtitle: '拆解 `mcp_tool_call.rs` 与 `mcp_tool_call_tests.rs`（c601ef7）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'MCP 调用应沿用模型请求的服务档还是线程配置？ 本轮复核默认分支改动。建议验收：让回合实际请求的档与偏好不同，改动后工具元数据使用实际档位；无档位作对照。',
  keyFindings: [
    '核心实现位于 `codex-rs/core/src/mcp_tool_call.rs`（`c601ef7` L155-190，符号 `apps_invocation_context`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/core/src/mcp_tool_call_tests.rs`（`c601ef7` L1610-1669，符号 `guardian_mcp_tool_call_request_meta_excludes_actor_confirmation_policy`），覆盖最小验收条件与关键反例。',
    '适用边界：不推导账单。',
  ],
  sourceFiles: [
    {
      id: 't-225-ev-1',
      path: 'codex-rs/core/src/mcp_tool_call.rs',
      symbol: 'apps_invocation_context',
      lines: [155, 190],
      role: '实现 c601ef7（`c601ef7`）：围绕 `apps_invocation_context` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-225-ev-2',
      path: 'codex-rs/core/src/mcp_tool_call_tests.rs',
      symbol: 'guardian_mcp_tool_call_request_meta_excludes_actor_confirmation_policy',
      lines: [1610, 1669],
      role: '测试 c601ef7（`c601ef7`）：围绕 `guardian_mcp_tool_call_request_meta_excludes_actor_confirmation_policy` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'MCP 调用应沿用模型请求的服务档还是线程配置？',
      body: [
        '本轮复核默认分支改动。建议验收：让回合实际请求的档与偏好不同，改动后工具元数据使用实际档位；无档位作对照。',
        '从固定提交（`c601ef7`）源码可以看到，实现侧在 `codex-rs/core/src/mcp_tool_call.rs`（`apps_invocation_context`）明确收口了这一边界，并由 `codex-rs/core/src/mcp_tool_call_tests.rs` 中的 `guardian_mcp_tool_call_request_meta_excludes_actor_confirmation_policy` 提供确定性对照测试。在工程落地时务必注意其适用范围：不推导账单。',
      ],
      evidence: ['t-225-ev-1', 't-225-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c601ef7` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不推导账单。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c601ef7` 的 `mcp_tool_call.rs` 与 `mcp_tool_call_tests.rs`：本轮复核默认分支改动。建议验收：让回合实际请求的档与偏好不同，改动后工具元数据使用实际档位；无档位作对照。',
    assertion: '实现路径（`apps_invocation_context`）与对照用例（`guardian_mcp_tool_call_request_meta_excludes_actor_confirmation_policy`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c601ef7` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不推导账单。',
  },
  invariants: [
    '围绕 `apps_invocation_context` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不推导账单。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-225 (c601ef7)',
      url: 'https://github.com/openai/codex/commit/c601ef7fdda2c722c531c3453042bf15e834ee7f',
      change: '【T-225 首次建立】拆解 Codex「MCP 调用应沿用模型请求的服务档还是线程配置？」的固定提交实现与对照测试边界（静态核验）。',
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
