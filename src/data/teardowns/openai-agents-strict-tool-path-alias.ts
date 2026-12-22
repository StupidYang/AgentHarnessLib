import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-strict-tool-path-alias',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '2e66aa013ca738e06b1cd4d4890a0511de687065',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'OpenAI Agents SDK：Schema 显示 city，为何运行绑定也必须接受 city？',
  subtitle: '拆解 `function_schema.py` 与 `test_function_tool_approval_arguments.py`（2e66aa0）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'Schema 显示 city，为何运行绑定也必须接受 city？ 本轮默认分支改动。建议验收：输入公开字段、原嵌套路径与同层额外参数，核对不同写法绑定同一函数且不串值；限严格 Schema 的 AliasPath 组合。',
  keyFindings: [
    '核心实现位于 `src/agents/function_schema.py`（`2e66aa0` L10-48，符号 `FuncSchema`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/test_function_tool_approval_arguments.py`（`2e66aa0` L12-61，符号 `run_agent`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-152-ev-1',
      path: 'src/agents/function_schema.py',
      symbol: 'FuncSchema',
      lines: [10, 48],
      role: '实现（`2e66aa0`）：围绕 `FuncSchema` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-152-ev-2',
      path: 'tests/test_function_tool_approval_arguments.py',
      symbol: 'run_agent',
      lines: [12, 61],
      role: '测试（`2e66aa0`）：围绕 `run_agent` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-152-e1-ev-1',
      commitSha: '3907a0ebe7a7514f9ae33fd2931d443754560ca5',
      path: 'src/agents/function_schema.py',
      symbol: '_alias_paths_overlap',
      lines: [359, 387],
      role: '演进（T-152-E1）：实现 3907a0e（`3907a0e`）：围绕 `_alias_paths_overlap` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-152-e1-ev-2',
      commitSha: '3907a0ebe7a7514f9ae33fd2931d443754560ca5',
      path: 'tests/test_function_tool_approval_arguments.py',
      symbol: 'test_alias_path_uses_checked_sibling_even_after_approval',
      lines: [130, 159],
      role: '演进（T-152-E1）：测试 3907a0e（`3907a0e`）：围绕 `test_alias_path_uses_checked_sibling_even_after_approval` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'Schema 显示 city，为何运行绑定也必须接受 city？',
      body: [
        '本轮默认分支改动。建议验收：输入公开字段、原嵌套路径与同层额外参数，核对不同写法绑定同一函数且不串值；限严格 Schema 的 AliasPath 组合。',
        '从固定提交（`2e66aa0`）源码可以看到，实现侧在 `src/agents/function_schema.py`（`FuncSchema`）明确收口了这一边界，并由 `tests/test_function_tool_approval_arguments.py` 中的 `run_agent` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-152-ev-1', 't-152-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `2e66aa0` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
    {
      heading: '演进（T-152-E1）：两个 AliasPath 共用前缀，怎样不串参数？',
      body: [
        '本轮复核默认分支改动。建议验收：对照重叠字典键、列表下标和审批恢复，保留两条原绑定；缺失兄弟参数不能凭新扁平名补进。',
        '固定提交 `3907a0e` 在 `src/agents/function_schema.py`（`_alias_paths_overlap`）中落地该演进，并由 `tests/test_function_tool_approval_arguments.py`（`test_alias_path_uses_checked_sibling_even_after_approval`）提供对照测试。边界说明：不外推非 Pydantic 工具。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-152-e1-ev-1', 't-152-e1-ev-2'],
    },
  ],
  verification: {
    input: '固定提交 `2e66aa0` 的 `function_schema.py` 与 `test_function_tool_approval_arguments.py`：本轮默认分支改动。建议验收：输入公开字段、原嵌套路径与同层额外参数，核对不同写法绑定同一函数且不串值；限严格 Schema 的 AliasPath 组合。',
    assertion: '实现路径（`FuncSchema`）与对照用例（`run_agent`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `2e66aa0` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `FuncSchema` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-152 (2e66aa0)',
      url: 'https://github.com/openai/openai-agents-python/commit/2e66aa013ca738e06b1cd4d4890a0511de687065',
      change: '【T-152 首次建立】拆解 OpenAI Agents SDK「Schema 显示 city，为何运行绑定也必须接受 city？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: 'T-152-E1 (3907a0e)',
      url: 'https://github.com/openai/openai-agents-python/commit/3907a0ebe7a7514f9ae33fd2931d443754560ca5',
      change: '【T-152-E1 演进】两个 AliasPath 共用前缀，怎样不串参数？ 本轮复核默认分支改动。建议验收：对照重叠字典键、列表下标和审批恢复，保留两条原绑定；缺失兄弟参数不能凭新扁平名补进。（静态核验）。',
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
