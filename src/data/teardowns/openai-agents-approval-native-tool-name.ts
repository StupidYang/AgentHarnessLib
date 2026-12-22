import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-approval-native-tool-name',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '0ceca6ae4b90840676172672b66e429c31e7b060',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：暂停待批时保存别名还是原生工具名？',
  subtitle: '拆解 `run_state.py` 与 `test_native_tool_resume_binding.py`（0ceca6a）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '暂停待批时保存别名还是原生工具名？ 本轮复核默认分支改动。建议验收：序列化并恢复有命名空间或原生名称的待批工具，核恢复选原工具。',
  keyFindings: [
    '核心实现位于 `src/agents/run_state.py`（`0ceca6a` L3128-3178，符号 `_serialize_handoffs`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_native_tool_resume_binding.py`（`0ceca6a` L137-168，符号 `test_pending_native_call_survives_rename_during_save`），覆盖最小验收条件与关键反例。',
    '适用边界：不测实际 MCP 端。',
  ],
  sourceFiles: [
    {
      id: 't-219-ev-1',
      path: 'src/agents/run_state.py',
      symbol: '_serialize_handoffs',
      lines: [3128, 3178],
      role: '实现 0ceca6a（`0ceca6a`）：围绕 `_serialize_handoffs` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-219-ev-2',
      path: 'tests/test_native_tool_resume_binding.py',
      symbol: 'test_pending_native_call_survives_rename_during_save',
      lines: [137, 168],
      role: '测试 0ceca6a（`0ceca6a`）：围绕 `test_pending_native_call_survives_rename_during_save` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '暂停待批时保存别名还是原生工具名？',
      body: [
        '本轮复核默认分支改动。建议验收：序列化并恢复有命名空间或原生名称的待批工具，核恢复选原工具。',
        '从固定提交（`0ceca6a`）源码可以看到，实现侧在 `src/agents/run_state.py`（`_serialize_handoffs`）明确收口了这一边界，并由 `tests/test_native_tool_resume_binding.py` 中的 `test_pending_native_call_survives_rename_during_save` 提供确定性对照测试。在工程落地时务必注意其适用范围：不测实际 MCP 端。',
      ],
      evidence: ['t-219-ev-1', 't-219-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `0ceca6a` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不测实际 MCP 端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `0ceca6a` 的 `run_state.py` 与 `test_native_tool_resume_binding.py`：本轮复核默认分支改动。建议验收：序列化并恢复有命名空间或原生名称的待批工具，核恢复选原工具。',
    assertion: '实现路径（`_serialize_handoffs`）与对照用例（`test_pending_native_call_survives_rename_during_save`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `0ceca6a` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不测实际 MCP 端。',
  },
  invariants: [
    '围绕 `_serialize_handoffs` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不测实际 MCP 端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-219 (0ceca6a)',
      url: 'https://github.com/openai/openai-agents-python/commit/0ceca6ae4b90840676172672b66e429c31e7b060',
      change: '【T-219 首次建立】拆解 OpenAI Agents SDK「暂停待批时保存别名还是原生工具名？」的固定提交实现与对照测试边界（静态核验）。',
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
