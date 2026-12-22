import type { SourceTeardown } from '../../types';

const teardown: SourceTeardown = {
  id: 'deerflow-browserless-http-error-shape',
  repo: 'bytedance/deer-flow',
  repoUrl: 'https://github.com/bytedance/deer-flow',
  language: 'Python',
  subsystem: 'runtime-protocol',
  commitSha: '48f4c343f0fc1510197474fd6755453cbc31d33c',
  analyzedDate: '2026.12',
  sortOrder: 20261220,
  title: 'DeerFlow：浏览器服务的 429 为什么不应被当作普通结果？',
  subtitle: '拆解 `browserless_client.py` 与 `test_browserless_client.py`（48f4c34）：围绕该场景的触发边界、核心实现与对照回归测试逐项核对。',
  difficulty: '进阶',
  readMinutes: 6,
  oneLiner: '浏览器服务的 429 为什么不应被当作普通结果？ 本轮默认分支改动。建议验收：分别给抓取与截图注入不同 HTTP 失败，确认保留原状态、分类且不是有效页面；不外推真实服务错误合同。',
  keyFindings: [
    '核心实现位于 `backend/packages/harness/deerflow/community/browserless/browserless_client.py`（`48f4c34` L1-39，符号 `BrowserlessHTTPFailure`），用于约束该路径上的状态推进与失败出口。',
    '对照测试见 `backend/tests/test_browserless_client.py`（`48f4c34` L3-45，符号 `AsyncMock`），覆盖最小验收条件与关键反例。',
    '适用边界：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  sourceFiles: [
    {
      id: 't-144-ev-1',
      path: 'backend/packages/harness/deerflow/community/browserless/browserless_client.py',
      symbol: 'BrowserlessHTTPFailure',
      lines: [1, 39],
      role: '实现（`48f4c34`）：围绕 `BrowserlessHTTPFailure` 核对固定实现或对照测试边界。',
    },
    {
      id: 't-144-ev-2',
      path: 'backend/tests/test_browserless_client.py',
      symbol: 'AsyncMock',
      lines: [3, 45],
      role: '测试（`48f4c34`）：围绕 `AsyncMock` 核对固定实现或对照测试边界。',
    },
  ],
  sections: [
    {
      heading: '浏览器服务的 429 为什么不应被当作普通结果？',
      body: [
        '本轮默认分支改动。建议验收：分别给抓取与截图注入不同 HTTP 失败，确认保留原状态、分类且不是有效页面；不外推真实服务错误合同。',
        '从固定提交（`48f4c34`）源码可以看到，实现侧在 `backend/packages/harness/deerflow/community/browserless/browserless_client.py`（`BrowserlessHTTPFailure`）明确收口了这一边界，并由 `backend/tests/test_browserless_client.py` 中的 `AsyncMock` 提供确定性对照测试。在工程落地时务必注意其适用范围：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      ],
      evidence: ['t-144-ev-1', 't-144-ev-2'],
      callout: {
        type: 'warning',
        title: '核验范围与局限',
        content: '本篇基于固定提交 `48f4c34` 的源码与单测静态核对，未在本机安装上游依赖运行测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
      },
    },
  ],
  verification: {
    input: '固定提交 `48f4c34` 的 `browserless_client.py` 与 `test_browserless_client.py`：本轮默认分支改动。建议验收：分别给抓取与截图注入不同 HTTP 失败，确认保留原状态、分类且不是有效页面；不外推真实服务错误合同。',
    assertion: '实现路径（`BrowserlessHTTPFailure`）与对照用例（`AsyncMock`）在触发条件、状态记录与反例边界上保持一致。',
    result: '本轮未在本地安装上游测试依赖运行自动化测试；结论基于固定提交 `48f4c34` 源码与测试静态核对，并通过 `npm run check:sources` 在线校验全部 2 条引用路径、行号与符号文本。',
    limit: '未运行本地测试套件；仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  },
  invariants: [
    '围绕 `BrowserlessHTTPFailure` 的关键状态判定必须以固定实现与对照测试的显式条件为准，不得混淆中间态与终态。',
    '适用边界须严格限定：仅基于固定提交源码与测试静态核对，未运行本地测试套件，也不外推未覆盖的外部后端。',
  ],
  evolutionLog: [
    {
      date: '2026.12.20',
      ref: 'T-144 (48f4c34)',
      url: 'https://github.com/bytedance/deer-flow/commit/48f4c343f0fc1510197474fd6755453cbc31d33c',
      change: '【T-144 首次建立】拆解 DeerFlow「浏览器服务的 429 为什么不应被当作普通结果？」的固定提交实现与对照测试边界（静态核验）。',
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
