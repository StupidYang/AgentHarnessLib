import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'helix-usage-ambiguous-baseline',
  repo: 'didi/helixharness',
  repoUrl: 'https://github.com/didi/helixharness',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'b9f6f3c227f57cca45482fd88d8b64b090b03258',
  analyzedDate: '2026.12',
  sortOrder: 20261219,
  title: 'HelixHarness：累计用量缺可靠时间，为什么要保留事件但不算差额？',
  subtitle: '拆解 `supplement_parsers.py` 与 `test_codex_supplement_parser.py`（b9f6f3c）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '累计用量缺可靠时间，为什么要保留事件但不算差额？ 本轮固定提交复核的行为变化。以无时区累计点夹在可信点间，核对 unknown 不等于 0；下一可信基线恢复差额，已关窗口不倒退；非供应商账单。',
  keyFindings: [
    '核心实现位于 `helixharness/scripts/telemetry_hosts/supplement_parsers.py`（`b9f6f3c` L1-46，符号 `_message_text`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `helixharness/scripts/tests/test_codex_supplement_parser.py`（`b9f6f3c` L1-39，符号 `_count`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-113-ev-1',
      path: 'helixharness/scripts/telemetry_hosts/supplement_parsers.py',
      symbol: '_message_text',
      lines: [1, 46],
      role: '实现 b9f6f3c（`b9f6f3c`）：围绕 `_message_text` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-113-ev-2',
      path: 'helixharness/scripts/tests/test_codex_supplement_parser.py',
      symbol: '_count',
      lines: [1, 39],
      role: '测试（`b9f6f3c`）：围绕 `_count` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '累计用量缺可靠时间，为什么要保留事件但不算差额？',
      body: [
        '本轮固定提交复核的行为变化。以无时区累计点夹在可信点间，核对 unknown 不等于 0；下一可信基线恢复差额，已关窗口不倒退；非供应商账单。',
        '从固定提交（`b9f6f3c`）源码可以看到，实现侧在 `helixharness/scripts/telemetry_hosts/supplement_parsers.py`（`_message_text`）明确收口了这一边界，并由 `helixharness/scripts/tests/test_codex_supplement_parser.py` 中的 `_count` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-113-ev-1', 't-113-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `b9f6f3c` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `b9f6f3c` 的 `supplement_parsers.py` 与 `test_codex_supplement_parser.py`：本轮固定提交复核的行为变化。以无时区累计点夹在可信点间，核对 unknown 不等于 0；下一可信基线恢复差额，已关窗口不倒退；非供应商账单。',
    assertion: '实现路径（`_message_text`）与对照用例（`_count`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `b9f6f3c` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `_message_text` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.19',
      ref: 'T-113 (b9f6f3c)',
      url: 'https://github.com/didi/helixharness/commit/b9f6f3c227f57cca45482fd88d8b64b090b03258',
      change: '【T-113 首次建立】拆解 HelixHarness「累计用量缺可靠时间，为什么要保留事件但不算差额？」的固定提交实现与对照测试边界（静态核验）。',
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
