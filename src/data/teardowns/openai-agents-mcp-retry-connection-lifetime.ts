import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'openai-agents-mcp-retry-connection-lifetime',
  repo: 'openai/openai-agents-python',
  repoUrl: 'https://github.com/openai/openai-agents-python',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'dc5035536fd64e1c4ee17f7faa31cf1ec02ea506',
  analyzedDate: '2026.12',
  sortOrder: 20261221,
  title: 'OpenAI Agents SDK：MCP 重试为何要同时看退避和连接生命周期？',
  subtitle: '拆解 `server.py` 与 `test_streamable_http_session_recovery.py`（dc50355）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'MCP 重试为何要同时看退避和连接生命周期？ 本轮复核默认分支改动。建议验收：注入 RPC 失败并暂停在退避中，分别测试共享连接关闭、替换与恢复，核对旧独立查找不会在新连接续跑。',
  keyFindings: [
    '核心实现位于 `src/agents/mcp/server.py`（`dc50355` L594-622，符号 `is_current`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `tests/mcp/test_streamable_http_session_recovery.py`（`dc50355` L492-521，符号 `test_isolated_discovery_checks_connection_before_each_page`），覆盖最小验收条件与关键反例。',
    '适用边界：不等于非幂等工具可安全重试。',
  ],
  sourceFiles: [
    {
      id: 't-198-ev-1',
      path: 'src/agents/mcp/server.py',
      symbol: 'is_current',
      lines: [594, 622],
      role: '实现 dc50355（`dc50355`）：围绕 `is_current` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-198-ev-2',
      path: 'tests/mcp/test_streamable_http_session_recovery.py',
      symbol: 'test_isolated_discovery_checks_connection_before_each_page',
      lines: [492, 521],
      role: '测试 dc50355（`dc50355`）：围绕 `test_isolated_discovery_checks_connection_before_each_page` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'MCP 重试为何要同时看退避和连接生命周期？',
      body: [
        '本轮复核默认分支改动。建议验收：注入 RPC 失败并暂停在退避中，分别测试共享连接关闭、替换与恢复，核对旧独立查找不会在新连接续跑。',
        '从固定提交（`dc50355`）源码可以看到，实现侧在 `src/agents/mcp/server.py`（`is_current`）明确收口了这一边界，并由 `tests/mcp/test_streamable_http_session_recovery.py` 中的 `test_isolated_discovery_checks_connection_before_each_page` 提供确定性对照测试。在工程落地时务必注意其适用范围：不等于非幂等工具可安全重试。',
      ],
      evidence: ['t-198-ev-1', 't-198-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `dc50355` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；不等于非幂等工具可安全重试。',
      },
    },
  ],
  verification: {
    input: '固定提交 `dc50355` 的 `server.py` 与 `test_streamable_http_session_recovery.py`：本轮复核默认分支改动。建议验收：注入 RPC 失败并暂停在退避中，分别测试共享连接关闭、替换与恢复，核对旧独立查找不会在新连接续跑。',
    assertion: '实现路径（`is_current`）与对照用例（`test_isolated_discovery_checks_connection_before_each_page`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `dc50355` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；不等于非幂等工具可安全重试。',
  },
  invariants: [
    '围绕 `is_current` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：不等于非幂等工具可安全重试。',
  ],
  evolutionLog: [
    {
      date: '2026.12.21',
      ref: 'T-198 (dc50355)',
      url: 'https://github.com/openai/openai-agents-python/commit/dc5035536fd64e1c4ee17f7faa31cf1ec02ea506',
      change: '【T-198 首次建立】拆解 OpenAI Agents SDK「MCP 重试为何要同时看退避和连接生命周期？」的固定提交实现与对照测试边界（静态核验）。',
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
