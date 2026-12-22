import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'agno-mcp-resource-link-results',
  repo: 'agno-agi/agno',
  repoUrl: 'https://github.com/agno-agi/agno',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: 'c44eee7c62d71e8a34fb748bccada764f34fa55e',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'Agno：MCP 工具回资源链接时会不会读出实际文件？',
  subtitle: '拆解 `mcp.py` 与 `test_mcp_resource_links.py`（c44eee7）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: 'MCP 工具回资源链接时会不会读出实际文件？ 本轮默认分支改动。建议验收：返回 ResourceLink，保留 URI、名称、描述、MIME，不读取资源；多内容混排和真实服务联测仍待验证。',
  keyFindings: [
    '核心实现位于 `libs/agno/agno/utils/mcp.py`（`c44eee7` L10-45，符号 `import`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `libs/agno/tests/unit/tools/test_mcp_resource_links.py`（`c44eee7` L1-45，符号 `import`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-139-ev-1',
      path: 'libs/agno/agno/utils/mcp.py',
      symbol: 'import',
      lines: [10, 45],
      role: '实现（`c44eee7`）：围绕 `import` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-139-ev-2',
      path: 'libs/agno/tests/unit/tools/test_mcp_resource_links.py',
      symbol: 'import',
      lines: [1, 45],
      role: '测试（`c44eee7`）：围绕 `import` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: 'MCP 工具回资源链接时会不会读出实际文件？',
      body: [
        '本轮默认分支改动。建议验收：返回 ResourceLink，保留 URI、名称、描述、MIME，不读取资源；多内容混排和真实服务联测仍待验证。',
        '从固定提交（`c44eee7`）源码可以看到，实现侧在 `libs/agno/agno/utils/mcp.py`（`import`）明确收口了这一边界，并由 `libs/agno/tests/unit/tools/test_mcp_resource_links.py` 中的 `import` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-139-ev-1', 't-139-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `c44eee7` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `c44eee7` 的 `mcp.py` 与 `test_mcp_resource_links.py`：本轮默认分支改动。建议验收：返回 ResourceLink，保留 URI、名称、描述、MIME，不读取资源；多内容混排和真实服务联测仍待验证。',
    assertion: '实现路径（`import`）与对照用例（`import`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `c44eee7` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `import` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-139 (c44eee7)',
      url: 'https://github.com/agno-agi/agno/commit/c44eee7c62d71e8a34fb748bccada764f34fa55e',
      change: '【T-139 首次建立】拆解 Agno「MCP 工具回资源链接时会不会读出实际文件？」的固定提交实现与对照测试边界（静态核验）。',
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
