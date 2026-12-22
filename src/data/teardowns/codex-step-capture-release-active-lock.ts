import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-step-capture-release-active-lock',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'fa58e9456787b15407b4dca550f9deb6ac3bfc45',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Codex：采集步骤要等会话状态时，为什么该先释放活动回合锁？',
  subtitle: '拆解 `mod.rs` 与 `step_activation_tests.rs`（fa58e94）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '采集步骤要等会话状态时，为什么该先释放活动回合锁？ 本轮复核默认分支改动。建议验收：人为阻塞会话状态，另起读取活动回合，检查不被锁链挡死。',
  keyFindings: [
    '核心实现位于 `codex-rs/core/src/session/mod.rs`（`fa58e94` L4946-4984，符号 `capture_step_context_inner`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/core/src/session/step_activation_tests.rs`（`fa58e94` L207-275，符号 `inherited_pending_configuration_survives_reselection`），覆盖最小验收条件与关键反例。',
    '适用边界：只证明该锁顺序。',
  ],
  sourceFiles: [
    {
      id: 't-227-ev-1',
      path: 'codex-rs/core/src/session/mod.rs',
      symbol: 'capture_step_context_inner',
      lines: [4946, 4984],
      role: '实现 fa58e94（`fa58e94`）：围绕 `capture_step_context_inner` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-227-ev-2',
      path: 'codex-rs/core/src/session/step_activation_tests.rs',
      symbol: 'inherited_pending_configuration_survives_reselection',
      lines: [207, 275],
      role: '测试 fa58e94（`fa58e94`）：围绕 `inherited_pending_configuration_survives_reselection` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '采集步骤要等会话状态时，为什么该先释放活动回合锁？',
      body: [
        '本轮复核默认分支改动。建议验收：人为阻塞会话状态，另起读取活动回合，检查不被锁链挡死。',
        '从固定提交（`fa58e94`）源码可以看到，实现侧在 `codex-rs/core/src/session/mod.rs`（`capture_step_context_inner`）明确收口了这一边界，并由 `codex-rs/core/src/session/step_activation_tests.rs` 中的 `inherited_pending_configuration_survives_reselection` 提供确定性对照测试。在工程落地时务必注意其适用范围：只证明该锁顺序。',
      ],
      evidence: ['t-227-ev-1', 't-227-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `fa58e94` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；只证明该锁顺序。',
      },
    },
  ],
  verification: {
    input: '固定提交 `fa58e94` 的 `mod.rs` 与 `step_activation_tests.rs`：本轮复核默认分支改动。建议验收：人为阻塞会话状态，另起读取活动回合，检查不被锁链挡死。',
    assertion: '实现路径（`capture_step_context_inner`）与对照用例（`inherited_pending_configuration_survives_reselection`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `fa58e94` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；只证明该锁顺序。',
  },
  invariants: [
    '围绕 `capture_step_context_inner` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：只证明该锁顺序。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-227 (fa58e94)',
      url: 'https://github.com/openai/codex/commit/fa58e9456787b15407b4dca550f9deb6ac3bfc45',
      change: '【T-227 首次建立】拆解 Codex「采集步骤要等会话状态时，为什么该先释放活动回合锁？」的固定提交实现与对照测试边界（静态核验）。',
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
