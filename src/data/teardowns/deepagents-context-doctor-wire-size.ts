import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deepagents-context-doctor-wire-size',
  repo: 'langchain-ai/deepagents',
  repoUrl: 'https://github.com/langchain-ai/deepagents',
  language: 'Python',
  subsystem: 'evals-observability',
  commitSha: '144c2f31804a9714da62eb990ee60dc1d065c46d',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'DeepAgents：延迟加载工具后，诊断为何不能把所有定义从体积里扣掉？',
  subtitle: '拆解 `context_doctor.py` 与 `test_context_doctor.py`（144c2f3）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '延迟加载工具后，诊断为何不能把所有定义从体积里扣掉？ 本轮默认分支改动。建议验收：模拟 eager、延迟 MCP 及不同 provider，报告以实际请求证据区分仍发送内容；近似值、真发送体积与原生计费分开。',
  keyFindings: [
    '核心实现位于 `libs/code/deepagents_code/context_doctor.py`（`144c2f3` L17-51，符号 `ContextDoctorRow`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/code/tests/unit_tests/test_context_doctor.py`（`144c2f3` L2-52，符号 `test_skill_source_explanation_in_agent_and_context_doctor`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-146-ev-1',
      path: 'libs/code/deepagents_code/context_doctor.py',
      symbol: 'ContextDoctorRow',
      lines: [17, 51],
      role: '实现（`144c2f3`）：围绕 `ContextDoctorRow` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-146-ev-2',
      path: 'libs/code/tests/unit_tests/test_context_doctor.py',
      symbol: 'test_skill_source_explanation_in_agent_and_context_doctor',
      lines: [2, 52],
      role: '测试（`144c2f3`）：围绕 `test_skill_source_explanation_in_agent_and_context_doctor` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-146-e1-ev-1',
      commitSha: '792890fe829b4b2c77b32ba45367ac1731c8759c',
      path: 'libs/code/deepagents_code/context_doctor.py',
      symbol: 'ContextDoctorRow',
      lines: [17, 52],
      role: '演进（T-146-E1）：实现 792890f（`792890f`）：围绕 `ContextDoctorRow` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-146-e1-ev-2',
      commitSha: '792890fe829b4b2c77b32ba45367ac1731c8759c',
      path: 'libs/code/tests/unit_tests/test_context_doctor.py',
      symbol: 'test_predicted_mode_defers_mcp_tools_before_any_request',
      lines: [240, 268],
      role: '演进（T-146-E1）：测试 792890f（`792890f`）：围绕 `test_predicted_mode_defers_mcp_tools_before_any_request` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-146-e2-ev-1',
      commitSha: 'bcceac1c6a9ca289b110e0455c8656db7fdfcec8',
      path: 'libs/code/deepagents_code/agent.py',
      symbol: '_searched_mcp_tools',
      lines: [2662, 2690],
      role: '演进（T-146-E2）：实现 bcceac1（`bcceac1`）：围绕 `_searched_mcp_tools` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-146-e2-ev-2',
      commitSha: 'bcceac1c6a9ca289b110e0455c8656db7fdfcec8',
      path: 'libs/code/tests/unit_tests/test_compact_tool.py',
      symbol: '_mcp_tool',
      lines: [130, 158],
      role: '演进（T-146-E2）：测试 bcceac1（`bcceac1`）：围绕 `_mcp_tool` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '延迟加载工具后，诊断为何不能把所有定义从体积里扣掉？',
      body: [
        '本轮默认分支改动。建议验收：模拟 eager、延迟 MCP 及不同 provider，报告以实际请求证据区分仍发送内容；近似值、真发送体积与原生计费分开。',
        '从固定提交（`144c2f3`）源码可以看到，实现侧在 `libs/code/deepagents_code/context_doctor.py`（`ContextDoctorRow`）明确收口了这一边界，并由 `libs/code/tests/unit_tests/test_context_doctor.py` 中的 `test_skill_source_explanation_in_agent_and_context_doctor` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-146-ev-1', 't-146-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `144c2f3` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
    {
      heading: '演进（T-146-E1）：首次请求前怎样估算延迟挂载后的工具开销？',
      body: [
        '本轮复核默认分支改动。建议验收：冷会话先查诊断，再对照请求后测得数据；冷启动的预判仍区分 MCP 与常驻工具。',
        '固定提交 `792890f` 在 `libs/code/deepagents_code/context_doctor.py`（`ContextDoctorRow`）中落地该演进，并由 `libs/code/tests/unit_tests/test_context_doctor.py`（`test_predicted_mode_defers_mcp_tools_before_any_request`）提供对照测试。边界说明：不把估算当计费。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-146-e1-ev-1', 't-146-e1-ev-2'],
    },
    {
      heading: '演进（T-146-E2）：已延迟搜索的 MCP 工具该不该吃压缩预算？',
      body: [
        '本轮复核默认分支改动。建议验收：对照常驻定义和搜索目录里的工具，核手动或自动压缩估算是否使用同一口径。',
        '固定提交 `bcceac1` 在 `libs/code/deepagents_code/agent.py`（`_searched_mcp_tools`）中落地该演进，并由 `libs/code/tests/unit_tests/test_compact_tool.py`（`_mcp_tool`）提供对照测试。边界说明：不等于真实计费。（静态核验，未运行本地测试）。',
      ],
      evidence: ['t-146-e2-ev-1', 't-146-e2-ev-2'],
    },
  ],
  verification: {
    input: '固定提交 `144c2f3` 的 `context_doctor.py` 与 `test_context_doctor.py`：本轮默认分支改动。建议验收：模拟 eager、延迟 MCP 及不同 provider，报告以实际请求证据区分仍发送内容；近似值、真发送体积与原生计费分开。',
    assertion: '实现路径（`ContextDoctorRow`）与对照用例（`test_skill_source_explanation_in_agent_and_context_doctor`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `144c2f3` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `ContextDoctorRow` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-146 (144c2f3)',
      url: 'https://github.com/langchain-ai/deepagents/commit/144c2f31804a9714da62eb990ee60dc1d065c46d',
      change: '【T-146 首次建立】拆解 DeepAgents「延迟加载工具后，诊断为何不能把所有定义从体积里扣掉？」的固定提交实现与对照测试边界（静态核验）。',
    },
    {
      date: '2026.12.21',
      ref: 'T-146-E1 (792890f)',
      url: 'https://github.com/langchain-ai/deepagents/commit/792890fe829b4b2c77b32ba45367ac1731c8759c',
      change: '【T-146-E1 演进】首次请求前怎样估算延迟挂载后的工具开销？ 本轮复核默认分支改动。建议验收：冷会话先查诊断，再对照请求后测得数据；冷启动的预判仍区分 MCP 与常驻工具。（静态核验）。',
    },
    {
      date: '2026.12.22',
      ref: 'T-146-E2 (bcceac1)',
      url: 'https://github.com/langchain-ai/deepagents/commit/bcceac1c6a9ca289b110e0455c8656db7fdfcec8',
      change: '【T-146-E2 演进】已延迟搜索的 MCP 工具该不该吃压缩预算？ 本轮复核默认分支改动。建议验收：对照常驻定义和搜索目录里的工具，核手动或自动压缩估算是否使用同一口径。（静态核验）。',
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
