import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-modal-pty-eof',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '288829bd4fe868aa6b84686c0e2616426130e75f',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：PTY 读到正常 EOF，为何不能把整个执行标成异常？',
  subtitle: '拆解 `sandbox.py` 与 `test_modal.py`（288829b）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'PTY 读到正常 EOF，为何不能把整个执行标成异常？ 本轮复核默认分支改动。建议验收：提供正常流结束和异常流两组，核读取完成仍保留应有输出与真正错误。',
  keyFindings: [
    '核心实现位于 `src/agents/extensions/sandbox/modal/sandbox.py`（`288829b` L104-148，符号 `_modal_provider_error_detail`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/extensions/sandbox/test_modal.py`（`288829b` L4333-4362，符号 `test_modal_delete_with_pending_pty_reads_treats_eof_as_normal_completion`），覆盖最小验收条件与关键反例。',
    '适用边界：不测真实 Modal。',
  ],
  sourceFiles: [
    {
      id: 't-214-ev-1',
      path: 'src/agents/extensions/sandbox/modal/sandbox.py',
      symbol: '_modal_provider_error_detail',
      lines: [104, 148],
      role: '实现 288829b（`288829b`）：围绕 `_modal_provider_error_detail` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-214-ev-2',
      path: 'tests/extensions/sandbox/test_modal.py',
      symbol: 'test_modal_delete_with_pending_pty_reads_treats_eof_as_normal_completion',
      lines: [4333, 4362],
      role: '测试 288829b（`288829b`）：围绕 `test_modal_delete_with_pending_pty_reads_treats_eof_as_normal_completion` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'PTY 读到正常 EOF，为何不能把整个执行标成异常？',
      body: [
        '本轮复核默认分支改动。建议验收：提供正常流结束和异常流两组，核读取完成仍保留应有输出与真正错误。',
        '从固定提交（`288829b`）源码可以看到，实现侧在 `src/agents/extensions/sandbox/modal/sandbox.py`（`_modal_provider_error_detail`）明确收口了这一边界，并由 `tests/extensions/sandbox/test_modal.py` 中的 `test_modal_delete_with_pending_pty_reads_treats_eof_as_normal_completion` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测真实 Modal。',
      ],
      evidence: ['t-214-ev-1', 't-214-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `288829b` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测真实 Modal。',
      },
    },
  ],
  verification: {
    input: '固定提交 `288829b` 的 `sandbox.py` 与 `test_modal.py`：本轮复核默认分支改动。建议验收：提供正常流结束和异常流两组，核读取完成仍保留应有输出与真正错误。',
    assertion: '实现路径（`_modal_provider_error_detail`）与对照用例（`test_modal_delete_with_pending_pty_reads_treats_eof_as_normal_completion`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `288829b` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测真实 Modal。',
  },
  invariants: [
    '围绕 `_modal_provider_error_detail` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测真实 Modal。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-214 (288829b)',
      url: 'https://github.com/openai/openai-agents-python/commit/288829bd4fe868aa6b84686c0e2616426130e75f',
      change: '【T-214 首次建立】拆解 OpenAI Agents SDK「PTY 读到正常 EOF，为何不能把整个执行标成异常？」的固定提交实现与对照测试边界（静态核验）。',
    },
  ],
  engineeringChecklist: [
    '复现该类边界问题时，先按最小对照用例把正常路径、异常/迟到路径与反例分开断言。',
    '落盘状态、缓存视图或本地回执不等同于外部系统最终生效，上线前按适用边界补齐端到端兜底。',
  ],
  relatedLessonIds: ['agent-loop-protocol', 'evals-and-verification'],
  relatedArticleIds: ['openai-codex-platform'],
};

export default teardown;
