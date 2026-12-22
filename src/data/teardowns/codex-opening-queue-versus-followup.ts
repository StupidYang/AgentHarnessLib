import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'codex-opening-queue-versus-followup',
  repo: 'openai/codex',
  repoUrl: 'https://github.com/openai/codex',
  language: 'Rust',
  subsystem: 'runtime-protocol',
  commitSha: 'd38f09a9b8be3c8378c5e97677185d1e212d555e',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'Codex：首条开场和后续排队消息，为什么不能当成一种输入？',
  subtitle: '拆解 `input_queue.rs` 与 `realtime_attachment.rs`（d38f09a）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '首条开场和后续排队消息，为什么不能当成一种输入？ 本轮复核默认分支改动。建议验收：并列开场草稿与已运行线程跟进，再对照实时附件恢复路径，核两种排队来源不互换。',
  keyFindings: [
    '核心实现位于 `codex-rs/core/src/session/input_queue.rs`（`d38f09a` L94-127，符号 `input_and_context`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `codex-rs/core/tests/suite/realtime_attachment.rs`（`d38f09a` L1883-1896，符号 `wait_for_event`），覆盖最小验收条件与关键反例。',
    '适用边界：仅测试固定输入入口。',
  ],
  sourceFiles: [
    {
      id: 't-224-ev-1',
      path: 'codex-rs/core/src/session/input_queue.rs',
      symbol: 'input_and_context',
      lines: [94, 127],
      role: '实现 d38f09a（`d38f09a`）：围绕 `input_and_context` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-224-ev-2',
      path: 'codex-rs/core/tests/suite/realtime_attachment.rs',
      symbol: 'wait_for_event',
      lines: [1883, 1896],
      role: '测试 d38f09a（`d38f09a`）：围绕 `wait_for_event` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '首条开场和后续排队消息，为什么不能当成一种输入？',
      body: [
        '本轮复核默认分支改动。建议验收：并列开场草稿与已运行线程跟进，再对照实时附件恢复路径，核两种排队来源不互换。',
        '从固定提交（`d38f09a`）源码可以看到，实现侧在 `codex-rs/core/src/session/input_queue.rs`（`input_and_context`）明确收口了这一边界，并由 `codex-rs/core/tests/suite/realtime_attachment.rs` 中的 `wait_for_event` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅测试固定输入入口。',
      ],
      evidence: ['t-224-ev-1', 't-224-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `d38f09a` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅测试固定输入入口。',
      },
    },
  ],
  verification: {
    input: '固定提交 `d38f09a` 的 `input_queue.rs` 与 `realtime_attachment.rs`：本轮复核默认分支改动。建议验收：并列开场草稿与已运行线程跟进，再对照实时附件恢复路径，核两种排队来源不互换。',
    assertion: '实现路径（`input_and_context`）与对照用例（`wait_for_event`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `d38f09a` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅测试固定输入入口。',
  },
  invariants: [
    '围绕 `input_and_context` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅测试固定输入入口。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-224 (d38f09a)',
      url: 'https://github.com/openai/codex/commit/d38f09a9b8be3c8378c5e97677185d1e212d555e',
      change: '【T-224 首次建立】拆解 Codex「首条开场和后续排队消息，为什么不能当成一种输入？」的固定提交实现与对照测试边界（静态核验）。',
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
