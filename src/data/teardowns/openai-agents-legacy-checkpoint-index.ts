import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-legacy-checkpoint-index',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'e027576fac17a1e51113e70948dc03eed2d83309',
  analyzedDate: '2026.12',
  sortOrder: 20261222,
  title: 'OpenAI Agents SDK：恢复旧检查点为什么不必反复扫每个工具结果？',
  subtitle: '拆解 `run_state.py` 与 `test_tool_approval_call_id_reuse.py`（e027576）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '恢复旧检查点为什么不必反复扫每个工具结果？ 本轮复核默认分支改动。建议验收：准备大量历史与复用调用 ID，检查扫描次数和错类型与缺失分支。',
  keyFindings: [
    '核心实现位于 `src/agents/run_state.py`（`e027576` L5703-5730，符号 `occurrences_by_call_id`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_tool_approval_call_id_reuse.py`（`e027576` L2840-2869，符号 `test_legacy_output_matching_limits_call_id_comparisons`），覆盖最小验收条件与关键反例。',
    '适用边界：不宣称生产加速幅度。',
  ],
  sourceFiles: [
    {
      id: 't-211-ev-1',
      path: 'src/agents/run_state.py',
      symbol: 'occurrences_by_call_id',
      lines: [5703, 5730],
      role: '实现 e027576（`e027576`）：围绕 `occurrences_by_call_id` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-211-ev-2',
      path: 'tests/test_tool_approval_call_id_reuse.py',
      symbol: 'test_legacy_output_matching_limits_call_id_comparisons',
      lines: [2840, 2869],
      role: '测试 e027576（`e027576`）：围绕 `test_legacy_output_matching_limits_call_id_comparisons` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '恢复旧检查点为什么不必反复扫每个工具结果？',
      body: [
        '本轮复核默认分支改动。建议验收：准备大量历史与复用调用 ID，检查扫描次数和错类型与缺失分支。',
        '从固定提交（`e027576`）源码可以看到，实现侧在 `src/agents/run_state.py`（`occurrences_by_call_id`）明确收口了这一边界，并由 `tests/test_tool_approval_call_id_reuse.py` 中的 `test_legacy_output_matching_limits_call_id_comparisons` 提供确定性对照测试。在工程落地时务必注意其适用范围：不宣称生产加速幅度。',
      ],
      evidence: ['t-211-ev-1', 't-211-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `e027576` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不宣称生产加速幅度。',
      },
    },
  ],
  verification: {
    input: '固定提交 `e027576` 的 `run_state.py` 与 `test_tool_approval_call_id_reuse.py`：本轮复核默认分支改动。建议验收：准备大量历史与复用调用 ID，检查扫描次数和错类型与缺失分支。',
    assertion: '实现路径（`occurrences_by_call_id`）与对照用例（`test_legacy_output_matching_limits_call_id_comparisons`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `e027576` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不宣称生产加速幅度。',
  },
  invariants: [
    '围绕 `occurrences_by_call_id` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不宣称生产加速幅度。',
  ],
  evolutionLog: [
    {
      date: '2026.12.22',
      ref: 'T-211 (e027576)',
      url: 'https://github.com/openai/openai-agents-python/commit/e027576fac17a1e51113e70948dc03eed2d83309',
      change: '【T-211 首次建立】拆解 OpenAI Agents SDK「恢复旧检查点为什么不必反复扫每个工具结果？」的固定提交实现与对照测试边界（静态核验）。',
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
