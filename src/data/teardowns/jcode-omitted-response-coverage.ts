import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'jcode-omitted-response-coverage',
  repo: '1jehuang/jcode',
  repoUrl: 'https://github.com/1jehuang/jcode',
  language: 'Rust',
  subsystem: 'evals-observability',
  commitSha: '3094683c5b5e6fbc58f6e32a93d0dd509de27832',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'jcode：没落一条对话记录，怎么仍能知道响应覆盖有缺口？',
  subtitle: '拆解 `journal.rs` 与 `cases.rs`（3094683）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '没落一条对话记录，怎么仍能知道响应覆盖有缺口？ 本轮默认分支改动。建议验收：构造一条刻意未保留的响应并经日志恢复、回退及 fork，覆盖缺口按锚点保留或剪除，不能报完整成本；不声称找回原响应。',
  keyFindings: [
    '核心实现位于 `crates/jcode-base/src/session/journal.rs`（`3094683` L112-143，符号 `metadata_requires_snapshot`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `crates/jcode-base/src/session_tests/cases.rs`（`3094683` L336-365，符号 `omitted_response_copy_preserves_only_surviving_gaps`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-134-ev-1',
      path: 'crates/jcode-base/src/session/journal.rs',
      symbol: 'metadata_requires_snapshot',
      lines: [112, 143],
      role: '实现（`3094683`）：围绕 `metadata_requires_snapshot` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-134-ev-2',
      path: 'crates/jcode-base/src/session_tests/cases.rs',
      symbol: 'omitted_response_copy_preserves_only_surviving_gaps',
      lines: [336, 365],
      role: '测试（`3094683`）：围绕 `omitted_response_copy_preserves_only_surviving_gaps` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '没落一条对话记录，怎么仍能知道响应覆盖有缺口？',
      body: [
        '本轮默认分支改动。建议验收：构造一条刻意未保留的响应并经日志恢复、回退及 fork，覆盖缺口按锚点保留或剪除，不能报完整成本；不声称找回原响应。',
        '从固定提交（`3094683`）源码可以看到，实现侧在 `crates/jcode-base/src/session/journal.rs`（`metadata_requires_snapshot`）明确收口了这一边界，并由 `crates/jcode-base/src/session_tests/cases.rs` 中的 `omitted_response_copy_preserves_only_surviving_gaps` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-134-ev-1', 't-134-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `3094683` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `3094683` 的 `journal.rs` 与 `cases.rs`：本轮默认分支改动。建议验收：构造一条刻意未保留的响应并经日志恢复、回退及 fork，覆盖缺口按锚点保留或剪除，不能报完整成本；不声称找回原响应。',
    assertion: '实现路径（`metadata_requires_snapshot`）与对照用例（`omitted_response_copy_preserves_only_surviving_gaps`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `3094683` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `metadata_requires_snapshot` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-134 (3094683)',
      url: 'https://github.com/1jehuang/jcode/commit/3094683c5b5e6fbc58f6e32a93d0dd509de27832',
      change: '【T-134 首次建立】拆解 jcode「没落一条对话记录，怎么仍能知道响应覆盖有缺口？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['evals-and-verification', 'context-engineering'],
  relatedArticleIds: ['anthropic-building-effective-agents'],
};

export default teardown;
