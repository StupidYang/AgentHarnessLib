import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-rejected-input-reopen',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '479a3a1207d61e575c72aad4d54425230b31c7bb',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeerFlow：入队后明确发不出去，用户还可以撤回吗？',
  subtitle: '拆解 `inputs.py` 与 `test_run_inputs.py`（479a3a1）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '入队后明确发不出去，用户还可以撤回吗？ 本轮复核默认分支改动。建议验收：让最近一次分发被明确拒绝，读取可移除状态；对照已有发布中的附件和旧尝试拒绝。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/runtime/runs/inputs.py`（`479a3a1` L143-180，符号 `begin_attachment_publication`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_run_inputs.py`（`479a3a1` L316-345，符号 `test_only_the_last_definite_dispatch_rejection_reopens_an_input`），覆盖最小验收条件与关键反例。',
    '适用边界：不把传输不确定归类为明确拒绝。',
  ],
  sourceFiles: [
    {
      id: 't-176-ev-1',
      path: 'backend/packages/harness/deerflow/runtime/runs/inputs.py',
      symbol: 'begin_attachment_publication',
      lines: [143, 180],
      role: '实现 479a3a1（`479a3a1`）：围绕 `begin_attachment_publication` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-176-ev-2',
      path: 'backend/tests/test_run_inputs.py',
      symbol: 'test_only_the_last_definite_dispatch_rejection_reopens_an_input',
      lines: [316, 345],
      role: '测试 479a3a1（`479a3a1`）：围绕 `test_only_the_last_definite_dispatch_rejection_reopens_an_input` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '入队后明确发不出去，用户还可以撤回吗？',
      body: [
        '本轮复核默认分支改动。建议验收：让最近一次分发被明确拒绝，读取可移除状态；对照已有发布中的附件和旧尝试拒绝。',
        '从固定提交（`479a3a1`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/runtime/runs/inputs.py`（`begin_attachment_publication`）明确收口了这一边界，并由 `backend/tests/test_run_inputs.py` 中的 `test_only_the_last_definite_dispatch_rejection_reopens_an_input` 提供确定性对照测试。在工程落地时务必注意其适用范围：不把传输不确定归类为明确拒绝。',
      ],
      evidence: ['t-176-ev-1', 't-176-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `479a3a1` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不把传输不确定归类为明确拒绝。',
      },
    },
  ],
  verification: {
    input: '固定提交 `479a3a1` 的 `inputs.py` 与 `test_run_inputs.py`：本轮复核默认分支改动。建议验收：让最近一次分发被明确拒绝，读取可移除状态；对照已有发布中的附件和旧尝试拒绝。',
    assertion: '实现路径（`begin_attachment_publication`）与对照用例（`test_only_the_last_definite_dispatch_rejection_reopens_an_input`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `479a3a1` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不把传输不确定归类为明确拒绝。',
  },
  invariants: [
    '围绕 `begin_attachment_publication` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不把传输不确定归类为明确拒绝。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-176 (479a3a1)',
      url: 'https://github.com/bytedance/deer-flow/commit/479a3a1207d61e575c72aad4d54425230b31c7bb',
      change: '【T-176 首次建立】拆解 DeerFlow「入队后明确发不出去，用户还可以撤回吗？」的固定提交实现与对照测试边界（静态核验）。',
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
