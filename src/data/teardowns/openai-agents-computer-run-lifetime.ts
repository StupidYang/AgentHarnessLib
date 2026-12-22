import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-computer-run-lifetime',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '9eb4e8379f905d91c9e71cdba70f9412d36304f2',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：两个运行共享上下文，结束一个为何不能释放另一个选中的资源？',
  subtitle: '拆解 `run_loop.py` 与 `test_computer_tool_lifecycle.py`（9eb4e83）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '两个运行共享上下文，结束一个为何不能释放另一个选中的资源？ 本轮复核默认分支改动。建议验收：共享上下文启动两次，先结束一次再核另一次资源；外部传入实例不由运行收走。',
  keyFindings: [
    '核心实现位于 `src/agents/run_internal/run_loop.py`（`9eb4e83` L88-115，符号 `HostedMCPTool`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_computer_tool_lifecycle.py`（`9eb4e83` L17-64，符号 `FakeComputer`），覆盖最小验收条件与关键反例。',
    '适用边界：不代表浏览器动作已完成。',
  ],
  sourceFiles: [
    {
      id: 't-215-ev-1',
      path: 'src/agents/run_internal/run_loop.py',
      symbol: 'HostedMCPTool',
      lines: [88, 115],
      role: '实现 9eb4e83（`9eb4e83`）：围绕 `HostedMCPTool` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-215-ev-2',
      path: 'tests/test_computer_tool_lifecycle.py',
      symbol: 'FakeComputer',
      lines: [17, 64],
      role: '测试 9eb4e83（`9eb4e83`）：围绕 `FakeComputer` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '两个运行共享上下文，结束一个为何不能释放另一个选中的资源？',
      body: [
        '本轮复核默认分支改动。建议验收：共享上下文启动两次，先结束一次再核另一次资源；外部传入实例不由运行收走。',
        '从固定提交（`9eb4e83`）源码可以看到，实现侧在 `src/agents/run_internal/run_loop.py`（`HostedMCPTool`）明确收口了这一边界，并由 `tests/test_computer_tool_lifecycle.py` 中的 `FakeComputer` 提供确定性对照测试。在工程落地时务必注意其适用范围：不代表浏览器动作已完成。',
      ],
      evidence: ['t-215-ev-1', 't-215-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `9eb4e83` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不代表浏览器动作已完成。',
      },
    },
  ],
  verification: {
    input: '固定提交 `9eb4e83` 的 `run_loop.py` 与 `test_computer_tool_lifecycle.py`：本轮复核默认分支改动。建议验收：共享上下文启动两次，先结束一次再核另一次资源；外部传入实例不由运行收走。',
    assertion: '实现路径（`HostedMCPTool`）与对照用例（`FakeComputer`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `9eb4e83` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不代表浏览器动作已完成。',
  },
  invariants: [
    '围绕 `HostedMCPTool` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不代表浏览器动作已完成。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-215 (9eb4e83)',
      url: 'https://github.com/openai/openai-agents-python/commit/9eb4e8379f905d91c9e71cdba70f9412d36304f2',
      change: '【T-215 首次建立】拆解 OpenAI Agents SDK「两个运行共享上下文，结束一个为何不能释放另一个选中的资源？」的固定提交实现与对照测试边界（静态核验）。',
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
