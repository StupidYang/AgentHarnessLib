import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-strict-mcp-optional-omission',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'd266a1c32fcdd213852079548fa6117c5901d00c',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenAI Agents SDK：严格 Schema 与服务端默认值怎样共存？',
  subtitle: '拆解 `util.py` 与 `test_mcp_approval.py`（d266a1c）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '严格 Schema 与服务端默认值怎样共存？ 本轮复核默认分支改动。建议验收：对照省略、显式 null 与嵌套默认，审批恢复后检查服务端最终参数和调用次数。',
  keyFindings: [
    '核心实现位于 `src/agents/mcp/util.py`（`d266a1c` L17-122，符号 `_prepare_optional_arguments`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/mcp/test_mcp_approval.py`（`d266a1c` L1421-1484，符号 `test_prefetched_mcp_tools_use_consuming_agent_policy`），覆盖最小验收条件与关键反例。',
    '适用边界：不等于任意远程服务都支持相同转换。',
  ],
  sourceFiles: [
    {
      id: 't-201-ev-1',
      path: 'src/agents/mcp/util.py',
      symbol: '_prepare_optional_arguments',
      lines: [17, 122],
      role: '实现 d266a1c（`d266a1c`）：围绕 `_prepare_optional_arguments` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-201-ev-2',
      path: 'tests/mcp/test_mcp_approval.py',
      symbol: 'test_prefetched_mcp_tools_use_consuming_agent_policy',
      lines: [1421, 1484],
      role: '测试 d266a1c（`d266a1c`）：围绕 `test_prefetched_mcp_tools_use_consuming_agent_policy` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '严格 Schema 与服务端默认值怎样共存？',
      body: [
        '本轮复核默认分支改动。建议验收：对照省略、显式 null 与嵌套默认，审批恢复后检查服务端最终参数和调用次数。',
        '从固定提交（`d266a1c`）源码可以看到，实现侧在 `src/agents/mcp/util.py`（`_prepare_optional_arguments`）明确收口了这一边界，并由 `tests/mcp/test_mcp_approval.py` 中的 `test_prefetched_mcp_tools_use_consuming_agent_policy` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等于任意远程服务都支持相同转换。',
      ],
      evidence: ['t-201-ev-1', 't-201-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `d266a1c` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于任意远程服务都支持相同转换。',
      },
    },
  ],
  verification: {
    input: '固定提交 `d266a1c` 的 `util.py` 与 `test_mcp_approval.py`：本轮复核默认分支改动。建议验收：对照省略、显式 null 与嵌套默认，审批恢复后检查服务端最终参数和调用次数。',
    assertion: '实现路径（`_prepare_optional_arguments`）与对照用例（`test_prefetched_mcp_tools_use_consuming_agent_policy`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `d266a1c` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于任意远程服务都支持相同转换。',
  },
  invariants: [
    '围绕 `_prepare_optional_arguments` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于任意远程服务都支持相同转换。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-201 (d266a1c)',
      url: 'https://github.com/openai/openai-agents-python/commit/d266a1c32fcdd213852079548fa6117c5901d00c',
      change: '【T-201 首次建立】拆解 OpenAI Agents SDK「严格 Schema 与服务端默认值怎样共存？」的固定提交实现与对照测试边界（静态核验）。',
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
