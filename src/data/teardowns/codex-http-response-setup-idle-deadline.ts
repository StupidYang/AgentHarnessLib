import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-http-response-setup-idle-deadline',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: '7ada251c7e56079db6bebf1bb572e997ae440deb',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Codex：HTTP 流还没建起来，空闲超时能计到这段吗？',
  subtitle: '拆解 `transport.rs` 与 `transport_limit_tests.rs`（7ada251）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'HTTP 流还没建起来，空闲超时能计到这段吗？ 本轮复核默认分支改动。建议验收：让服务迟迟不返回流头，再对照进入流后有事件，核超时包含建立阶段。',
  keyFindings: [
    '核心实现位于 `codex-rs/http-client/src/transport.rs`（`7ada251` L2-67，符号 `without_request_logging`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/http-client/src/transport_limit_tests.rs`（`7ada251` L243-272，符号 `stream_open_timeout_preserves_status_when_the_error_body_stalls`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实供应商时延。',
  ],
  sourceFiles: [
    {
      id: 't-226-ev-1',
      path: 'codex-rs/http-client/src/transport.rs',
      symbol: 'without_request_logging',
      lines: [2, 67],
      role: '实现 7ada251（`7ada251`）：围绕 `without_request_logging` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-226-ev-2',
      path: 'codex-rs/http-client/src/transport_limit_tests.rs',
      symbol: 'stream_open_timeout_preserves_status_when_the_error_body_stalls',
      lines: [243, 272],
      role: '测试 7ada251（`7ada251`）：围绕 `stream_open_timeout_preserves_status_when_the_error_body_stalls` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'HTTP 流还没建起来，空闲超时能计到这段吗？',
      body: [
        '本轮复核默认分支改动。建议验收：让服务迟迟不返回流头，再对照进入流后有事件，核超时包含建立阶段。',
        '从固定提交（`7ada251`）源码可以看到，实现侧在 `codex-rs/http-client/src/transport.rs`（`without_request_logging`）明确收口了这一边界，并由 `codex-rs/http-client/src/transport_limit_tests.rs` 中的 `stream_open_timeout_preserves_status_when_the_error_body_stalls` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实供应商时延。',
      ],
      evidence: ['t-226-ev-1', 't-226-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `7ada251` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实供应商时延。',
      },
    },
  ],
  verification: {
    input: '固定提交 `7ada251` 的 `transport.rs` 与 `transport_limit_tests.rs`：本轮复核默认分支改动。建议验收：让服务迟迟不返回流头，再对照进入流后有事件，核超时包含建立阶段。',
    assertion: '实现路径（`without_request_logging`）与对照用例（`stream_open_timeout_preserves_status_when_the_error_body_stalls`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `7ada251` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实供应商时延。',
  },
  invariants: [
    '围绕 `without_request_logging` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实供应商时延。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-226 (7ada251)',
      url: 'https://github.com/openai/codex/commit/7ada251c7e56079db6bebf1bb572e997ae440deb',
      change: '【T-226 首次建立】拆解 Codex「HTTP 流还没建起来，空闲超时能计到这段吗？」的固定提交实现与对照测试边界（静态核验）。',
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
