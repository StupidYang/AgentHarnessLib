import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-thread-id-context-notice',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c37fcb7552443921ff3ace9e5460a887be7bebdb',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'DeepAgents：不配 Shell 或 ID 工具，模型什么时候知道当前线程？',
  subtitle: '拆解 `thread_id_notice.py` 与 `test_end_to_end.py`（c37fcb7）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '不配 Shell 或 ID 工具，模型什么时候知道当前线程？ 本轮复核默认分支改动。建议验收：对照正常历史、压缩后历史和无 Shell Agent，检查当前线程通知前置且无效 ID 不插入。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/thread_id_notice.py`（`c37fcb7` L1-54，符号 `_thread_id_notice`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_end_to_end.py`（`c37fcb7` L240-303，符号 `test_cli_agent_with_fake_llm_with_tools`），覆盖最小验收条件与关键反例。',
    '适用边界：不依赖模型实际主动使用。',
  ],
  sourceFiles: [
    {
      id: 't-193-ev-1',
      path: 'libs/code/deepagents_code/thread_id_notice.py',
      symbol: '_thread_id_notice',
      lines: [1, 54],
      role: '实现 c37fcb7（`c37fcb7`）：围绕 `_thread_id_notice` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-193-ev-2',
      path: 'libs/code/tests/unit_tests/test_end_to_end.py',
      symbol: 'test_cli_agent_with_fake_llm_with_tools',
      lines: [240, 303],
      role: '测试 c37fcb7（`c37fcb7`）：围绕 `test_cli_agent_with_fake_llm_with_tools` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '不配 Shell 或 ID 工具，模型什么时候知道当前线程？',
      body: [
        '本轮复核默认分支改动。建议验收：对照正常历史、压缩后历史和无 Shell Agent，检查当前线程通知前置且无效 ID 不插入。',
        '从固定提交（`c37fcb7`）源码可以看到，实现侧在 `libs/code/deepagents_code/thread_id_notice.py`（`_thread_id_notice`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_end_to_end.py` 中的 `test_cli_agent_with_fake_llm_with_tools` 提供确定性对照测试。在工程落地时务必注意其适用范围：不依赖模型实际主动使用。',
      ],
      evidence: ['t-193-ev-1', 't-193-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c37fcb7` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不依赖模型实际主动使用。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c37fcb7` 的 `thread_id_notice.py` 与 `test_end_to_end.py`：本轮复核默认分支改动。建议验收：对照正常历史、压缩后历史和无 Shell Agent，检查当前线程通知前置且无效 ID 不插入。',
    assertion: '实现路径（`_thread_id_notice`）与对照用例（`test_cli_agent_with_fake_llm_with_tools`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c37fcb7` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不依赖模型实际主动使用。',
  },
  invariants: [
    '围绕 `_thread_id_notice` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不依赖模型实际主动使用。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-193 (c37fcb7)',
      url: 'https://github.com/langchain-ai/deepagents/commit/c37fcb7552443921ff3ace9e5460a887be7bebdb',
      change: '【T-193 首次建立】拆解 DeepAgents「不配 Shell 或 ID 工具，模型什么时候知道当前线程？」的固定提交实现与对照测试边界（静态核验）。',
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
